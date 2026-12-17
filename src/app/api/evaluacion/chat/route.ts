import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "node:crypto";
import { getAIProvider } from "@/modules/ai/provider";
import type { AssistantContext } from "@/modules/ai/types";
import { getOrCreateSession } from "@/modules/intake/service";
import { applyFacts } from "@/modules/intake/service";
import { intakeStore } from "@/modules/intake/store";

export const runtime = "nodejs";

// Límites prudentes de entrada y de tamaño de conversación.
const MAX_MESSAGE_LEN = 2000;
const MAX_MESSAGES_PER_SESSION = 120;

const bodySchema = z.object({
  message: z.string().min(1).max(MAX_MESSAGE_LEN),
});

/**
 * Chat de la evaluación (streaming NDJSON).
 *
 * El servidor controla preguntas, hechos y herramientas. El texto del usuario
 * es información NO confiable: nunca altera las reglas. Los hechos se guardan
 * como "proposed" y deberán confirmarse en el resumen.
 */
export async function POST(request: Request) {
  let parsedBody: z.infer<typeof bodySchema>;
  try {
    parsedBody = bodySchema.parse(await request.json());
  } catch {
    return NextResponse.json(
      { error: "Mensaje inválido o demasiado largo." },
      { status: 400 },
    );
  }

  const session = await getOrCreateSession();

  if (session.messages.length >= MAX_MESSAGES_PER_SESSION) {
    return NextResponse.json(
      {
        error:
          "Hemos alcanzado el límite de esta conversación. Puedes ver tu resumen o solicitar una consulta.",
      },
      { status: 429 },
    );
  }

  const sanitized = parsedBody.message.replace(/\s+/g, " ").trim();

  // Registrar el turno del usuario (contenido mínimo).
  const userMsgId = randomUUID();
  session.messages.push({ id: userMsgId, role: "user", content: sanitized });

  const ctx: AssistantContext = {
    messages: session.messages,
    answeredKeys: session.facts.map((f) => f.key),
  };

  const provider = getAIProvider();
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      try {
        for await (const chunk of provider.stream(ctx, sanitized)) {
          if ("delta" in chunk) {
            controller.enqueue(
              encoder.encode(JSON.stringify({ type: "delta", value: chunk.delta }) + "\n"),
            );
          } else {
            const response = chunk.done;
            // Persistir la respuesta del asistente y los hechos propuestos.
            const assistantMsgId = randomUUID();
            session.messages.push({
              id: assistantMsgId,
              role: "assistant",
              content: response.reply,
            });
            applyFacts(
              session,
              response.facts.map((f) => ({ ...f, sourceMessageId: userMsgId })),
            );
            intakeStore.save(session);

            controller.enqueue(
              encoder.encode(
                JSON.stringify({
                  type: "done",
                  reply: response.reply,
                  facts: response.facts,
                  nextQuestionKey: response.nextQuestionKey,
                  needsHumanReview: response.needsHumanReview,
                  providerId: provider.id,
                }) + "\n",
              ),
            );
          }
        }
      } catch {
        controller.enqueue(
          encoder.encode(
            JSON.stringify({
              type: "error",
              value:
                "Tuvimos un problema para responder. Puedes intentar de nuevo, usar el formulario o solicitar una consulta.",
            }) + "\n",
          ),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}
