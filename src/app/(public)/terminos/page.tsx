import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Términos (borrador)" };

export default function TerminosPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <Badge tone="warning">Borrador · Pendiente de validación jurídica</Badge>
      <h1 className="mt-4 text-3xl sm:text-4xl">Términos de uso</h1>
      <p className="mt-4 text-tinta-600">
        Este es un <strong>borrador de trabajo</strong>. No constituye un acuerdo
        vinculante ni los términos definitivos del servicio.
      </p>

      <div className="mt-8 space-y-6 text-tinta-600">
        <section>
          <h2 className="text-xl text-azul">Naturaleza del servicio</h2>
          <p className="mt-2">
            Legado Contigo es una plataforma de orientación. La evaluación inicial
            es preliminar e informativa: no determina derechos, no promete
            resultados y no sustituye la asesoría de un abogado.
          </p>
        </section>
        <section>
          <h2 className="text-xl text-azul">Sin contratación automática</h2>
          <p className="mt-2">
            Solicitar una consulta no crea una relación de representación ni un
            contrato. Cualquier servicio profesional se acuerda expresamente con
            el despacho tras su confirmación.
          </p>
        </section>
        <section>
          <h2 className="text-xl text-azul">Uso del asistente</h2>
          <p className="mt-2">
            El asistente automatizado puede cometer errores. La información que
            genera debe verificarse con un abogado. No lo uses para tomar
            decisiones legales o financieras definitivas.
          </p>
        </section>
        <section>
          <h2 className="text-xl text-azul">Responsabilidad</h2>
          <p className="mt-2">
            Los alcances, limitaciones de responsabilidad y condiciones
            definitivas se publicarán en la versión validada por el despacho.
          </p>
        </section>
      </div>
    </div>
  );
}
