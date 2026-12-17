"use client";

import { useActionState } from "react";
import type { Route } from "next";
import Link from "next/link";
import {
  createConsultation,
  type ConsultationFormState,
} from "@/app/(public)/consulta/actions";
import { Button } from "@/components/ui/button";

const initial: ConsultationFormState = { status: "idle" };

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1 text-sm text-red-700" role="alert">
      {message}
    </p>
  );
}

export function ConsultationForm({ linkedIntake }: { linkedIntake: boolean }) {
  const [state, action, pending] = useActionState(createConsultation, initial);

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="rounded-xl border border-salvia-700/30 bg-salvia-700/10 p-6"
      >
        <h2 className="text-xl text-azul">Solicitud recibida</h2>
        <p className="mt-2 text-tinta-600">
          Tu solicitud quedó <strong>pendiente de confirmación por el
          despacho</strong>. No es un contrato ni genera ningún cobro. Te
          contactaremos para acordar día y modalidad.
        </p>
        <p className="mt-2 text-sm text-tinta-600">
          Folio de referencia: <code className="text-azul">{state.requestId}</code>
        </p>
        <p className="mt-2 text-xs text-tinta-600">
          (Modo demo: no se envió ningún correo real.)
        </p>
        <Link
          href={"/" as Route}
          className="mt-4 inline-block text-sm font-medium text-azul underline underline-offset-4"
        >
          Volver al inicio
        </Link>
      </div>
    );
  }

  const errors = state.status === "error" ? state.errors : {};

  return (
    <form action={action} className="space-y-5" noValidate>
      {linkedIntake && (
        <p className="rounded-lg bg-azul/10 px-4 py-3 text-sm text-azul">
          Adjuntaremos el resumen de tu evaluación a esta solicitud.
        </p>
      )}

      <div>
        <label htmlFor="nombre" className="block font-medium text-azul">
          Nombre <span className="text-red-700">*</span>
        </label>
        <input
          id="nombre"
          name="nombre"
          type="text"
          autoComplete="name"
          required
          className="mt-1 w-full rounded-lg border border-arena bg-white px-4 py-3 text-tinta focus:border-azul"
        />
        <FieldError message={errors.nombre} />
      </div>

      <div>
        <label htmlFor="email" className="block font-medium text-azul">
          Correo electrónico <span className="text-red-700">*</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="mt-1 w-full rounded-lg border border-arena bg-white px-4 py-3 text-tinta focus:border-azul"
        />
        <FieldError message={errors.email} />
      </div>

      <div>
        <label htmlFor="telefono" className="block font-medium text-azul">
          Teléfono <span className="text-tinta-600">(opcional)</span>
        </label>
        <input
          id="telefono"
          name="telefono"
          type="tel"
          autoComplete="tel"
          className="mt-1 w-full rounded-lg border border-arena bg-white px-4 py-3 text-tinta focus:border-azul"
        />
        <FieldError message={errors.telefono} />
      </div>

      <fieldset>
        <legend className="font-medium text-azul">Modalidad preferida</legend>
        <div className="mt-2 flex flex-wrap gap-4">
          {[
            { v: "indistinto", l: "Indistinto" },
            { v: "presencial", l: "Presencial" },
            { v: "virtual", l: "Virtual" },
          ].map((o, i) => (
            <label key={o.v} className="flex items-center gap-2 text-tinta-600">
              <input
                type="radio"
                name="modalidad"
                value={o.v}
                defaultChecked={i === 0}
                className="size-4"
              />
              {o.l}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="mensaje" className="block font-medium text-azul">
          ¿Algo que quieras contarnos? <span className="text-tinta-600">(opcional)</span>
        </label>
        <textarea
          id="mensaje"
          name="mensaje"
          rows={4}
          className="mt-1 w-full rounded-lg border border-arena bg-white px-4 py-3 text-tinta focus:border-azul"
        />
        <FieldError message={errors.mensaje} />
      </div>

      <div>
        <label className="flex items-start gap-3 text-sm text-tinta-600">
          <input
            type="checkbox"
            name="aceptaPrivacidad"
            className="mt-1 size-4"
          />
          <span>
            He leído y acepto el{" "}
            <Link
              href={"/privacidad" as Route}
              className="text-azul underline underline-offset-4"
            >
              aviso de privacidad
            </Link>{" "}
            (borrador). Entiendo que esta solicitud no implica contratación.
          </span>
        </label>
        <FieldError message={errors.aceptaPrivacidad} />
      </div>

      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Enviando…" : "Solicitar una consulta"}
      </Button>
    </form>
  );
}
