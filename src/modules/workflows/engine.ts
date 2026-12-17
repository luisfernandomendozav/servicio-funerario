import { evaluateCondition, referencedKeys, type Condition } from "./dsl";
import { WORKFLOW_TEMPLATES } from "./templates";
import type { WorkflowEvaluation, WorkflowOutcome, WorkflowTemplate } from "./types";
import {
  type FactKey,
  type FactMap,
  FACT_LABELS,
  isInformative,
} from "@/modules/intake/facts";

/**
 * Motor de evaluación de trámites.
 *
 * Es determinista: dadas las mismas reglas (versionadas) y los mismos hechos
 * confirmados, produce el mismo resultado. El LLM NO interviene aquí. Ningún
 * resultado afirma derechos: solo orienta sobre posibles trámites a revisar.
 */

// Revisiones transversales: banderas que siempre conviene marcar a revisión.
type TransversalFlag = { code: string; when: Condition; reason: string };

const TRANSVERSAL_FLAGS: TransversalFlag[] = [
  {
    code: "menores",
    when: { op: "equals", key: "hijos_menores", value: "si" },
    reason: "Hay hijas o hijos menores; requiere revisión para proteger sus intereses.",
  },
  {
    code: "conflicto",
    when: { op: "equals", key: "conflicto_familiar", value: "si" },
    reason: "Se reporta conflicto entre familiares; requiere revisión humana.",
  },
  {
    code: "fuera-sonora",
    when: { op: "equals", key: "bienes_fuera_sonora", value: "si" },
    reason: "Hay bienes fuera de Sonora; puede implicar otra jurisdicción.",
  },
  {
    code: "representante",
    when: { op: "equals", key: "relacion", value: "representante" },
    reason: "El solicitante actúa como representante; validar capacidad y representación.",
  },
];

function missingFrom(criteria: Condition, facts: FactMap): FactKey[] {
  const keys = Array.from(new Set(referencedKeys(criteria)));
  return keys.filter((k) => {
    const f = facts[k];
    return !f || f.status !== "confirmed" || !isInformative(f.value);
  });
}

function outcomeFromTri(tri: "true" | "false" | "unknown"): WorkflowOutcome {
  if (tri === "true") return "possible";
  if (tri === "unknown") return "needs_information";
  return "not_indicated";
}

export function evaluateTemplate(
  template: WorkflowTemplate,
  facts: FactMap,
): WorkflowEvaluation {
  const tri = evaluateCondition(template.criteria, facts);
  let outcome = outcomeFromTri(tri);
  const reasons: string[] = [];
  const reviewFlags: string[] = [];

  if (outcome === "possible") {
    reasons.push("Con la información confirmada, este trámite podría aplicar.");
  } else if (outcome === "needs_information") {
    reasons.push("Falta confirmar información para orientar sobre este trámite.");
  } else {
    reasons.push(
      "Con la información actual no se indica este trámite. Esto no significa que no tengas derechos; confírmalo con el abogado.",
    );
  }

  // Revisión humana específica de la plantilla.
  if (template.manualReviewWhen) {
    const mr = evaluateCondition(template.manualReviewWhen, facts);
    if (mr === "true") {
      outcome = "manual_review";
      reviewFlags.push(`${template.code}:manual`);
      reasons.push("Este caso requiere revisión directa de un abogado.");
    }
  }

  // Banderas transversales (aplican a cualquier trámite activo).
  if (outcome === "possible" || outcome === "manual_review") {
    for (const flag of TRANSVERSAL_FLAGS) {
      if (evaluateCondition(flag.when, facts) === "true") {
        reviewFlags.push(flag.code);
        reasons.push(flag.reason);
        outcome = "manual_review";
      }
    }
  }

  return {
    templateCode: template.code,
    version: template.version,
    name: template.name,
    category: template.category,
    institution: template.institution,
    priority: template.priority,
    outcome,
    reasons,
    missingFacts: missingFrom(template.criteria, facts),
    reviewFlags: Array.from(new Set(reviewFlags)),
  };
}

export type EvaluationReport = {
  evaluations: WorkflowEvaluation[];
  possible: WorkflowEvaluation[];
  needsInformation: WorkflowEvaluation[];
  manualReview: WorkflowEvaluation[];
  notIndicated: WorkflowEvaluation[];
  globalFlags: string[];
  disclaimer: string;
};

const DISCLAIMER =
  "Esta evaluación es preliminar y orientativa. No determina derechos, montos ni plazos, no implica contratación y será revisada por un abogado.";

export function evaluateAll(
  facts: FactMap,
  templates: WorkflowTemplate[] = WORKFLOW_TEMPLATES,
): EvaluationReport {
  const evaluations = templates.map((t) => evaluateTemplate(t, facts));

  const globalFlags = Array.from(
    new Set(evaluations.flatMap((e) => e.reviewFlags)),
  );

  return {
    evaluations,
    possible: evaluations.filter((e) => e.outcome === "possible"),
    needsInformation: evaluations.filter((e) => e.outcome === "needs_information"),
    manualReview: evaluations.filter((e) => e.outcome === "manual_review"),
    notIndicated: evaluations.filter((e) => e.outcome === "not_indicated"),
    globalFlags,
    disclaimer: DISCLAIMER,
  };
}

/** Texto legible de un hecho faltante (para listas en la UI). */
export function missingLabel(key: FactKey): string {
  return FACT_LABELS[key];
}
