import "server-only";
import { getEnv } from "@/lib/env";

/**
 * NotificationProvider — en el MVP NUNCA envía comunicaciones reales por
 * defecto. El adaptador "preview" registra la notificación (sin PII sensible)
 * para inspección. El adaptador real (Resend) queda para fase 4 y requiere
 * clave, dominio verificado y evaluación de privacidad.
 */

export type NotificationTemplate = "consulta_recibida";

export type NotificationMessage = {
  to: string;
  template: NotificationTemplate;
  data: Record<string, string>;
};

export type SendResult = {
  delivered: boolean;
  mode: "preview" | "resend";
  note: string;
};

export interface NotificationProvider {
  send(message: NotificationMessage): Promise<SendResult>;
}

function maskEmail(email: string): string {
  const [user, domain] = email.split("@");
  if (!domain) return "***";
  return `${user.slice(0, 2)}***@${domain}`;
}

class PreviewNotificationProvider implements NotificationProvider {
  async send(message: NotificationMessage): Promise<SendResult> {
    // No se registra el contenido completo ni PII sensible: solo metadatos.
    console.info(
      `[notifications:preview] plantilla=${message.template} destinatario=${maskEmail(
        message.to,
      )} (no se envió correo real)`,
    );
    return {
      delivered: false,
      mode: "preview",
      note: "Modo preview: no se envió ningún correo real.",
    };
  }
}

const globalForNotif = globalThis as unknown as {
  __notifProvider?: NotificationProvider;
};

function build(): NotificationProvider {
  const env = getEnv();
  if (env.NOTIFICATIONS_MODE === "resend" && env.RESEND_API_KEY) {
    // TODO (fase 4): adaptador real de Resend. Hasta entonces, preview.
    console.warn("[notifications] Resend aún no implementado; usando preview.");
  }
  return new PreviewNotificationProvider();
}

export const notifications: NotificationProvider =
  globalForNotif.__notifProvider ?? (globalForNotif.__notifProvider = build());
