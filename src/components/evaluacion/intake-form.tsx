"use client";

import { Button } from "@/components/ui/button";
import { saveIntakeForm } from "@/app/(public)/evaluacion/actions";

type Option = { value: string; label: string };
export type FormQuestion = {
  key: string;
  formLabel: string;
  help?: string;
  phase: string;
  options: Option[];
};

export function IntakeForm({
  questions,
  values,
  submitLabel = "Ver mi resumen",
}: {
  questions: FormQuestion[];
  values: Record<string, string>;
  submitLabel?: string;
}) {
  return (
    <form action={saveIntakeForm} className="space-y-6">
      <p className="rounded-lg bg-azul/10 px-4 py-3 text-sm text-azul">
        Responde solo lo que sepas. Puedes dejar &quot;No lo sé&quot; o
        &quot;Prefiero no responder&quot;. Nada aquí determina derechos; un
        abogado revisará tu caso.
      </p>

      <div className="grid gap-5 sm:grid-cols-2">
        {questions.map((q) => (
          <div key={q.key} className="space-y-1">
            <label htmlFor={`f-${q.key}`} className="block font-medium text-azul">
              {q.formLabel}
            </label>
            {q.help && <p className="text-xs text-tinta-600">{q.help}</p>}
            <select
              id={`f-${q.key}`}
              name={q.key}
              defaultValue={values[q.key] ?? ""}
              className="w-full rounded-lg border border-arena bg-white px-3 py-2.5 text-tinta focus:border-azul"
            >
              <option value="">Selecciona una opción</option>
              {q.options.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>

      <Button type="submit" size="lg">
        {submitLabel}
      </Button>
    </form>
  );
}
