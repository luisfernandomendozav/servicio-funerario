/**
 * Configuración de marca y contacto — EDITABLE.
 *
 * IMPORTANTE: Todos los datos aquí son PROVISIONALES / de DEMO. No representan
 * un despacho, domicilio, teléfono, cédula ni identidad reales. Antes de operar
 * públicamente, el despacho debe reemplazar estos valores con datos verificados
 * y validar los textos legales. Los campos opcionales que queden `null` se
 * OCULTAN en la interfaz en lugar de mostrar datos inventados.
 */

export type ContactInfo = {
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  addressLine: string | null;
  city: string;
  state: string;
  country: string;
  scheduleNote: string | null;
};

export type BrandConfig = {
  name: string;
  tagline: string;
  shortDescription: string;
  /** Nombre del despacho proveedor inicial. Provisional / demo. */
  firmName: string | null;
  contact: ContactInfo;
  timezone: string;
  currency: string;
  /** Mostrar banners "modo demo / datos ficticios" en la interfaz. */
  demoMode: boolean;
};

export const brand: BrandConfig = {
  name: "Legado Contigo",
  tagline: "No tienes que resolverlo todo por tu cuenta.",
  shortDescription:
    "Acompañamiento jurídico y patrimonial después de perder a un ser querido.",
  firmName: null, // Sin dato verificado → se oculta en la interfaz.
  contact: {
    phone: null,
    email: null,
    whatsapp: null,
    addressLine: null,
    city: "Hermosillo",
    state: "Sonora",
    country: "México",
    scheduleNote: null,
  },
  timezone: "America/Hermosillo",
  currency: "MXN",
  demoMode: true,
};

/** Paleta aprobada (ver docs/DESIGN_SYSTEM.md). */
export const palette = {
  marfil: "#F8F6F0",
  azulProfundo: "#243B53",
  verdeSalvia: "#8FA99B",
  arena: "#E7DFD2",
  texto: "#334155",
} as const;
