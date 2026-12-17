import { defineConfig } from "drizzle-kit";
import { config } from "dotenv";

config({ path: ".env.local" });
config({ path: ".env" });

// Usa la conexión de migraciones si existe (rol con más privilegios),
// de lo contrario la de aplicación. En demo puede no haber base de datos.
const url =
  process.env.DATABASE_URL_MIGRATIONS ??
  process.env.DATABASE_URL ??
  "postgres://demo:demo@localhost:5432/demo";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema/index.ts",
  out: "./drizzle",
  dbCredentials: { url },
  strict: true,
  verbose: true,
});
