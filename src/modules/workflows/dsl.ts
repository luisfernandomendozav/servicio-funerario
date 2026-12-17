import { z } from "zod";
import {
  FACT_KEYS,
  type FactKey,
  type FactMap,
  isInformative,
} from "@/modules/intake/facts";

/**
 * DSL seguro y limitado para criterios de trámites.
 *
 * Las reglas son DATOS, no código: nada de eval ni de cadenas de if/else
 * dispersas. Operadores permitidos: all, any, equals, in, exists, unknown.
 * La evaluación es TRIVALENTE (true / false / unknown) para distinguir
 * "no indicado" de "falta información".
 */

export type Condition =
  | { op: "equals"; key: FactKey; value: string }
  | { op: "in"; key: FactKey; values: string[] }
  | { op: "exists"; key: FactKey }
  | { op: "unknown"; key: FactKey }
  | { op: "all"; conditions: Condition[] }
  | { op: "any"; conditions: Condition[] };

export type Tri = "true" | "false" | "unknown";

// --- Esquema Zod recursivo (valida reglas cargadas como datos) --------------
export const conditionSchema: z.ZodType<Condition> = z.lazy(() =>
  z.discriminatedUnion("op", [
    z.object({ op: z.literal("equals"), key: z.enum(FACT_KEYS), value: z.string() }),
    z.object({ op: z.literal("in"), key: z.enum(FACT_KEYS), values: z.array(z.string()).min(1) }),
    z.object({ op: z.literal("exists"), key: z.enum(FACT_KEYS) }),
    z.object({ op: z.literal("unknown"), key: z.enum(FACT_KEYS) }),
    z.object({ op: z.literal("all"), conditions: z.array(conditionSchema).min(1) }),
    z.object({ op: z.literal("any"), conditions: z.array(conditionSchema).min(1) }),
  ]),
);

// --- Lógica trivalente -------------------------------------------------------
function triAnd(values: Tri[]): Tri {
  if (values.includes("false")) return "false";
  if (values.includes("unknown")) return "unknown";
  return "true";
}

function triOr(values: Tri[]): Tri {
  if (values.includes("true")) return "true";
  if (values.includes("unknown")) return "unknown";
  return "false";
}

/**
 * Evalúa una condición contra los hechos CONFIRMADOS.
 * Solo se consideran hechos con status "confirmed": el motor nunca decide
 * sobre hechos meramente propuestos por la IA.
 */
export function evaluateCondition(condition: Condition, facts: FactMap): Tri {
  const confirmedValue = (key: FactKey): string | undefined => {
    const f = facts[key];
    if (!f || f.status !== "confirmed") return undefined;
    return f.value;
  };

  switch (condition.op) {
    case "equals": {
      const v = confirmedValue(condition.key);
      if (v === undefined || !isInformative(v)) return "unknown";
      return v === condition.value ? "true" : "false";
    }
    case "in": {
      const v = confirmedValue(condition.key);
      if (v === undefined || !isInformative(v)) return "unknown";
      return condition.values.includes(v) ? "true" : "false";
    }
    case "exists": {
      // "exists" = tenemos un valor concreto y afirmativo.
      const v = confirmedValue(condition.key);
      if (v === undefined) return "unknown";
      if (!isInformative(v)) return "unknown";
      if (v === "no" || v === "ninguna" || v === "ninguno") return "false";
      return "true";
    }
    case "unknown": {
      // Verdadero cuando NO tenemos el hecho de forma informativa.
      const v = confirmedValue(condition.key);
      return v === undefined || !isInformative(v) ? "true" : "false";
    }
    case "all":
      return triAnd(condition.conditions.map((c) => evaluateCondition(c, facts)));
    case "any":
      return triOr(condition.conditions.map((c) => evaluateCondition(c, facts)));
  }
}

/** Devuelve las claves de hechos referenciadas por una condición (para "faltantes"). */
export function referencedKeys(condition: Condition): FactKey[] {
  switch (condition.op) {
    case "equals":
    case "in":
    case "exists":
    case "unknown":
      return [condition.key];
    case "all":
    case "any":
      return condition.conditions.flatMap(referencedKeys);
  }
}
