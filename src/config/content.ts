/**
 * Contenido público general y revisable. Deliberadamente SIN artículos de ley,
 * fechas, montos ni requisitos específicos no verificados. Todo pendiente de
 * validación jurídica antes de operar públicamente.
 */

export type ServiceContent = {
  slug: string;
  title: string;
  summary: string;
  body: string[];
  note: string;
};

export const SERVICES: ServiceContent[] = [
  {
    slug: "seguros-de-vida",
    title: "Seguros de vida",
    summary:
      "Orientación para investigar si existía una póliza y cómo acercarse a los canales autorizados.",
    body: [
      "Muchas familias no saben con certeza si su ser querido tenía un seguro de vida. Te ayudamos a ordenar lo que sí se conoce y a entender qué canales autorizados existen para investigarlo.",
      "No podemos confirmar montos ni personas beneficiarias: eso corresponde a la aseguradora y a la revisión de un abogado.",
    ],
    note: "Existen canales públicos de orientación, como SIAB-VIDA de CONDUSEF, que un abogado puede ayudarte a usar.",
  },
  {
    slug: "herencias-y-sucesiones",
    title: "Herencias y sucesiones",
    summary:
      "Acompañamiento para entender la sucesión, exista o no testamento.",
    body: [
      "La sucesión organiza cómo se transmiten los bienes. Según el caso, la vía puede ser notarial o judicial.",
      "No determinamos quiénes son herederos ni cómo se reparte: es el abogado quien lo valora con los documentos.",
    ],
    note: "Esta información es general. La vía aplicable depende de tu caso y debe confirmarla un abogado.",
  },
  {
    slug: "pensiones",
    title: "Pensiones",
    summary:
      "Identificación de posibles prestaciones según el régimen de seguridad social.",
    body: [
      "Dependiendo del régimen (IMSS, ISSSTE o ISSSTESON), podrían existir prestaciones como pensión de viudez u orfandad.",
      "Los requisitos difieren entre institutos. Te ayudamos a identificar a cuál acudir y a prepararte para la revisión profesional.",
    ],
    note: "No confirmamos procedencia ni montos de ninguna pensión.",
  },
  {
    slug: "afore",
    title: "AFORE",
    summary: "Orientación sobre la cuenta individual y los recursos del régimen.",
    body: [
      "Puede existir una cuenta de AFORE con recursos y personas beneficiarias designadas.",
      "La disponibilidad de los recursos depende del régimen. Te orientamos sobre cómo localizar la cuenta.",
    ],
    note: "No confirmamos saldos ni beneficiarios.",
  },
  {
    slug: "cuentas-bancarias",
    title: "Cuentas bancarias",
    summary: "Revisión de cuentas y beneficiarios de depósitos.",
    body: [
      "Algunas cuentas de depósito tienen personas beneficiarias designadas. Existe un canal de CONDUSEF para investigarlo.",
      "Tener acceso a una cuenta no equivale a tener derecho sobre ella. Nunca uses credenciales de la persona fallecida.",
    ],
    note: "La titularidad de una cuenta no implica, por sí sola, un derecho sobre los fondos.",
  },
  {
    slug: "documentos",
    title: "Documentos",
    summary: "Ayuda para reunir y organizar la documentación necesaria.",
    body: [
      "Trámites como el acta de defunción suelen ser el punto de partida. Te ayudamos a identificar qué documentos necesitas y en qué orden.",
      "Organizamos tu bóveda documental dentro de tu expediente, con tu autorización.",
    ],
    note: "Distinguimos trámites públicos gratuitos de los servicios profesionales con honorarios.",
  },
];

export function getService(slug: string): ServiceContent | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export const HOW_IT_WORKS = [
  {
    title: "1. Cuéntanos tu situación",
    text: "Puedes conversar con nuestro asistente o responder un formulario. Tú eliges, y puedes cambiar de modalidad cuando quieras.",
  },
  {
    title: "2. Recibe una evaluación preliminar",
    text: "Con la información que confirmes, te mostramos posibles trámites a considerar. Es orientativa y no implica contratación.",
  },
  {
    title: "3. Revisa con un abogado",
    text: "Si lo decides, solicitas una consulta. Un abogado revisa tu caso antes de cualquier paso. Tú tienes el control en todo momento.",
  },
];

export type FaqItem = { question: string; answer: string };

export const FAQ: FaqItem[] = [
  {
    question: "¿La evaluación tiene costo o me obliga a contratar?",
    answer:
      "No. La evaluación inicial es preliminar, orientativa y sin costo. No implica contratación ni ningún compromiso. Si decides avanzar, se agenda una consulta con un abogado.",
  },
  {
    question: "¿El asistente es un abogado?",
    answer:
      "No. El asistente es una herramienta automatizada que ayuda a reunir información y a identificar posibles trámites. Puede equivocarse y no sustituye la asesoría de un abogado. Todo lo que reúnas lo revisa una persona.",
  },
  {
    question: "¿Me van a decir que tengo derecho a cierto dinero?",
    answer:
      "No determinamos derechos, montos ni resultados. Solo orientamos sobre trámites que podrían corresponder, para que un abogado los valore con los documentos.",
  },
  {
    question: "¿Hay trámites que puedo hacer yo sin pagar honorarios?",
    answer:
      "Sí. Varios trámites ante instituciones públicas son gratuitos. Te lo indicamos con transparencia y distinguimos esos trámites de los servicios profesionales con honorarios.",
  },
  {
    question: "¿Qué pasa con mis datos personales?",
    answer:
      "Pedimos la información mínima necesaria. Durante la evaluación no te solicitamos identificaciones completas, datos bancarios ni contraseñas. Consulta nuestro aviso de privacidad para conocer cómo tratamos tus datos.",
  },
  {
    question: "¿Puedo hablar con una persona en cualquier momento?",
    answer:
      "Sí. En cualquier punto puedes solicitar una consulta con un abogado, incluso sin terminar la evaluación.",
  },
];
