"use server";

import { redirect } from "next/navigation";
import {
  getOrCreateSession,
  getSession,
  submitFormAnswers,
  confirmFacts,
} from "@/modules/intake/service";
import { ALL_QUESTION_KEYS } from "@/modules/intake/questions";
import type { FactKey } from "@/modules/intake/facts";

/**
 * Guarda las respuestas del formulario (o la revisión del resumen) como hechos
 * CONFIRMADOS y lleva a la persona a su resumen. El servidor valida cada clave
 * y valor; las respuestas inválidas se descartan sin romper el flujo.
 */
export async function saveIntakeForm(formData: FormData): Promise<void> {
  const session = await getOrCreateSession();

  const answers: Record<string, string> = {};
  for (const key of ALL_QUESTION_KEYS) {
    const value = formData.get(key);
    if (typeof value === "string" && value.length > 0) {
      answers[key] = value;
    }
  }

  submitFormAnswers(session, answers);
  redirect("/evaluacion/resumen");
}

/**
 * Confirma todos los hechos propuestos (p. ej. recabados por el chat) para que
 * el motor pueda evaluarlos. Usado desde el resumen.
 */
export async function confirmProposedFacts(): Promise<void> {
  const session = await getSession();
  if (!session) {
    redirect("/evaluacion");
  }
  const proposedKeys = session.facts
    .filter((f) => f.status === "proposed")
    .map((f) => f.key as FactKey);
  confirmFacts(session, proposedKeys);
  redirect("/evaluacion/resumen");
}
