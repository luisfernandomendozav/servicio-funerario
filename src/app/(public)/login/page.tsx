import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { LinkButton } from "@/components/ui/link-button";

export const metadata: Metadata = { title: "Acceso" };

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <h1 className="text-3xl">Acceso</h1>
      <p className="mt-4 text-tinta-600">
        El inicio de sesión y el portal de clientes se habilitan en la siguiente
        fase (autenticación con Auth.js, roles y aislamiento por organización).
      </p>

      <div className="mt-8 rounded-xl border border-arena bg-white/80 p-6 shadow-sm">
        <Badge tone="warning">Pendiente · Fase 2</Badge>
        <p className="mt-3 text-sm text-tinta-600">
          En modo demo no hay cuentas reales. Mientras tanto, puedes iniciar una
          evaluación anónima o solicitar una consulta.
        </p>
        <div className="mt-5 flex flex-col gap-3">
          <LinkButton href="/evaluacion">Comenzar mi evaluación</LinkButton>
          <LinkButton href="/consulta" variant="secondary">
            Hablar con un abogado
          </LinkButton>
        </div>
      </div>
    </div>
  );
}
