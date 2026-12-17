import type { Metadata } from "next";
import { getSession } from "@/modules/intake/service";
import {
  QUESTIONS,
  getQuestionOptions,
  nextUnanswered,
} from "@/modules/intake/questions";
import type { FactKey } from "@/modules/intake/facts";
import { openingMessage } from "@/modules/ai/mock";
import { EvaluacionTabs } from "@/components/evaluacion/evaluacion-tabs";
import { LinkButton } from "@/components/ui/link-button";

export const metadata: Metadata = { title: "Evaluación preliminar" };

export default async function EvaluacionPage() {
  const session = await getSession();
  const facts = session?.facts ?? [];

  const values: Record<string, string> = {};
  for (const f of facts) values[f.key] = f.value;

  const answered = new Set(facts.map((f) => f.key as FactKey));
  const initialQuestionKey = nextUnanswered(answered);

  // Serializa preguntas + opciones para el cliente.
  const chatQuestions: Record<string, { prompt: string; options: { value: string; label: string }[] }> = {};
  const formQuestions = QUESTIONS.map((q) => {
    const options = getQuestionOptions(q.key);
    chatQuestions[q.key] = { prompt: q.prompt, options };
    return {
      key: q.key,
      formLabel: q.formLabel,
      help: q.help,
      phase: q.phase,
      options,
    };
  });

  const initialMessages =
    session && session.messages.length > 0
      ? session.messages.map((m) => ({ role: m.role, content: m.content }))
      : [{ role: "assistant" as const, content: openingMessage() }];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl sm:text-4xl">Tu evaluación preliminar</h1>
      <p className="mt-4 text-tinta-600">
        Esto es un primer acercamiento para identificar posibles trámites. Es
        orientativo, no implica contratación y lo revisará un abogado. Pedimos
        solo información mínima: por ahora no necesitamos identificaciones,
        CURP, NSS, datos bancarios ni documentos.
      </p>

      <div className="mt-8">
        <EvaluacionTabs
          initialMessages={initialMessages}
          initialQuestionKey={initialQuestionKey}
          chatQuestions={chatQuestions}
          formQuestions={formQuestions}
          values={values}
        />
      </div>

      <div className="mt-8 rounded-xl border border-arena bg-arena-300 p-5 text-sm text-tinta-600">
        <p>
          ¿Prefieres hablar con una persona? Puedes solicitar una consulta en
          cualquier momento, incluso sin terminar la evaluación.
        </p>
        <div className="mt-3">
          <LinkButton href="/consulta" variant="secondary" size="sm">
            Hablar con un abogado
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
