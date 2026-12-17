import Link from "next/link";
import type { Route } from "next";
import { brand } from "@/config/brand";
import { LinkButton } from "@/components/ui/link-button";

const NAV: { href: Route; label: string }[] = [
  { href: "/como-funciona" as Route, label: "Cómo funciona" },
  { href: "/servicios" as Route, label: "Servicios" },
  { href: "/preguntas-frecuentes" as Route, label: "Preguntas frecuentes" },
  { href: "/login" as Route, label: "Acceso" },
];

export function SiteHeader() {
  return (
    <header className="border-b border-arena bg-marfil/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <span
            aria-hidden
            className="grid size-9 place-items-center rounded-lg bg-azul font-serif text-lg text-white"
          >
            L
          </span>
          <span className="font-serif text-xl font-semibold text-azul">
            {brand.name}
          </span>
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-6 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-tinta-600 hover:text-azul"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <LinkButton href="/evaluacion" size="sm" className="hidden sm:inline-flex">
            Comenzar mi evaluación
          </LinkButton>
          <LinkButton href="/consulta" variant="secondary" size="sm">
            Hablar con un abogado
          </LinkButton>
        </div>
      </div>

      {/* Navegación móvil simple y accesible. */}
      <nav
        aria-label="Secciones"
        className="flex gap-4 overflow-x-auto border-t border-arena px-4 py-2 text-sm md:hidden"
      >
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="whitespace-nowrap font-medium text-tinta-600 hover:text-azul"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
