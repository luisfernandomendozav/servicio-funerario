import Link from "next/link";
import type { Route } from "next";
import { brand } from "@/config/brand";

export function SiteFooter() {
  const { contact } = brand;
  return (
    <footer className="mt-16 border-t border-arena bg-arena-300">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <p className="font-serif text-lg font-semibold text-azul">
            {brand.name}
          </p>
          <p className="mt-2 max-w-xs text-sm text-tinta-600">
            {brand.shortDescription}
          </p>
          <p className="mt-3 text-sm text-tinta-600">
            Presencia en {contact.city}, {contact.state}.
          </p>
          {/* Datos de contacto: solo se muestran si existen (sin inventar). */}
          {(contact.phone || contact.email) && (
            <ul className="mt-2 space-y-1 text-sm text-tinta-600">
              {contact.phone && <li>Tel: {contact.phone}</li>}
              {contact.email && <li>Correo: {contact.email}</li>}
            </ul>
          )}
        </div>

        <nav aria-label="Enlaces" className="text-sm">
          <p className="font-semibold text-azul">Navegación</p>
          <ul className="mt-2 space-y-1.5 text-tinta-600">
            <li><Link href={"/como-funciona" as Route} className="hover:text-azul">Cómo funciona</Link></li>
            <li><Link href={"/servicios" as Route} className="hover:text-azul">Servicios</Link></li>
            <li><Link href={"/preguntas-frecuentes" as Route} className="hover:text-azul">Preguntas frecuentes</Link></li>
            <li><Link href={"/evaluacion" as Route} className="hover:text-azul">Comenzar evaluación</Link></li>
          </ul>
        </nav>

        <nav aria-label="Legal" className="text-sm">
          <p className="font-semibold text-azul">Legal</p>
          <ul className="mt-2 space-y-1.5 text-tinta-600">
            <li><Link href={"/privacidad" as Route} className="hover:text-azul">Aviso de privacidad</Link></li>
            <li><Link href={"/terminos" as Route} className="hover:text-azul">Términos</Link></li>
          </ul>
          <p className="mt-4 text-xs text-tinta-600">
            Los textos legales son borradores pendientes de validación. Esta
            plataforma orienta; no representa automáticamente a un cliente ni
            sustituye al abogado.
          </p>
        </nav>
      </div>
      <div className="border-t border-arena px-4 py-4 text-center text-xs text-tinta-600">
        © {brand.name} · Zona de negocio {brand.timezone} · Moneda{" "}
        {brand.currency}
      </div>
    </footer>
  );
}
