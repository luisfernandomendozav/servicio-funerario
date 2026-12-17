import "server-only";
import { cookies } from "next/headers";
import {
  intakeStore,
  upsertFact,
  confirmedKeys,
  type IntakeSession,
} from "./store";
import {
  factSchema,
  type Fact,
  type FactKey,
  toFactMap,
} from "./facts";
import { evaluateAll, type EvaluationReport } from "@/modules/workflows/engine";

const COOKIE = "lc_intake";
const COOKIE_MAX_AGE = 60 * 60 * 6; // 6 horas: sesión anónima temporal.

/**
 * Servicio de entrevista: puente entre las rutas (chat/form) y el almacén.
 * Gestiona la sesión anónima por cookie, hechos y la evaluación del motor.
 */

export async function getOrCreateSession(): Promise<IntakeSession> {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value;
  if (id) {
    const existing = intakeStore.get(id);
    if (existing) return existing;
  }
  const session = intakeStore.create();
  jar.set(COOKIE, session.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
  return session;
}

export async function getSession(): Promise<IntakeSession | null> {
  const jar = await cookies();
  const id = jar.get(COOKIE)?.value;
  if (!id) return null;
  return intakeStore.get(id) ?? null;
}

/** Aplica hechos (valida contra el dominio). Devuelve los aplicados. */
export function applyFacts(
  session: IntakeSession,
  rawFacts: unknown[],
): Fact[] {
  const applied: Fact[] = [];
  for (const raw of rawFacts) {
    const parsed = factSchema.safeParse(raw);
    if (!parsed.success) continue; // se descartan hechos inválidos
    upsertFact(session, parsed.data);
    applied.push(parsed.data);
  }
  intakeStore.save(session);
  return applied;
}

/** Marca como confirmados los hechos indicados por clave. */
export function confirmFacts(session: IntakeSession, keys: FactKey[]): void {
  for (const key of keys) {
    const fact = session.facts.find((f) => f.key === key);
    if (fact) fact.status = "confirmed";
  }
  intakeStore.save(session);
}

/** Guarda respuestas del formulario como hechos CONFIRMADOS directamente. */
export function submitFormAnswers(
  session: IntakeSession,
  answers: Record<string, string>,
): { applied: Fact[]; rejected: string[] } {
  const applied: Fact[] = [];
  const rejected: string[] = [];
  for (const [key, value] of Object.entries(answers)) {
    if (!value) continue;
    const parsed = factSchema.safeParse({ key, value, status: "confirmed" });
    if (!parsed.success) {
      rejected.push(key);
      continue;
    }
    upsertFact(session, parsed.data);
    applied.push(parsed.data);
  }
  intakeStore.save(session);
  return { applied, rejected };
}

export function getReport(session: IntakeSession): EvaluationReport {
  return evaluateAll(toFactMap(session.facts));
}

export { confirmedKeys };
