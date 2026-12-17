import type { Route } from "next";
import Link from "next/link";
import { brand } from "@/config/brand";
import { SERVICES, HOW_IT_WORKS, FAQ } from "@/config/content";
import { LinkButton } from "@/components/ui/link-button";
import { Card, CardTitle, CardBody } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
        <div className="max-w-3xl">
          <Badge tone="info">Acompañamiento en {brand.contact.city}, {brand.contact.state}</Badge>
          <h1 className="mt-5 text-4xl leading-tight sm:text-5xl">
            {brand.tagline}
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-tinta-600">
            {brand.shortDescription} Te ayudamos a entender y organizar los
            asuntos legales, financieros y patrimoniales después de perder a un
            familiar, con calma y claridad.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <LinkButton href="/evaluacion" size="lg">
              Comenzar mi evaluación
            </LinkButton>
            <LinkButton href="/consulta" variant="secondary" size="lg">
              Hablar con un abogado
            </LinkButton>
          </div>
          <p className="mt-4 text-sm text-tinta-600">
            La evaluación es preliminar, sin costo y no implica contratación.
          </p>
        </div>
      </section>

      {/* Cómo funciona */}
      <section className="bg-white/60 py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl">Cómo funciona</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((step) => (
              <Card key={step.title}>
                <CardTitle>{step.title}</CardTitle>
                <CardBody>{step.text}</CardBody>
              </Card>
            ))}
          </div>
          <div className="mt-8">
            <LinkButton href="/como-funciona" variant="ghost">
              Ver el proceso con detalle →
            </LinkButton>
          </div>
        </div>
      </section>

      {/* Servicios */}
      <section className="py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl">En qué podemos acompañarte</h2>
          <p className="mt-3 max-w-2xl text-tinta-600">
            Cada caso es distinto. No todos los trámites aplican a todas las
            personas; la evaluación ayuda a identificar cuáles considerar.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <Link
                key={s.slug}
                href={`/servicios/${s.slug}` as Route}
                className="group rounded-xl border border-arena bg-white/80 p-6 shadow-sm transition-colors hover:border-azul/30"
              >
                <h3 className="text-xl font-semibold text-azul group-hover:text-azul-700">
                  {s.title}
                </h3>
                <p className="mt-2 text-tinta-600">{s.summary}</p>
                <span className="mt-4 inline-block text-sm font-medium text-azul">
                  Conocer más →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Transparencia */}
      <section className="bg-arena-300 py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl">Transparencia desde el inicio</h2>
          <ul className="mt-6 space-y-4 text-tinta-600">
            <li className="flex gap-3">
              <span aria-hidden className="mt-1 text-salvia-700">◆</span>
              <span>
                Varios trámites ante instituciones públicas son{" "}
                <strong className="text-azul">gratuitos</strong>. Te lo indicamos
                y lo distinguimos de los servicios profesionales con honorarios.
              </span>
            </li>
            <li className="flex gap-3">
              <span aria-hidden className="mt-1 text-salvia-700">◆</span>
              <span>
                No prometemos resultados, recuperación de dinero ni derechos
                confirmados. Orientamos; el abogado valora cada caso.
              </span>
            </li>
            <li className="flex gap-3">
              <span aria-hidden className="mt-1 text-salvia-700">◆</span>
              <span>
                Pedimos solo la información mínima necesaria y la tratamos con
                cuidado. Tú decides cada paso.
              </span>
            </li>
          </ul>
        </div>
      </section>

      {/* FAQ teaser */}
      <section className="py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <h2 className="text-2xl sm:text-3xl">Preguntas frecuentes</h2>
          <dl className="mt-6 divide-y divide-arena">
            {FAQ.slice(0, 3).map((item) => (
              <div key={item.question} className="py-4">
                <dt className="font-semibold text-azul">{item.question}</dt>
                <dd className="mt-1 text-tinta-600">{item.answer}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6">
            <LinkButton href="/preguntas-frecuentes" variant="ghost">
              Ver todas las preguntas →
            </LinkButton>
          </div>
        </div>
      </section>

      {/* CTA final */}
      <section className="pb-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="rounded-xl bg-azul px-6 py-10 text-center text-white sm:px-10">
            <h2 className="text-2xl text-white sm:text-3xl">
              No tienes que resolverlo todo hoy, ni por tu cuenta.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-white/85">
              Empieza cuando te sientas lista o listo. Puedes pausar y retomar
              cuando quieras.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <LinkButton href="/evaluacion" variant="secondary" size="lg">
                Comenzar mi evaluación
              </LinkButton>
              <LinkButton
                href="/consulta"
                size="lg"
                className="bg-salvia-700 hover:bg-salvia-700/90"
              >
                Hablar con un abogado
              </LinkButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
