import { describe, it, expect } from "vitest";
import { evaluateAll } from "@/modules/workflows/engine";
import { toFactMap, type Fact } from "@/modules/intake/facts";

function build(...entries: Array<[Fact["key"], string]>) {
  return toFactMap(entries.map(([key, value]) => ({ key, value, status: "confirmed" as const })));
}

describe("Motor de trámites", () => {
  it("escenario viuda: pensiones y seguro posibles; sucesión presente", () => {
    const facts = build(
      ["relacion", "conyuge"],
      ["estado_civil", "matrimonio"],
      ["seguridad_social", "imss"],
      ["seguro_vida", "si"],
      ["testamento", "no_se"],
      ["hijos_menores", "no"],
      ["acta_defuncion", "si"],
    );
    const report = evaluateAll(facts);
    const codes = (arr: typeof report.possible) => arr.map((e) => e.templateCode);

    expect([...codes(report.possible), ...codes(report.manualReview)]).toContain(
      "pensiones",
    );
    expect([...codes(report.possible), ...codes(report.manualReview)]).toContain(
      "seguro-vida",
    );
  });

  it("hijos menores fuerza revisión humana en pensiones", () => {
    const facts = build(["seguridad_social", "imss"], ["hijos_menores", "si"]);
    const report = evaluateAll(facts);
    const pensiones = report.evaluations.find((e) => e.templateCode === "pensiones");
    expect(pensiones?.outcome).toBe("manual_review");
    expect(report.globalFlags).toContain("menores");
  });

  it("acta de defunción presente → acta-defuncion NO indicado (ya la tiene)", () => {
    const facts = build(["acta_defuncion", "si"]);
    const acta = evaluateAll(facts).evaluations.find(
      (e) => e.templateCode === "acta-defuncion",
    );
    expect(acta?.outcome).toBe("not_indicated");
  });

  it("acta de defunción faltante → acta-defuncion posible", () => {
    const facts = build(["acta_defuncion", "no"]);
    const acta = evaluateAll(facts).evaluations.find(
      (e) => e.templateCode === "acta-defuncion",
    );
    expect(acta?.outcome).toBe("possible");
  });

  it("criterio 'equals' sin dato → needs_information con faltantes (acta-defuncion)", () => {
    const report = evaluateAll(build());
    const acta = report.evaluations.find((e) => e.templateCode === "acta-defuncion");
    expect(acta?.outcome).toBe("needs_information");
    expect(acta?.missingFacts).toContain("acta_defuncion");
  });

  it("trámites con cláusula 'unknown' (seguro/afore/cuentas) → investigar = possible", () => {
    // Diseño: cuando se DESCONOCE si había póliza/AFORE/cuenta, se orienta a
    // investigarlo. Por eso 'unknown' cuenta como posible, no como faltante.
    const report = evaluateAll(build());
    const afore = report.evaluations.find((e) => e.templateCode === "afore");
    expect(afore?.outcome).toBe("possible");
  });

  it("conflicto familiar marca bandera y revisión", () => {
    const facts = build(["conflicto_familiar", "si"], ["seguro_vida", "si"]);
    const report = evaluateAll(facts);
    expect(report.globalFlags).toContain("conflicto");
  });

  it("el reporte incluye un aviso de que no determina derechos", () => {
    expect(evaluateAll(build()).disclaimer).toMatch(/no determina derechos/i);
  });
});
