import { z } from "zod";
import { FACT_KEYS } from "@/modules/intake/facts";
import { ALL_QUESTION_KEYS } from "@/modules/intake/questions";

/**
 * Contrato ESTRUCTURADO de extracción del asistente, validado con Zod.
 *
 * No se aceptan campos desconocidos. Las claves de hechos y la próxima pregunta
 * están restringidas a listas controladas por el servidor. No usamos un
 * "confidence" del modelo como verdad: todo hecho es "proposed" y debe
 * confirmarlo la persona usuaria.
 */

export const REVIEW_FLAG_CODES = [
  "menores",
  "conflicto",
  "jurisdiccion_incierta",
  "fechas_criticas",
  "posible_fraude",
  "testamento_incierto",
  "representacion",
] as const;

export const extractedFactSchema = z
  .object({
    key: z.enum(FACT_KEYS),
    value: z.string().min(1).max(120),
    status: z.literal("proposed"),
    evidenceExcerpt: z.string().max(280).optional(),
  })
  .strict();

export const assistantResponseSchema = z
  .object({
    facts: z.array(extractedFactSchema).max(20),
    nextQuestionKey: z.enum(ALL_QUESTION_KEYS as [string, ...string[]]).nullable(),
    reviewFlags: z.array(z.enum(REVIEW_FLAG_CODES)).max(10),
    reply: z.string().min(1).max(2000),
    needsHumanReview: z.boolean(),
  })
  .strict();

export type AssistantResponse = z.infer<typeof assistantResponseSchema>;

export type ConversationMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export type AssistantContext = {
  messages: ConversationMessage[];
  /** Claves ya respondidas en esta entrevista (cualquier estado). */
  answeredKeys: string[];
};

/**
 * Interfaz de proveedor de IA. La lógica de negocio depende de esta interfaz,
 * no de un proveedor concreto; el modelo es configurable por entorno.
 */
export interface AIProvider {
  readonly id: string;
  /** Devuelve una respuesta estructurada y validada (sin streaming). */
  respond(ctx: AssistantContext, userMessage: string): Promise<AssistantResponse>;
  /** Stream de texto para la UI; produce fragmentos de `reply`. */
  stream(
    ctx: AssistantContext,
    userMessage: string,
  ): AsyncIterable<{ delta: string } | { done: AssistantResponse }>;
}
