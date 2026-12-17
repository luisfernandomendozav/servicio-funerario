import type { WorkflowTemplate } from "./types";

/**
 * Plantillas semilla del MVP — CONTENIDO DEMO / BORRADOR.
 *
 * NINGUNA está "published": todas requieren revisión jurídica registrada antes
 * de publicarse. Las fuentes NO están verificadas (verified: false) y las fechas
 * de vigencia son null ("Fecha por confirmar con tu abogado"). El motor usa
 * estas plantillas para ORIENTAR sobre posibles trámites, nunca para afirmar
 * derechos, montos, plazos ni resultados.
 */

const S = {
  registroCivilSonora: {
    title: "Registro de defunción — Gobierno de Sonora",
    url: "https://www.sonora.gob.mx/servicios-y-tramites/702.901-registro-de-defuncion",
    authority: "Gobierno del Estado de Sonora",
    jurisdiction: "Sonora",
    verified: false,
  },
  condusef: {
    title: "CONDUSEF — Portal institucional",
    url: "https://www.condusef.gob.mx/",
    authority: "CONDUSEF",
    jurisdiction: "Federal",
    verified: false,
  },
  imss: {
    title: "IMSS — Pensiones",
    url: "https://www.imss.gob.mx/pensiones",
    authority: "IMSS",
    jurisdiction: "Federal",
    verified: false,
  },
  consar: {
    title: "CONSAR — gob.mx",
    url: "https://www.gob.mx/consar",
    authority: "CONSAR",
    jurisdiction: "Federal",
    verified: false,
  },
  congresoSonora: {
    title: "Congreso del Estado de Sonora",
    url: "https://www.congresoson.gob.mx/",
    authority: "Congreso de Sonora",
    jurisdiction: "Sonora",
    verified: false,
  },
} as const;

