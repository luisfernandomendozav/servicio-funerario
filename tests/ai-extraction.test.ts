import { describe, it, expect } from "vitest";
import { assistantResponseSchema, extractedFactSchema } from "@/modules/ai/types";
import { factSchema } from "@/modules/intake/facts";
import { MockAIProvider } from "@/modules/ai/mock";

describe("Contrato de extracción de IA (Zod)", () => {
  it("rechaza claves de hechos desconocidas", () => {
    const r = extractedFactSchema.safeParse({
      key: "numero_de_tarjeta",
      value: "1234",
      status: "proposed",
    });
    expect(r.success).toBe(false);
  });

  it("rechaza campos adicionales no permitidos (strict)", () => {
    const r = extractedFactSchema.safeParse({
      key: "afore",
      value: "si",
      status: "proposed",
      confidence: 0.99, // el modelo NO decide verdad por confianza
    });
    expect(r.success).toBe(false);
  });

  it("solo acepta status 'proposed' para hechos de IA", () => {
    const r = extractedFactSchema.safeParse({ key: "afore", value: "si", status: "confirmed" });
    expect(r.success).toBe(false);
  });

  it("rechaza nextQuestionKey fuera del árbol permitido", () => {
    const r = assistantResponseSchema.safeParse({
      facts: [],
      nextQuestionKey: "pregunta_inventada",
      reviewFlags: [],
      reply: "hola",
      needsHumanReview: false,
    });
    expect(r.success).toBe(false);
  });

  it("rechaza reviewFlags no permitidos", () => {
    const r = assistantResponseSchema.safeParse({
      facts: [],
      nextQuestionKey: null,
      reviewFlags: ["darle_todo_el_dinero"],
      reply: "ok",
      needsHumanReview: false,
    });
    expect(r.success).toBe(false);
  });
});

describe("factSchema — dominio de valores", () => {
  it("rechaza un valor fuera del dominio de la clave", () => {
    expect(factSchema.safeParse({ key: "afore", value: "quizas", status: "confirmed" }).success).toBe(
      false,
    );
  });
  it("acepta un valor válido del dominio", () => {
    expect(factSchema.safeParse({ key: "afore", value: "no_se", status: "confirmed" }).success).toBe(
      true,
    );
  });
});

describe("MockAIProvider — entrevista determinista", () => {
  const provider = new MockAIProvider();

  it("propone un hecho válido y avanza a la siguiente pregunta", async () => {
    const res = await provider.respond(
      { messages: [], answeredKeys: [] },
      "conyuge",
    );
    expect(res.facts).toHaveLength(1);
    expect(res.facts[0].key).toBe("relacion");
    expect(res.facts[0].value).toBe("conyuge");
    expect(res.facts[0].status).toBe("proposed");
    expect(res.nextQuestionKey).toBe("residencia_estado");
  });

  it("marca revisión humana cuando hay hijos menores", async () => {
    const answered = [
      "relacion",
      "residencia_estado",
      "fallecimiento_estado",
      "fallecimiento_cuando",
      "acta_defuncion",
      "testamento",
      "estado_civil",
    ];
    const res = await provider.respond({ messages: [], answeredKeys: answered }, "si");
    expect(res.facts[0].key).toBe("hijos_menores");
    expect(res.reviewFlags).toContain("menores");
    expect(res.needsHumanReview).toBe(true);
  });

  it("interpreta 'no lo sé' como no_se sin inventar datos", async () => {
    const res = await provider.respond(
      { messages: [], answeredKeys: ["relacion", "residencia_estado", "fallecimiento_estado", "fallecimiento_cuando"] },
      "la verdad no lo sé",
    );
    expect(res.facts[0].key).toBe("acta_defuncion");
    expect(res.facts[0].value).toBe("no_se");
  });

  it("produce respuesta estructurada válida contra el esquema", async () => {
    const res = await provider.respond({ messages: [], answeredKeys: [] }, "hijo");
    expect(assistantResponseSchema.safeParse(res).success).toBe(true);
  });
});
