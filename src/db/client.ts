import "server-only";
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";
import * as schema from "./schema";
import { getEnv } from "@/lib/env";

/**
 * Cliente de base de datos (Neon HTTP + Drizzle), SOLO servidor.
 *
 * En modo demo la app NO requiere base de datos. Este cliente es perezoso:
 * lanza un error claro solo si se usa sin DATABASE_URL configurada, en lugar
 * de romper el arranque en demo.
 */
let cached: ReturnType<typeof drizzle<typeof schema>> | null = null;

export function getDb() {
  if (cached) return cached;
  const env = getEnv();
  if (!env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL no configurada. El modo demo funciona sin base de datos; " +
        "configura Neon para habilitar la persistencia (fase 2).",
    );
  }
  const sql = neon(env.DATABASE_URL);
  cached = drizzle(sql, { schema });
  return cached;
}

export { schema };
