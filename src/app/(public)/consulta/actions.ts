"use server";

import {
  consultationRequestSchema,
  consultationStore,
} from "@/modules/appointments/consultations";
import { getSession } from "@/modules/intake/service";
import { notifications } from "@/modules/notifications/provider";

export type ConsultationFormState =
  | { status: "idle" }
  | { status: "error"; errors: Record<string, string>; message?: string }
  | { status: "success"; requestId: string };

/**
 * Crea una SOLICITUD de consulta (no un contrato). Verifica siempre en el
 * servidor. Vincula la sesión de evaluación solo si pertenece a esta sesión
 * anónima (propiedad verificada por cookie).
 */
export async function createConsultation(
  _prev: ConsultationFormState,
  formData: FormData,
): Promise<ConsultationFormState> {
  const raw = {
    nombre: String(formData.get("nombre") ?? ""),
    email: String(formData.get("email") ?? ""),
    telefono: String(formData.get("telefono") ?? ""),
    modalidad: String(formData.get("modalidad") ?? "indistinto"),
    mensaje: String(formData.get("mensaje") ?? ""),
    aceptaPrivacidad: formData.get("aceptaPrivacidad") === "on",
  };

  const parsed = consultationRequestSchema.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!errors[key]) errors[key] = issue.message;
    }
    return { status: "error", errors };
  }

  // Vinculación de la evaluación: solo la sesión anónima de ESTA cookie.
  const session = await getSession();
  const request = consultationStore.create({
    ...parsed.data,
    intakeSessionId: session?.id,
  });

  // Notificación: en modo demo/preview NO se envía correo real; se registra.
  await notifications.send({
    to: parsed.data.email,
    template: "consulta_recibida",
    data: { nombre: parsed.data.nombre, requestId: request.id },
  });

  return { status: "success", requestId: request.id };
}
