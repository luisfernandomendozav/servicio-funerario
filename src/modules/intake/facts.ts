import { z } from "zod";

/**
 * Modelo de HECHOS de la entrevista inicial.
 *
 * Tanto la ruta de chat (IA) como el formulario tradicional escriben ESTE mismo
 * modelo. Los hechos son datos del usuario, revisables y confirmables; nunca se
 * infieren derechos, parentescos ni patrimonio. El LLM solo PROPONE hechos; el
 * servidor controla las claves, valores permitidos y transiciones de estado.
 */

// Claves de hechos permitidas (lista cerrada; el servidor rechaza otras).
export const FACT_KEYS = [
  "relacion", // relación del solicitante con la persona fallecida
  "residencia_estado", // entidad de residencia del solicitante
  "fallecimiento_estado", // entidad donde ocurrió el fallecimiento
  "fallecimiento_cuando", // reciente u ocurrido hace tiempo
  "acta_defuncion", // ¿se cuenta con acta/certificado de defunción?
  "testamento", // ¿existe testamento conocido?
  "estado_civil", // vínculo matrimonial / concubinato
  "hijos_menores", // ¿hay hijos menores de edad? (sin datos identificables)
  "seguridad_social", // régimen de seguridad social del fallecido
  "seguro_vida", // ¿pólizas de seguro de vida conocidas o posibles?
  "afore", // ¿cuenta de AFORE?
  "cuentas_bancarias", // ¿cuentas bancarias conocidas?
  "inmuebles", // ¿inmuebles?
  "vehiculos", // ¿vehículos?
  "creditos", // ¿créditos o deudas?
  "prestaciones_laborales", // ¿prestaciones laborales pendientes?
  "empresa", // ¿participación en empresas o negocios?
  "bienes_fuera_sonora", // ¿bienes fuera de Sonora?
  "conflicto_familiar", // ¿conflicto conocido entre familiares?
] as const;

export type FactKey = (typeof FACT_KEYS)[number];

// Valores centinela comunes a casi todas las preguntas.
// Distinguimos: desconocido (no_se), omitido (prefiero_no_responder),
// no aplicable (no_aplica) y los valores concretos de cada pregunta.
export const SENTINEL = {
  unknown: "no_se",
  declined: "prefiero_no_responder",
  notApplicable: "no_aplica",
} as const;

// Dominios de valores permitidos por clave (incluye centinelas comunes).
const yesNo = ["si", "no", SENTINEL.unknown, SENTINEL.declined] as const;

export const FACT_VALUE_DOMAIN: Record<FactKey, readonly string[]> = {
  relacion: [
    "conyuge",
    "concubino",
    "hijo",
    "padre",
    "otro_familiar",
    "beneficiario",
    "albacea",
    "representante",
    "otro",
    SENTINEL.declined,
  ],
  residencia_estado: ["sonora", "otro_estado", SENTINEL.unknown, SENTINEL.declined],
  fallecimiento_estado: ["sonora", "otro_estado", SENTINEL.unknown, SENTINEL.declined],
  fallecimiento_cuando: ["reciente", "hace_tiempo", SENTINEL.unknown, SENTINEL.declined],
  acta_defuncion: yesNo,
  testamento: yesNo,
  estado_civil: [
    "matrimonio",
    "concubinato",
    "ninguno",
    SENTINEL.unknown,
    SENTINEL.declined,
  ],
  hijos_menores: yesNo,
  seguridad_social: [
    "imss",
    "issste",
    "issteson",
    "otra",
    "ninguna",
    SENTINEL.unknown,
    SENTINEL.declined,
  ],
  seguro_vida: yesNo,
  afore: yesNo,
  cuentas_bancarias: yesNo,
  inmuebles: yesNo,
  vehiculos: yesNo,
  creditos: yesNo,
  prestaciones_laborales: yesNo,
  empresa: yesNo,
  bienes_fuera_sonora: yesNo,
  conflicto_familiar: yesNo,
};

