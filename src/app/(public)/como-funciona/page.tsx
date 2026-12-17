import type { Metadata } from "next";
import { HOW_IT_WORKS } from "@/config/content";
import { LinkButton } from "@/components/ui/link-button";

export const metadata: Metadata = { title: "Cómo funciona" };

export default function ComoFuncionaPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl sm:text-4xl">Cómo funciona</h1>
      <p className="mt-4 text-lg text-tinta-600">
        Un proceso pensado para acompañarte sin presión. Puedes pausar y retomar
        cuando quieras, y pedir ayuda humana en cualquier momento.
      </p>

      <ol className="mt-10 space-y-6">
        {HOW_IT_WORKS.map((step, i) => (
          <li
            key={step.title}
            className="relative rounded-xl border border-arena bg-white/80 p-6 pl-16 shadow-sm"
          >
            <span
              aria-hidden
              className="absolute left-5 top-6 grid size-8 place-items-center rounded-full bg-azul font-serif text-white"
            >
              {i + 1}
            </span>
            <h2 className="text-xl font-semibold text-azul">{step.title}</h2>
            <p className="mt-2 text-tinta-600">{step.text}</p>
          </li>
        ))}
      </ol>

      <section className="mt-10 rounded-xl border border-arena bg-arena-300 p-6 text-tinta-600">
        <h2 className="text-xl text-azul">Dos formas de empezar, el mismo cuidado</h2>
        <p className="mt-2">
          Puedes conversar con nuestro asistente o responder un formulario
          tradicional. Ambas recogen la misma información y puedes alternar entre
          ellas sin repetir lo que ya respondiste.
        </p>
        <p className="mt-2">
          El asistente es una herramienta automatizada: puede equivocarse y no
          sustituye a un abogado. Siempre puedes cambiar al formulario o pedir
          una consulta humana.
        </p>
      </section>

      <div className="mt-10">
        <LinkButton href="/evaluacion" size="lg">
          Comenzar mi evaluación
        </LinkButton>
      </div>
    </div>
  );
}
