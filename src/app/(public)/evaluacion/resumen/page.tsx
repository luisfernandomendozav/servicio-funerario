import type { Metadata } from "next";
import { getSession, getReport } from "@/modules/intake/service";
import { QUESTIONS, getQuestionOptions } from "@/modules/intake/questions";
import { FACT_LABELS, labelValue, type FactKey } from "@/modules/intake/facts";
import { missingLabel } from "@/modules/workflows/engine";
import type { WorkflowEvaluation } from "@/modules/workflows/types";
import { IntakeForm, type FormQuestion } from "@/components/evaluacion/intake-form";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";

export const metadata: Metadata = { title: "Resumen de tu evaluación" };

const PRIORITY_LABEL: Record<string, string> = {
  pronta: "Atención pronta",
  normal: "Prioridad normal",
  opcional: "Opcional",
};

function EvalCard({ e }: { e: WorkflowEvaluation }) {
  return (
    <div className="rounded-xl border border-arena bg-white/80 p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-lg font-semibold text-azul">{e.name}</h3>
        <Badge tone="neutral">{PRIORITY_LABEL[e.priority]}</Badge>
      </div>
      {e.institution && (
        <p className="mt-1 text-sm text-tinta-600">Institución: {e.institution}</p>
      )}
      <ul className="mt-3 space-y-1 text-sm text-tinta-600">
        {e.reasons.map((r, i) => (
          <li key={i}>• {r}</li>
        ))}
      </ul>
      {e.missingFacts.length > 0 && (
        <p className="mt-3 text-sm text-tinta-600">
          Ayudaría confirmar:{" "}
          <span className="text-azul">
            {e.missingFacts.map((k) => missingLabel(k)).join(", ")}
          </span>
          .
        </p>
      )}
      <p className="mt-3 text-xs text-tinta-600">
        Fecha por confirmar con tu abogado · Contenido de demostración, pendiente
        de validación jurídica.
      </p>
    </div>
  );
}

export default async function ResumenPage() {
  const session = await getSession();

  if (!session || session.facts.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <h1 className="text-3xl">Aún no hay respuestas</h1>
        <p className="mt-4 text-tinta-600">
          Comienza tu evaluación para ver un resumen de posibles trámites.
        </p>
        <div className="mt-6">
          <LinkButton href="/evaluacion">Comenzar mi evaluación</LinkButton>
        </div>
      </div>
    );
  }

  const values: Record<string, string> = {};
  for (const f of session.facts) values[f.key] = f.value;

  const formQuestions: FormQuestion[] = QUESTIONS.map((q) => ({
    key: q.key,
    formLabel: q.formLabel,
    help: q.help,
    phase: q.phase,
    options: getQuestionOptions(q.key),
  }));

  const confirmedCount = session.facts.filter((f) => f.status === "confirmed").length;
  const report = getReport(session);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl sm:text-4xl">Resumen de tu evaluación</h1>
      <p className="mt-4 text-tinta-600">{report.disclaimer}</p>

      {/* Paso de confirmación / corrección */}
      <section className="mt-8">
        <h2 className="text-2xl">Revisa y confirma tus respuestas</h2>
        <p className="mt-2 text-tinta-600">
          Corrige lo que necesites. Nada se da por confirmado hasta que lo
          revises aquí. Al guardar, actualizamos los posibles trámites.
        </p>
        <div className="mt-5">
          <IntakeForm
            questions={formQuestions}
            values={values}
            submitLabel="Confirmar y actualizar"
          />
        </div>
      </section>

      {/* Resultados */}
      <section className="mt-12">
        <h2 className="text-2xl">Posibles trámites a considerar</h2>

        {confirmedCount === 0 ? (
          <p className="mt-4 rounded-lg bg-azul/10 px-4 py-3 text-sm text-azul">
            Confirma tus respuestas arriba para ver los posibles trámites.
          </p>
        ) : (
          <div className="mt-6 space-y-8">
            {report.manualReview.length > 0 && (
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Badge tone="review">Requiere revisión de un abogado</Badge>
                </div>
                <div className="space-y-4">
                  {report.manualReview.map((e) => (
                    <EvalCard key={e.templateCode} e={e} />
                  ))}
                </div>
              </div>
            )}

            {report.possible.length > 0 && (
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Badge tone="success">Podrían aplicar</Badge>
                </div>
                <div className="space-y-4">
                  {report.possible.map((e) => (
                    <EvalCard key={e.templateCode} e={e} />
                  ))}
                </div>
              </div>
            )}

            {report.needsInformation.length > 0 && (
              <div>
                <div className="mb-3 flex items-center gap-2">
                  <Badge tone="info">Necesitamos más información</Badge>
                </div>
                <div className="space-y-4">
                  {report.needsInformation.map((e) => (
                    <EvalCard key={e.templateCode} e={e} />
                  ))}
                </div>
              </div>
            )}

            {report.notIndicated.length > 0 && (
              <details className="rounded-xl border border-arena bg-white/60 p-5">
                <summary className="cursor-pointer font-medium text-azul">
                  No indicados con la información actual ({report.notIndicated.length})
                </summary>
                <p className="mt-2 text-sm text-tinta-600">
                  &quot;No indicado&quot; no significa que no tengas derechos.
                  Confírmalo con el abogado.
                </p>
                <ul className="mt-3 space-y-1 text-sm text-tinta-600">
                  {report.notIndicated.map((e) => (
                    <li key={e.templateCode}>• {e.name}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}
      </section>

      {/* Hechos confirmados (transparencia) */}
      {confirmedCount > 0 && (
        <section className="mt-12">
          <h2 className="text-2xl">Lo que registramos</h2>
          <dl className="mt-4 divide-y divide-arena rounded-xl border border-arena bg-white/60">
            {session.facts
              .filter((f) => f.status === "confirmed")
              .map((f) => (
                <div key={f.key} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                  <dt className="text-tinta-600">{FACT_LABELS[f.key as FactKey]}</dt>
                  <dd className="font-medium text-azul">{labelValue(f.value)}</dd>
                </div>
              ))}
          </dl>
        </section>
      )}

      {/* CTA */}
      <section className="mt-12 rounded-xl bg-azul px-6 py-8 text-center text-white">
        <h2 className="text-2xl text-white">¿Quieres que un abogado lo revise?</h2>
        <p className="mx-auto mt-2 max-w-xl text-white/85">
          Solicita una consulta. No implica contratación; adjuntaremos este
          resumen para agilizar la revisión.
        </p>
        <div className="mt-5">
          <LinkButton href="/consulta" variant="secondary" size="lg">
            Solicitar una consulta
          </LinkButton>
        </div>
      </section>
    </div>
  );
}
