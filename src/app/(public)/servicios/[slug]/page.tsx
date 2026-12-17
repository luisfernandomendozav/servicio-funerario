import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SERVICES, getService } from "@/config/content";
import { LinkButton } from "@/components/ui/link-button";

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/servicios/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  return { title: service?.title ?? "Servicio" };
}

export default async function ServicioPage({
  params,
}: PageProps<"/servicios/[slug]">) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <h1 className="text-3xl sm:text-4xl">{service.title}</h1>
      <p className="mt-4 text-lg text-tinta-600">{service.summary}</p>

      <div className="mt-8 space-y-4 text-tinta-600">
        {service.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <aside className="mt-8 rounded-xl border border-arena bg-arena-300 p-5 text-sm text-tinta-600">
        <p className="font-medium text-azul">Importante</p>
        <p className="mt-1">{service.note}</p>
      </aside>

      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <LinkButton href="/evaluacion">Comenzar mi evaluación</LinkButton>
        <LinkButton href="/consulta" variant="secondary">
          Hablar con un abogado
        </LinkButton>
      </div>
    </article>
  );
}