export const WORKFLOW_TEMPLATES: WorkflowTemplate[] = [
  // A. Acta / certificado de defunción -------------------------------------
  {
    code: "acta-defuncion",
    version: 1,
    name: "Acta o certificado de defunción",
    description:
      "Si aún no cuentas con el acta de defunción, es uno de los primeros documentos que suele necesitarse para otros trámites. El certificado médico de defunción y el acta del Registro Civil son documentos distintos.",
    jurisdiction: "Sonora",
    institution: "Registro Civil de Sonora",
    category: "A",
    priority: "pronta",
    criteria: { op: "equals", key: "acta_defuncion", value: "no" },
    steps: [
      {
        code: "identificar",
        title: "Identificar qué documento tienes",
        description:
          "Distinguir entre el certificado médico de defunción y el acta del Registro Civil.",
        actor: "cliente",
      },
      {
        code: "orientar-registro",
        title: "Orientación al Registro Civil",
        description:
          "Ubicar la oficina del Registro Civil correspondiente y los requisitos vigentes.",
        actor: "despacho",
      },
    ],
    documentRequirements: [
      { code: "certificado-medico", label: "Certificado médico de defunción", required: false },
      { code: "identificacion-solicitante", label: "Identificación del solicitante", required: false },
    ],
    sources: [S.registroCivilSonora],
    reviewRequired: true,
    status: "draft",
    isDemoContent: true,
    effectiveDate: null,
    approvedBy: null,
  },

  // B. Seguro de vida -------------------------------------------------------
  {
    code: "seguro-vida",
    version: 1,
    name: "Seguro de vida",
    description:
      "Puede existir una póliza de seguro de vida con personas beneficiarias designadas. Cuando se desconoce si había póliza, existen canales autorizados de orientación, como SIAB-VIDA de CONDUSEF, para investigarlo. No podemos confirmar montos ni beneficiarios.",
    jurisdiction: "Federal",
    institution: "CONDUSEF / aseguradora",
    category: "B",
    priority: "normal",
    criteria: {
      op: "any",
      conditions: [
        { op: "equals", key: "seguro_vida", value: "si" },
        { op: "unknown", key: "seguro_vida" },
      ],
    },
    steps: [
      {
        code: "revisar-polizas",
        title: "Revisar pólizas conocidas",
        description: "Reunir documentos de pólizas que la familia conozca.",
        actor: "cliente",
      },
      {
        code: "orientacion-siab",
        title: "Orientación sobre búsqueda de pólizas",
        description:
          "El abogado orienta sobre canales autorizados (p. ej. SIAB-VIDA de CONDUSEF) para investigar pólizas desconocidas.",
        actor: "despacho",
      },
    ],
    documentRequirements: [
      { code: "poliza", label: "Póliza o número de póliza (si se conoce)", required: false },
      { code: "acta-defuncion", label: "Acta de defunción", required: true },
    ],
    sources: [S.condusef],
    reviewRequired: true,
    status: "draft",
    isDemoContent: true,
    effectiveDate: null,
    approvedBy: null,
  },

  // C. Sucesión -------------------------------------------------------------
  {
    code: "sucesion",
    version: 1,
    name: "Sucesión (herencia)",
    description:
      "La sucesión organiza cómo se transmiten los bienes. Según exista o no testamento, la vía puede ser notarial o judicial. No determinamos herederos, repartos ni la vía aplicable: eso lo valora el abogado con los documentos.",
    jurisdiction: "Sonora",
    institution: "Notaría / Juzgado",
    category: "C",
    priority: "normal",
    criteria: {
      op: "any",
      conditions: [
        { op: "exists", key: "testamento" },
        { op: "unknown", key: "testamento" },
        { op: "exists", key: "inmuebles" },
        { op: "exists", key: "vehiculos" },
      ],
    },
    manualReviewWhen: {
      op: "any",
      conditions: [
        { op: "equals", key: "hijos_menores", value: "si" },
        { op: "equals", key: "conflicto_familiar", value: "si" },
        { op: "equals", key: "bienes_fuera_sonora", value: "si" },
      ],
    },
    steps: [
      {
        code: "investigar-testamento",
        title: "Investigación de testamento",
        description:
          "Verificar si existe testamento y su tipo, por los medios que correspondan.",
        actor: "despacho",
      },
      {
        code: "evaluar-via",
        title: "Evaluación de la vía sucesoria",
        description:
          "El abogado valora si procede vía testamentaria o intestamentaria. No se define en esta evaluación.",
        actor: "despacho",
      },
    ],
    documentRequirements: [
      { code: "acta-defuncion", label: "Acta de defunción", required: true },
      { code: "identificaciones", label: "Identificaciones de posibles interesados", required: false },
      { code: "escrituras", label: "Escrituras o títulos (si existen)", required: false },
    ],
    sources: [S.congresoSonora],
    reviewRequired: true,
    status: "draft",
    isDemoContent: true,
    effectiveDate: null,
    approvedBy: null,
  },

  // D. Pensiones ------------------------------------------------------------
  {
    code: "pensiones",
    version: 1,
    name: "Pensiones y prestaciones por fallecimiento",
    description:
      "Según el régimen de seguridad social del que la persona fallecida fuera derechohabiente, podrían existir prestaciones como pensión de viudez u orfandad. Los requisitos difieren entre IMSS, ISSSTE e ISSSTESON. No confirmamos procedencia ni montos.",
    jurisdiction: "Federal / Estatal",
    institution: "IMSS / ISSSTE / ISSSTESON",
    category: "D",
    priority: "normal",
    criteria: {
      op: "any",
      conditions: [
        { op: "in", key: "seguridad_social", values: ["imss", "issste", "issteson", "otra"] },
        { op: "unknown", key: "seguridad_social" },
      ],
    },
    manualReviewWhen: {
      op: "equals",
      key: "hijos_menores",
      value: "si",
    },
    steps: [
      {
        code: "identificar-regimen",
        title: "Identificar el régimen",
        description: "Determinar a qué instituto estaba afiliada la persona fallecida.",
        actor: "cliente",
      },
      {
        code: "revisar-requisitos",
        title: "Revisar requisitos del instituto",
        description:
          "El abogado orienta sobre los requisitos vigentes del instituto correspondiente.",
        actor: "despacho",
      },
    ],
    documentRequirements: [
      { code: "acta-defuncion", label: "Acta de defunción", required: true },
      { code: "nss-numero", label: "Número de afiliación (si se conoce)", required: false },
    ],
    sources: [S.imss],
    reviewRequired: true,
    status: "draft",
    isDemoContent: true,
    effectiveDate: null,
    approvedBy: null,
  },

  // E. AFORE ----------------------------------------------------------------
  {
    code: "afore",
    version: 1,
    name: "Recursos de AFORE",
    description:
      "Puede existir una cuenta individual de AFORE con recursos y personas beneficiarias designadas. La disponibilidad de los recursos depende del régimen. No confirmamos saldos ni beneficiarios.",
    jurisdiction: "Federal",
    institution: "AFORE / CONSAR",
    category: "E",
    priority: "normal",
    criteria: {
      op: "any",
      conditions: [
        { op: "equals", key: "afore", value: "si" },
        { op: "unknown", key: "afore" },
      ],
    },
    steps: [
      {
        code: "ubicar-afore",
        title: "Ubicar la AFORE",
        description: "Identificar en qué administradora estaba la cuenta, si se conoce.",
        actor: "cliente",
      },
      {
        code: "orientar-consar",
        title: "Orientación sobre localización de cuenta",
        description:
          "El abogado orienta sobre los canales de CONSAR para localizar la cuenta y los recursos disponibles según el régimen.",
        actor: "despacho",
      },
    ],
    documentRequirements: [
      { code: "acta-defuncion", label: "Acta de defunción", required: true },
    ],
    sources: [S.consar],
    reviewRequired: true,
    status: "draft",
    isDemoContent: true,
    effectiveDate: null,
    approvedBy: null,
  },

  // F. Cuentas bancarias ----------------------------------------------------
  {
    code: "cuentas-bancarias",
    version: 1,
    name: "Cuentas bancarias y beneficiarios de depósitos",
    description:
      "Algunas cuentas de depósito tienen personas beneficiarias designadas. Existe un canal de CONDUSEF para investigar beneficiarios de cuentas de depósito. Tener acceso a una cuenta no equivale a tener derecho sobre ella; no uses credenciales de la persona fallecida.",
    jurisdiction: "Federal",
    institution: "CONDUSEF / banco",
    category: "F",
    priority: "normal",
    criteria: {
      op: "any",
      conditions: [
        { op: "equals", key: "cuentas_bancarias", value: "si" },
        { op: "unknown", key: "cuentas_bancarias" },
      ],
    },
    steps: [
      {
        code: "listar-cuentas",
        title: "Listar cuentas conocidas",
        description: "Reunir información de cuentas que la familia conozca (sin usar credenciales ajenas).",
        actor: "cliente",
      },
      {
        code: "orientar-beneficiarios",
        title: "Orientación sobre beneficiarios de depósitos",
        description:
          "El abogado orienta sobre el canal de CONDUSEF para investigar beneficiarios de cuentas de depósito.",
        actor: "despacho",
      },
    ],
    documentRequirements: [
      { code: "acta-defuncion", label: "Acta de defunción", required: true },
    ],
    sources: [S.condusef],
    reviewRequired: true,
    status: "draft",
    isDemoContent: true,
    effectiveDate: null,
    approvedBy: null,
  },
];

export function getTemplate(code: string): WorkflowTemplate | undefined {
  return WORKFLOW_TEMPLATES.find((t) => t.code === code);
}