export const FACT_STATUSES = ["proposed", "confirmed", "declined"] as const;
export type FactStatus = (typeof FACT_STATUSES)[number];

export type Fact = {
  key: FactKey;
  value: string;
  status: FactStatus;
  sourceMessageId?: string;
  /** Fragmento mínimo que originó el hecho (para revisión humana). */
  evidenceExcerpt?: string;
};

// Esquema Zod del hecho, con validación de que value ∈ dominio de la clave.
export const factSchema = z
  .object({
    key: z.enum(FACT_KEYS),
    value: z.string().min(1).max(120),
    status: z.enum(FACT_STATUSES).default("proposed"),
    sourceMessageId: z.string().max(120).optional(),
    evidenceExcerpt: z.string().max(280).optional(),
  })
  .refine((f) => FACT_VALUE_DOMAIN[f.key].includes(f.value), {
    message: "Valor no permitido para esta clave de hecho.",
    path: ["value"],
  });

export type FactInput = z.infer<typeof factSchema>;

/** Valores que representan "no sé realmente este hecho" para el motor. */
const NON_INFORMATIVE: ReadonlySet<string> = new Set([
  SENTINEL.unknown,
  SENTINEL.declined,
]);

export function isInformative(value: string): boolean {
  return !NON_INFORMATIVE.has(value);
}

/** Colección de hechos indexada por clave; conserva el último por clave. */
export type FactMap = Partial<Record<FactKey, Fact>>;

export function toFactMap(facts: Fact[]): FactMap {
  const map: FactMap = {};
  for (const f of facts) map[f.key] = f;
  return map;
}

// Etiquetas legibles en español para mostrar en resúmenes.
export const FACT_LABELS: Record<FactKey, string> = {
  relacion: "Tu relación con la persona fallecida",
  residencia_estado: "Entidad donde vives",
  fallecimiento_estado: "Entidad donde ocurrió el fallecimiento",
  fallecimiento_cuando: "Momento del fallecimiento",
  acta_defuncion: "Acta o certificado de defunción",
  testamento: "Existencia de testamento",
  estado_civil: "Vínculo matrimonial o de concubinato",
  hijos_menores: "Hijas o hijos menores de edad",
  seguridad_social: "Régimen de seguridad social",
  seguro_vida: "Seguro de vida",
  afore: "Cuenta de AFORE",
  cuentas_bancarias: "Cuentas bancarias",
  inmuebles: "Inmuebles",
  vehiculos: "Vehículos",
  creditos: "Créditos o deudas",
  prestaciones_laborales: "Prestaciones laborales pendientes",
  empresa: "Participación en empresas o negocios",
  bienes_fuera_sonora: "Bienes fuera de Sonora",
  conflicto_familiar: "Conflicto conocido entre familiares",
};

export const VALUE_LABELS: Record<string, string> = {
  // comunes
  si: "Sí",
  no: "No",
  no_se: "No lo sé",
  prefiero_no_responder: "Prefiero no responder",
  no_aplica: "No aplica",
  // relacion
  conyuge: "Cónyuge",
  concubino: "Concubina/concubinario",
  hijo: "Hija o hijo",
  padre: "Madre o padre",
  otro_familiar: "Otro familiar",
  beneficiario: "Posible beneficiario",
  albacea: "Albacea",
  representante: "Representante",
  otro: "Otro",
  // estados
  sonora: "Sonora",
  otro_estado: "Otra entidad",
  // fallecimiento_cuando
  reciente: "Reciente",
  hace_tiempo: "Hace tiempo",
  // estado_civil
  matrimonio: "Matrimonio",
  concubinato: "Concubinato",
  ninguno: "Ninguno",
  // seguridad social
  imss: "IMSS",
  issste: "ISSSTE",
  issteson: "ISSSTESON",
  otra: "Otra",
  ninguna: "Ninguna",
};

export function labelValue(value: string): string {
  return VALUE_LABELS[value] ?? value;
}
