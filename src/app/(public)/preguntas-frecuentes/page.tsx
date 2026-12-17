import type { Metadata } from "next";
import { FAQ } from "@/config/content";
import { LinkButton } from "@/components/ui/link-button";

export const metadata: Metadata = { title: "Preguntas frecuentes" };

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl sm:text-4xl">Preguntas frecuentes</h1>
      <p className="mt-4 text-lg text-tinta-600">
        Respuestas generales. Cada caso es distinto y debe valorarlo un abogado.
      </p>

      <div className="mt-10 space-y-3">
        {FAQ.map((item) => (
          <details
            key={item.question}
            className="group rounded-xl border border-arena bg-white/80 p-5 shadow-sm"
          >
            <summary className="cursor-pointer list-none font-semibold text-azul [&::-webkit-details-marker]:hidden">
              <span className="flex items-center justify-between gap-4">
                {item.question}
                <span
                  aria-hidden
                  className="text-tinta-600 transition-transform group-open:rotate-45"
                >
                  +
                </span>
              </span>
            </summary>
            <p className="mt-3 text-tinta-600">{item.answer}</p>
          </details>
        ))}
      </div>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <LinkButton href="/evaluacion">Comenzar mi evaluación</LinkButton>
        <LinkButton href="/consulta" variant="secondary">
          Hablar con un abogado
        </LinkButton>
      </div>
    </div>
  );
}
