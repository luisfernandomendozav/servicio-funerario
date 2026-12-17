import type { Condition } from "./dsl";
import type { FactKey } from "@/modules/intake/facts";

/** Resultado trivalente orientado a producto para un trámite. */
export type WorkflowOutcome =
  | "possible" // el trámite podría aplicar (a confirmar por abogado)
  | "needs_information" // falta información para orientar
  | "not_indicated" // no se indica con la información actual (NO = sin derecho)
  | "manual_review"; // requiere revisión humana sí o sí

export type WorkflowPriority = "pronta" | "normal" | "opcional";

export type WorkflowStatus =
  | "draft"
  | "in_review"
  | "published"
  | "retired";

export type LegalSourceRef = {
  title: string;
  url: string;
  authority: string;
  jurisdiction: string;
  /** true solo si un abogado verificó vigencia y contenido. */
  verified: boolean;
};

export type WorkflowStep = {
  code: string;
  title: string;
  description: string;
  /** Quién ejecuta el paso: cliente, despacho o institución externa. */
  actor: "cliente" | "despacho" | "institucion";
};

export type DocumentRequirement = {
  code: string;
  label: string;
  required: boolean;
};

export type WorkflowTemplate = {
  code: string;
  version: number;
  name: string;
  /** Explicación en lenguaje simple y humano. */
  description: string;
  jurisdiction: string;
  institution: string | null;
  category: "A" | "B" | "C" | "D" | "E" | "F";
  priority: WorkflowPriority;
  /** Criterio principal (DSL). */
  criteria: Condition;
  /** Si evalúa true, fuerza revisión humana. */
  manualReviewWhen?: Condition;
  steps: WorkflowStep[];
  documentRequirements: DocumentRequirement[];
  sources: LegalSourceRef[];
  /** Siempre requiere revisión jurídica antes de publicar. */
  reviewRequired: true;
  status: WorkflowStatus;
  /** Marca explícita de contenido no verificado / demo. */
  isDemoContent: boolean;
  /** Vigencia solo si un abogado la validó; de lo contrario null. */
  effectiveDate: string | null;
  approvedBy: string | null;
};

export type WorkflowEvaluation = {
  templateCode: string;
  version: number;
  name: string;
  category: WorkflowTemplate["category"];
  institution: string | null;
  priority: WorkflowPriority;
  outcome: WorkflowOutcome;
  /** Razones legibles de por qué se llegó a este resultado. */
  reasons: string[];
  /** Hechos que faltan por confirmar y ayudarían a orientar. */
  missingFacts: FactKey[];
  reviewFlags: string[];
};
