import { type FactKey, FACT_VALUE_DOMAIN, labelValue } from "./facts";

/**
 * Árbol de entrevista — ÚNICA fuente de verdad para chat y formulario.
 *
 * El servidor controla las preguntas y las opciones. El chat (IA o mock) pide
 * una pregunta por turno siguiendo `order`; el formulario muestra el mismo
 * conjunto. Así ambas modalidades escriben el mismo modelo de hechos y se puede
 * alternar sin repetir preguntas.
 */

export type QuestionOption = { value: string; label: string };

export type Question = {
  key: FactKey;
  /** Texto empático para el chat. */
  prompt: string;
  /** Etiqueta corta para el formulario. */
  formLabel: string;
  /** Ayuda opcional. */
  help?: string;
  /** Permite respuesta libre además de opciones. */
  allowFreeText: boolean;
  /** Fase cualitativa para el indicador de progreso. */
  phase: "basica" | "tramites" | "resumen";
};

// Construye opciones a partir del dominio permitido de la clave.
function optionsFor(key: FactKey): QuestionOption[] {
  return FACT_VALUE_DOMAIN[key].map((value) => ({ value, label: labelValue(value) }));
}

export const QUESTIONS: Question[] = [
  {
    key: "relacion",
    prompt:
      "Para empezar, y solo si te sientes en confianza: ¿cuál era tu relación con la persona que falleció?",
    formLabel: "¿Cuál era tu relación con la persona fallecida?",
    allowFreeText: false,
    phase: "basica",
  },
  {
    key: "residencia_estado",
    prompt: "¿En qué entidad vives actualmente?",
    formLabel: "Entidad donde vives",
    allowFreeText: false,
    phase: "basica",
  },
  {
    key: "fallecimiento_estado",
    prompt: "¿En qué entidad ocurrió el fallecimiento?",
    formLabel: "Entidad donde ocurrió el fallecimiento",
    allowFreeText: false,
    phase: "basica",
  },
  {
    key: "fallecimiento_cuando",
    prompt: "¿El fallecimiento fue reciente o hace tiempo?",
    formLabel: "¿Cuándo ocurrió el fallecimiento?",
    allowFreeText: false,
    phase: "basica",
  },
  {
    key: "acta_defuncion",
    prompt:
      "¿Cuentas ya con el acta de defunción? (Es distinta del certificado médico; si no estás segura, elige \"No lo sé\".)",
    formLabel: "¿Cuentas con el acta de defunción?",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "testamento",
    prompt: "¿Sabes si la persona dejó testamento?",
    formLabel: "¿Existe testamento?",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "estado_civil",
    prompt: "¿Había un vínculo de matrimonio o concubinato?",
    formLabel: "Vínculo matrimonial o de concubinato",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "hijos_menores",
    prompt:
      "¿Hay hijas o hijos menores de edad? (No necesito ningún dato que los identifique.)",
    formLabel: "¿Hay hijas o hijos menores de edad?",
    help: "No solicitamos nombres ni datos de menores.",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "seguridad_social",
    prompt:
      "¿Sabes si la persona estaba afiliada a algún régimen de seguridad social?",
    formLabel: "Régimen de seguridad social",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "seguro_vida",
    prompt: "¿Tienes conocimiento de algún seguro de vida, aunque no estés segura?",
    formLabel: "¿Seguro de vida conocido o posible?",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "afore",
    prompt: "¿Sabes si tenía una cuenta de AFORE?",
    formLabel: "¿Cuenta de AFORE?",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "cuentas_bancarias",
    prompt: "¿Sabes si tenía cuentas bancarias?",
    formLabel: "¿Cuentas bancarias?",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "inmuebles",
    prompt: "¿Había inmuebles a su nombre (casa, terreno)?",
    formLabel: "¿Inmuebles?",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "vehiculos",
    prompt: "¿Había vehículos a su nombre?",
    formLabel: "¿Vehículos?",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "creditos",
    prompt: "¿Tienes conocimiento de créditos o deudas pendientes?",
    formLabel: "¿Créditos o deudas?",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "prestaciones_laborales",
    prompt: "¿La persona trabajaba y podrían existir prestaciones laborales pendientes?",
    formLabel: "¿Prestaciones laborales pendientes?",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "empresa",
    prompt: "¿Participaba en alguna empresa o negocio?",
    formLabel: "¿Empresas o negocios?",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "bienes_fuera_sonora",
    prompt: "¿Sabes si había bienes fuera de Sonora?",
    formLabel: "¿Bienes fuera de Sonora?",
    allowFreeText: false,
    phase: "tramites",
  },
  {
    key: "conflicto_familiar",
    prompt:
      "Por último: ¿existe algún desacuerdo o conflicto entre familiares que debamos tener en cuenta?",
    formLabel: "¿Conflicto conocido entre familiares?",
    allowFreeText: false,
    phase: "tramites",
  },
];

const QUESTION_BY_KEY = new Map(QUESTIONS.map((q) => [q.key, q]));

export function getQuestion(key: FactKey): Question | undefined {
  return QUESTION_BY_KEY.get(key);
}

export function getQuestionOptions(key: FactKey): QuestionOption[] {
  return optionsFor(key);
}

/** Primera pregunta cuyo hecho aún no está confirmado; null si no falta ninguna. */
export function nextUnanswered(confirmedKeys: ReadonlySet<FactKey>): FactKey | null {
  for (const q of QUESTIONS) {
    if (!confirmedKeys.has(q.key)) return q.key;
  }
  return null;
}

export const ALL_QUESTION_KEYS = QUESTIONS.map((q) => q.key);
