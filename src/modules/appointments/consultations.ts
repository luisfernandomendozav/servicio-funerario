import "server-only";
import { randomUUID } from "node:crypto";
import { z } from "zod";

/**
 * Solicitudes de consulta (NO contratos, NO pagos).
 *
 * En el MVP una solicitud se crea en estado "pendiente de confirmación por el
 * despacho" y se asigna por defecto al despacho propio configurado (seed, sin
 * hardcodear un ID en el futuro marketplace). Store en memoria para la demo.
 */

export const consultationModalities = ["presencial", "virtual", "indistinto"] as const;

export const consultationRequestSchema = z.object({
  nombre: z.string().min(2, "Ingresa tu nombre.").max(120),
  email: z.string().email("Correo no válido."),
  telefono: z
    .string()
    .trim()
    .max(20)
    .optional()
    .or(z.literal("")),
  modalidad: z.enum(consultationModalities).default("indistinto"),
  mensaje: z.string().max(1000).optional().or(z.literal("")),
  intakeSessionId: z.string().optional(),
  aceptaPrivacidad: z
    .literal(true, { message: "Debes aceptar el aviso de privacidad." }),
});

export type ConsultationRequestInput = z.infer<typeof consultationRequestSchema>;

export type ConsultationRequest = ConsultationRequestInput & {
  id: string;
  createdAt: number;
  status: "pendiente_confirmacion";
  assignedProvider: string;
};

class MemoryConsultationStore {
  private items = new Map<string, ConsultationRequest>();

  create(input: ConsultationRequestInput): ConsultationRequest {
    const req: ConsultationRequest = {
      ...input,
      id: randomUUID(),
      createdAt: Date.now(),
      status: "pendiente_confirmacion",
      // Despacho propio por defecto (configurable vía seed en fase 2).
      assignedProvider: "despacho-propio",
    };
    this.items.set(req.id, req);
    return req;
  }

  get(id: string): ConsultationRequest | undefined {
    return this.items.get(id);
  }

  list(): ConsultationRequest[] {
    return Array.from(this.items.values()).sort(
      (a, b) => b.createdAt - a.createdAt,
    );
  }
}

const globalForConsult = globalThis as unknown as {
  __consultStore?: MemoryConsultationStore;
};

export const consultationStore =
  globalForConsult.__consultStore ??
  (globalForConsult.__consultStore = new MemoryConsultationStore());
