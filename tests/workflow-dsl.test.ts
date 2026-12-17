import { describe, it, expect } from "vitest";
import { evaluateCondition, referencedKeys, type Condition } from "@/modules/workflows/dsl";
import { toFactMap, type Fact } from "@/modules/intake/facts";

function facts(...entries: Array<[Fact["key"], string, Fact["status"]?]>): ReturnType<typeof toFactMap> {
  return toFactMap(
    entries.map(([key, value, status]) => ({ key, value, status: status ?? "confirmed" })),
  );
}

describe("DSL trivalente — operadores base", () => {
  it("equals: true/false sobre hecho confirmado informativo", () => {
    const c: Condition = { op: "equals", key: "acta_defuncion", value: "no" };
    expect(evaluateCondition(c, facts(["acta_defuncion", "no"]))).toBe("true");
    expect(evaluateCondition(c, facts(["acta_defuncion", "si"]))).toBe("false");
  });

  it("equals: unknown cuando falta el hecho o es no_se / prefiero_no_responder", () => {
    const c: Condition = { op: "equals", key: "acta_defuncion", value: "no" };
    expect(evaluateCondition(c, facts())).toBe("unknown");
    expect(evaluateCondition(c, facts(["acta_defuncion", "no_se"]))).toBe("unknown");
    expect(
      evaluateCondition(c, facts(["acta_defuncion", "prefiero_no_responder"])),
    ).toBe("unknown");
  });

  it("equals: hechos SOLO propuestos (no confirmados) cuentan como unknown", () => {
    const c: Condition = { op: "equals", key: "acta_defuncion", value: "no" };
    expect(evaluateCondition(c, facts(["acta_defuncion", "no", "proposed"]))).toBe(
      "unknown",
    );
  });

  it("in: true si el valor está en la lista, false si es otro valor conocido", () => {
    const c: Condition = {
      op: "in",
      key: "seguridad_social",
      values: ["imss", "issste", "issteson"],
    };
    expect(evaluateCondition(c, facts(["seguridad_social", "imss"]))).toBe("true");
    expect(evaluateCondition(c, facts(["seguridad_social", "ninguna"]))).toBe("false");
    expect(evaluateCondition(c, facts())).toBe("unknown");
  });

  it("exists: true con valor afirmativo, false con 'no'/'ninguna', unknown si falta", () => {
    const c: Condition = { op: "exists", key: "seguro_vida" };
    expect(evaluateCondition(c, facts(["seguro_vida", "si"]))).toBe("true");
    expect(evaluateCondition(c, facts(["seguro_vida", "no"]))).toBe("false");
    expect(evaluateCondition(c, facts(["seguro_vida", "no_se"]))).toBe("unknown");
    expect(evaluateCondition(c, facts())).toBe("unknown");
  });

  it("unknown: true cuando no hay dato informativo, false cuando sí lo hay", () => {
    const c: Condition = { op: "unknown", key: "testamento" };
    expect(evaluateCondition(c, facts())).toBe("true");
    expect(evaluateCondition(c, facts(["testamento", "no_se"]))).toBe("true");
    expect(evaluateCondition(c, facts(["testamento", "si"]))).toBe("false");
  });
});

describe("DSL trivalente — composición all/any", () => {
  it("all: false si algún hijo es false; unknown si hay unknown sin false; true si todos true", () => {
    const c: Condition = {
      op: "all",
      conditions: [
        { op: "equals", key: "residencia_estado", value: "sonora" },
        { op: "equals", key: "acta_defuncion", value: "si" },
      ],
    };
    expect(
      evaluateCondition(c, facts(["residencia_estado", "sonora"], ["acta_defuncion", "si"])),
    ).toBe("true");
    expect(
      evaluateCondition(c, facts(["residencia_estado", "otro_estado"], ["acta_defuncion", "si"])),
    ).toBe("false");
    expect(evaluateCondition(c, facts(["residencia_estado", "sonora"]))).toBe("unknown");
  });

  it("any: true si algún hijo true; unknown si hay unknown sin true; false si todos false", () => {
    const c: Condition = {
      op: "any",
      conditions: [
        { op: "equals", key: "seguro_vida", value: "si" },
        { op: "unknown", key: "seguro_vida" },
      ],
    };
    expect(evaluateCondition(c, facts(["seguro_vida", "si"]))).toBe("true");
    expect(evaluateCondition(c, facts())).toBe("true"); // unknown operator → true
    expect(evaluateCondition(c, facts(["seguro_vida", "no"]))).toBe("false");
  });
});

describe("referencedKeys", () => {
  it("recolecta claves de condiciones anidadas", () => {
    const c: Condition = {
      op: "all",
      conditions: [
        { op: "equals", key: "testamento", value: "si" },
        { op: "any", conditions: [{ op: "exists", key: "inmuebles" }] },
      ],
    };
    expect(referencedKeys(c).sort()).toEqual(["inmuebles", "testamento"]);
  });
});
