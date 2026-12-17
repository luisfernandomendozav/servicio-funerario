import { z } from "zod";

/**
 * Validación central de variables de entorno (límite de confianza).
 * Solo debe importarse desde código de SERVIDOR. Nunca exponer claves al cliente.
 */

const serverSchema = z.object({
  APP_MODE: z.enum(["demo", "production"]).default("demo"),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),

  // Se acepta cualquier cadena (o nada): así un valor placeholder no rompe el
  // build/deploy en modo demo. La conexión real se valida al usar la base
  // (db:migrate / db:seed), no al arrancar la app.
  DATABASE_URL: z.string().optional(),
  DATABASE_URL_MIGRATIONS: z.string().optional(),

  AUTH_SECRET: z.string().min(1).optional(),
  DEMO_LOGIN_ENABLED: z
    .enum(["true", "false"])
    .default("true")
    .transform((v) => v === "true"),

  AI_PROVIDER: z.enum(["mock", "anthropic", "openai"]).default("mock"),
  AI_MODEL: z.string().default("claude-sonnet-4-6"),
  ANTHROPIC_API_KEY: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),

  STORAGE_MODE: z.enum(["local", "s3"]).default("local"),
  STORAGE_LOCAL_DIR: z.string().default(".storage"),
  S3_BUCKET: z.string().optional(),
  S3_REGION: z.string().optional(),
  S3_ACCESS_KEY_ID: z.string().optional(),
  S3_SECRET_ACCESS_KEY: z.string().optional(),

  NOTIFICATIONS_MODE: z.enum(["preview", "resend"]).default("preview"),
  RESEND_API_KEY: z.string().optional(),
  NOTIFICATIONS_FROM: z.string().default("Legado Contigo <no-reply@example.test>"),
});

export type ServerEnv = z.infer<typeof serverSchema>;

function loadEnv(): ServerEnv {
  // Las variables vacías ("") se tratan como ausentes para que apliquen los
  // defaults: así una variable declarada en blanco en el panel de despliegue
  // (p. ej. Vercel) no rompe los campos con enum.
  const raw = Object.fromEntries(
    Object.entries(process.env).filter(([, v]) => v !== undefined && v !== ""),
  );
  const parsed = serverSchema.safeParse(raw);
  if (!parsed.success) {
    // No imprimimos valores, solo las claves problemáticas.
    const issues = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Variables de entorno inválidas: ${issues}`);
  }
  const env = parsed.data;

  // Invariantes de seguridad: en producción exigimos controles mínimos.
  if (env.APP_MODE === "production") {
    if (env.DEMO_LOGIN_ENABLED) {
      throw new Error(
        "DEMO_LOGIN_ENABLED debe ser false en APP_MODE=production.",
      );
    }
    if (!env.DATABASE_URL) {
      throw new Error("DATABASE_URL es obligatorio en APP_MODE=production.");
    }
    if (!env.AUTH_SECRET) {
      throw new Error("AUTH_SECRET es obligatorio en APP_MODE=production.");
    }
  }

  return env;
}

let cached: ServerEnv | null = null;
export function getEnv(): ServerEnv {
  if (!cached) cached = loadEnv();
  return cached;
}

export const isDemo = () => getEnv().APP_MODE === "demo";
export const hasDatabase = () => Boolean(getEnv().DATABASE_URL);
