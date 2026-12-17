import { config } from "dotenv";
config({ path: ".env.local" });
config({ path: ".env" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { migrate } from "drizzle-orm/neon-http/migrator";

/**
 * Aplica migraciones versionadas (no destructivas) contra la base configurada.
 * Usa DATABASE_URL_MIGRATIONS si existe (rol con privilegios de DDL).
 *
 * NO ejecutar contra bases externas sin autorización explícita. Preferir una
 * rama/base de DESARROLLO aislada en Neon.
 */
async function main() {
  const url = process.env.DATABASE_URL_MIGRATIONS ?? process.env.DATABASE_URL;
  if (!url) {
    console.error(
      "No hay DATABASE_URL(_MIGRATIONS). El modo demo no necesita migraciones.",
    );
    process.exit(1);
  }
  const db = drizzle(neon(url));
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Migraciones aplicadas correctamente.");
}

main().catch((err) => {
  console.error("Error al migrar:", err);
  process.exit(1);
});
