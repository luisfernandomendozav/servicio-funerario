import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { brand } from "@/config/brand";

export const metadata: Metadata = { title: "Aviso de privacidad (borrador)" };

export default function PrivacidadPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <Badge tone="warning">Borrador · Pendiente de validación jurídica</Badge>
      <h1 className="mt-4 text-3xl sm:text-4xl">Aviso de privacidad</h1>
      <p className="mt-4 text-tinta-600">
        Este es un <strong>borrador de trabajo</strong> y no debe considerarse un
        aviso de privacidad vigente. El texto definitivo debe revisarse conforme
        a la Ley Federal de Protección de Datos Personales en Posesión de los
        Particulares y validarse con el despacho antes de cualquier operación
        pública con datos reales.
      </p>

      <div className="mt-8 space-y-6 text-tinta-600">
        <section>
          <h2 className="text-xl text-azul">Responsable</h2>
          <p className="mt-2">
            El responsable del tratamiento será el despacho jurídico proveedor,
            con presencia en {brand.contact.city}, {brand.contact.state}. Los
            datos de identificación y contacto se publicarán una vez verificados.
          </p>
        </section>
        <section>
          <h2 className="text-xl text-azul">Datos que recabamos</h2>
          <p className="mt-2">
            Durante la evaluación pedimos la información mínima necesaria para
            orientarte. No solicitamos identificaciones completas (INE, CURP,
            NSS), datos bancarios ni contraseñas en esta etapa. Distinguimos los
            datos del usuario de las suposiciones del sistema.
          </p>
        </section>
        <section>
          <h2 className="text-xl text-azul">Finalidades</h2>
          <p className="mt-2">
            Orientar sobre posibles trámites, permitir su revisión por un abogado
            y, con tu consentimiento, dar seguimiento a tu expediente. No
            compartimos tu información con otros despachos sin tu consentimiento
            específico.
          </p>
        </section>
        <section>
          <h2 className="text-xl text-azul">Tus derechos (ARCO)</h2>
          <p className="mt-2">
            Podrás ejercer tus derechos de acceso, rectificación, cancelación y
            oposición. El procedimiento y los medios de contacto se detallarán en
            la versión validada de este aviso.
          </p>
        </section>
        <section>
          <h2 className="text-xl text-azul">Datos de terceros y menores</h2>
          <p className="mt-2">
            Evita proporcionar datos de terceros sin su conocimiento. No
            solicitamos datos identificables de menores de edad.
          </p>
        </section>
      </div>
    </div>
  );
}
