import { config } from "dotenv";
config({ path: ".env.local" });
config({ path: ".env" });

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";
import * as schema from "./schema";
import { WORKFLOW_TEMPLATES } from "@/modules/workflows/templates";

/**
 * Seed IDEMPOTENTE y EXCLUSIVO de demo. Inserta datos inequívocamente ficticios:
 * la organización-despacho propia y las plantillas de trámites (como borradores).
 * No crea usuarios reales ni datos de clientes. Reejecutar no duplica filas.
 */
async function main() {
  const url = process.env.DATABASE_URL_MIGRATIONS ?? process.env.DATABASE_URL;
  if (!url) {
    console.error("No hay DATABASE_URL. El modo demo funciona sin seed.");
    process.exit(1);
  }
  const db = drizzle(neon(url), { schema });

  // 1) Despacho propio (seed, no hardcode de ID en la app).
  const existing = await db
    .select()
    .from(schema.organizations)
    .where(eq(schema.organizations.isPlatformOwner, true));

  let orgId: string;
  if (existing.length > 0) {
    orgId = existing[0].id;
    console.log("Organización propia ya existe:", orgId);
  } else {
    const [org] = await db
      .insert(schema.organizations)
      .values({
        name: "Despacho propio (DEMO)",
        isPlatformOwner: true,
        city: "Hermosillo",
        state: "Sonora",
      })
      .returning();
    orgId = org.id;
    console.log("Organización propia creada:", orgId);
  }

  // 2) Plantillas de trámites como borradores (idempotente por code).
  for (const t of WORKFLOW_TEMPLATES) {
    const found = await db
      .select()
      .from(schema.workflowTemplates)
      .where(eq(schema.workflowTemplates.code, t.code));
    if (found.length > 0) continue;

    const [tpl] = await db
      .insert(schema.workflowTemplates)
      .values({
        code: t.code,
        name: t.name,
        category: t.category,
        jurisdiction: t.jurisdiction,
      })
      .returning();

    await db.insert(schema.workflowVersions).values({
      templateId: tpl.id,
      version: t.version,
      definition: {
        criteria: t.criteria,
        steps: t.steps,
        documentRequirements: t.documentRequirements,
      },
      status: "draft",
      effectiveDate: null,
    });
    console.log("Plantilla sembrada (borrador):", t.code);
  }

  console.log("Seed de demo completado.");
}

main().catch((err) => {
  console.error("Error en seed:", err);
  process.exit(1);
});
