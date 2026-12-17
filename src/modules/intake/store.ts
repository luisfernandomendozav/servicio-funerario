import "server-only";
import { randomUUID } from "node:crypto";
import type { Fact, FactKey } from "./facts";
import type { ConversationMessage } from "@/modules/ai/types";

/**
 * Almacén de sesiones de entrevista para MODO DEMO.
 *
 * Mantiene las sesiones en memoria del proceso (Map). Es suficiente para la
 * demo local y para los tests; no es persistente entre reinicios ni apto para
 * producción. En fase 2 se sustituye por tablas en Neon (intake_sessions,
 * intake_facts, conversation_messages) detrás de esta MISMA interfaz.
 *
 * Minimización: solo se guardan hechos del árbol controlado; nunca INE, CURP,
 * NSS, datos bancarios ni archivos en la sesión anónima.
 */

export type IntakeMode = "chat" | "form";

export type IntakeSession = {
  id: string;
  createdAt: number;
  updatedAt: number;
  facts: Fact[];
  messages: ConversationMessage[];
  /** Token de un solo uso para vincular con una cuenta verificada (fase 2). */
  claimToken: string;
  claimed: boolean;
};

interface IntakeStore {
  create(): IntakeSession;
  get(id: string): IntakeSession | undefined;
  save(session: IntakeSession): void;
}

class MemoryIntakeStore implements IntakeStore {
  private sessions = new Map<string, IntakeSession>();

  create(): IntakeSession {
    const now = Date.now();
    const session: IntakeSession = {
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
      facts: [],
      messages: [],
      claimToken: randomUUID(),
      claimed: false,
    };
    this.sessions.set(session.id, session);
    return session;
  }

  get(id: string): IntakeSession | undefined {
    return this.sessions.get(id);
  }

  save(session: IntakeSession): void {
    session.updatedAt = Date.now();
    this.sessions.set(session.id, session);
  }
}

// Singleton resistente a HMR en desarrollo.
const globalForStore = globalThis as unknown as {
  __intakeStore?: IntakeStore;
};

export const intakeStore: IntakeStore =
  globalForStore.__intakeStore ?? (globalForStore.__intakeStore = new MemoryIntakeStore());

// --- Operaciones de dominio sobre una sesión --------------------------------

export function upsertFact(session: IntakeSession, fact: Fact): void {
  const idx = session.facts.findIndex((f) => f.key === fact.key);
  if (idx >= 0) session.facts[idx] = fact;
  else session.facts.push(fact);
}

export function confirmedKeys(session: IntakeSession): FactKey[] {
  return session.facts
    .filter((f) => f.status === "confirmed")
    .map((f) => f.key);
}
