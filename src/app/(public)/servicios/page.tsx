import type { Metadata } from "next";
import type { Route } from "next";
import Link from "next/link";
import { SERVICES } from "@/config/content";

export const metadata: Metadata = { title: "Servicios" };

export default function ServiciosPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl sm:text-4xl">Servicios</h1>
      <p className="mt-4 text-lg text-tinta-600">
        Información general sobre los asuntos en los que acompañamos. No todos
        aplican a todos los casos; la evaluación ayuda a identificar cuáles
        considerar. Esta información es orientativa y revisable por un abogado.
      </p>
      <div className="mt-10 space-y-4">
        {SERVICES.map((s) => (
          <Link
            key={s.slug}
            href={`/servicios/${s.slug}` as Route}
            className="block rounded-xl border border-arena bg-white/80 p-6 shadow-sm transition-colors hover:border-azul/30"
          >
            <h2 className="text-xl font-semibold text-azul">{s.title}</h2>
            <p className="mt-2 text-tinta-600">{s.summary}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
