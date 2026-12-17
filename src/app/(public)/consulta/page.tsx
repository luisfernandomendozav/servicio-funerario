import type { Metadata } from "next";
import { ConsultationForm } from "@/components/consulta/consultation-form";
import { getSession } from "@/modules/intake/service";

export const metadata: Metadata = { title: "Solicitar una consulta" };

export default async function ConsultaPage() {
  const session = await getSession();
  const linkedIntake = Boolean(session && session.facts.length > 0);

  return (
    <div className="mx-auto max-w-2xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl sm:text-4xl">Hablar con un abogado</h1>
      <p className="mt-4 text-lg text-tinta-600">
        Déjanos tus datos de contacto y un abogado del despacho revisará tu caso.
        Esta solicitud <strong>no implica contratación</strong> ni ningún cobro;
        queda pendiente de confirmación por el despacho.
      </p>

      <div className="mt-10">
        <ConsultationForm linkedIntake={linkedIntake} />
      </div>
    </div>
  );
}
