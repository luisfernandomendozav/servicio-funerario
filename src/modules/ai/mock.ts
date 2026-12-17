import type { AIProvider, AssistantContext, AssistantResponse } from "./types";
import { assistantResponseSchema } from "./types";
import { type FactKey } from "@/modules/intake/facts";
import {
  QUESTIONS,
  getQuestion,
  getQuestionOptions,
  nextUnanswered,
} from "@/modules/intake/questions";

/**
 * Adaptador MOCK determinista. No usa red ni claves. Sigue el árbol de
 * entrevista: identifica la pregunta actual a partir de los hechos ya
 * confirmados, interpreta la respuesta contra el dominio permitido y propone
 * un hecho más la siguiente pregunta. En modo demo se señala que NO es un
 * modelo conectado.
 */

// Palabras clave → valor, por si el usuario escribe texto libre.
const KEYWORDS: Partial<Record<FactKey, Array<[RegExp, string]>>> = {
  relacion: [
    [/espos|c[oó]nyug|marid|mujer/i, "conyuge"],
    [/concubin|pareja/i, "concubino"],
    [/hij/i, "hijo"],
    [/madre|padre|mam|pap/i, "padre"],
    [/herman|t[ií]o|sobrin|primo|familiar/i, "otro_familiar"],
    [/beneficiari/i, "beneficiario"],
    [/albacea/i, "albacea"],
    [/represent/i, "representante"],
  ],
  residencia_estado: [
    [/sonora|hermosillo/i, "sonora"],
    [/otr|no vivo/i, "otro_estado"],
  ],
  fallecimiento_estado: [
    [/sonora|hermosillo/i, "sonora"],
    [/otr/i, "otro_estado"],
  ],
  fallecimiento_cuando: [
    [/recient|d[ií]as|semana|mes/i, "reciente"],
    [/hace tiempo|a[ñn]o|antig/i, "hace_tiempo"],
  ],
  seguridad_social: [
    [/imss/i, "imss"],
    [/isssteson/i, "issteson"],
    [/issste/i, "issste"],
    [/ningun|no ten[ií]a|no estab/i, "ninguna"],
    [/otr/i, "otra"],
  ],
  estado_civil: [
    [/matrimoni|casad/i, "matrimonio"],
    [/concubin|uni[óo]n libre|pareja/i, "concubinato"],
    [/ningun|solter|viud/i, "ninguno"],
  ],
};

const YES = /\b(s[ií]|claro|afirmativ|correcto|ten[ií]a|hay|existe)\b/i;
const NO = /\b(no|negativ|ninguno|sin)\b/i;
const DONTKNOW = /(no\s+(lo\s+)?s[eé]|no estoy segur|desconozco|ni idea|tal vez|quiz)/i;
const DECLINE = /(prefiero no|no quiero responder|reservado)/i;

function interpret(key: FactKey, raw: string): string | null {
  const text = raw.trim();
  const allowed = getQuestionOptions(key).map((o) => o.value);
  // 1) Coincidencia exacta con un valor permitido (botón de opción).
  if (allowed.includes(text)) return text;
  // 2) Centinelas universales.
  if (DECLINE.test(text)) return "prefiero_no_responder";
  if (DONTKNOW.test(text)) return "no_se";
  // 3) Palabras clave específicas de la pregunta.
  for (const [re, value] of KEYWORDS[key] ?? []) {
    if (re.test(text)) return value;
  }
  // 4) Sí/No para preguntas booleanas.
  if (allowed.includes("si") && allowed.includes("no")) {
    if (YES.test(text)) return "si";
    if (NO.test(text)) return "no";
  }
  return null;
}

function flagsFor(key: FactKey, value: string): AssistantResponse["reviewFlags"] {
  const flags: AssistantResponse["reviewFlags"] = [];
  if (key === "hijos_menores" && value === "si") flags.push("menores");
  if (key === "conflicto_familiar" && value === "si") flags.push("conflicto");
  if (key === "testamento" && (value === "no_se" || value === "no"))
    flags.push("testamento_incierto");
  if (key === "bienes_fuera_sonora" && value === "si")
    flags.push("jurisdiccion_incierta");
  if (key === "relacion" && value === "representante") flags.push("representacion");
  return flags;
}

function buildResponse(ctx: AssistantContext, userMessage: string): AssistantResponse {
  const answered = new Set(ctx.answeredKeys as FactKey[]);
  const current = nextUnanswered(answered);

  // Entrevista completada.
  if (!current) {
    return assistantResponseSchema.parse({
      facts: [],
      nextQuestionKey: null,
      reviewFlags: [],
      reply:
        "Gracias, con esto tengo lo básico. Preparé un resumen de los posibles trámites para que lo revises y corrijas antes de que lo vea un abogado.",
      needsHumanReview: false,
    });
  }

  const value = interpret(current, userMessage);
  const q = getQuestion(current)!;

  // No se pudo interpretar: re-preguntar sin proponer hecho.
  if (value === null) {
    return assistantResponseSchema.parse({
      facts: [],
      nextQuestionKey: current,
      reviewFlags: [],
      reply: `Quiero asegurarme de anotarlo bien. ${q.prompt}`,
      needsHumanReview: false,
    });
  }

  const reviewFlags = flagsFor(current, value);
  const nextKey = nextUnanswered(new Set([...answered, current]));
  const nextQ = nextKey ? getQuestion(nextKey) : null;

  const reply = nextQ
    ? `Lo anoté. ${nextQ.prompt}`
    : "Lo anoté. Con esto tengo lo básico; prepararé tu resumen para que lo revises.";

  return assistantResponseSchema.parse({
    facts: [
      {
        key: current,
        value,
        status: "proposed",
        evidenceExcerpt: userMessage.slice(0, 160),
      },
    ],
    nextQuestionKey: nextKey,
    reviewFlags,
    reply,
    needsHumanReview: reviewFlags.length > 0,
  });
}

export class MockAIProvider implements AIProvider {
  readonly id = "mock";

  async respond(ctx: AssistantContext, userMessage: string): Promise<AssistantResponse> {
    return buildResponse(ctx, userMessage);
  }

  async *stream(ctx: AssistantContext, userMessage: string) {
    const response = buildResponse(ctx, userMessage);
    // Simula streaming por palabras de forma determinista (sin timers).
    const words = response.reply.split(/(\s+)/);
    for (const w of words) {
      yield { delta: w } as const;
    }
    yield { done: response } as const;
  }
}

/** Mensaje inicial del asistente (primer turno, sin entrada del usuario). */
export function openingMessage(): string {
  return (
    "Lamento mucho tu pérdida. Soy el asistente de orientación de Legado Contigo " +
    "y estoy aquí para ayudarte a identificar, con calma, qué trámites podrían " +
    "corresponder. Soy un asistente automatizado: puedo equivocarme, no doy " +
    "asesoría definitiva y todo lo que reúnas lo revisará un abogado. Puedes " +
    "responder \"No lo sé\" o \"Prefiero no responder\" cuando quieras, y pedir " +
    "hablar con una persona en cualquier momento.\n\n" +
    QUESTIONS[0].prompt
  );
}
