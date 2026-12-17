"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Chat } from "./chat";
import { IntakeForm, type FormQuestion } from "./intake-form";

type Option = { value: string; label: string };

export type EvaluacionTabsProps = {
  initialMessages: { role: "user" | "assistant"; content: string }[];
  initialQuestionKey: string | null;
  chatQuestions: Record<string, { prompt: string; options: Option[] }>;
  formQuestions: FormQuestion[];
  values: Record<string, string>;
};

export function EvaluacionTabs(props: EvaluacionTabsProps) {
  const [mode, setMode] = useState<"chat" | "form">("chat");
  const router = useRouter();

  const goToResumen = () => router.push("/evaluacion/resumen");

  return (
    <div>
      <div
        role="tablist"
        aria-label="Elige cómo responder"
        className="mb-6 inline-flex rounded-lg border border-arena bg-white p-1"
      >
        <button
          role="tab"
          aria-selected={mode === "chat"}
          onClick={() => setMode("chat")}
          className={
            mode === "chat"
              ? "rounded-md bg-azul px-4 py-2 text-sm font-medium text-white"
              : "rounded-md px-4 py-2 text-sm font-medium text-tinta-600"
          }
        >
          Conversar con el asistente
        </button>
        <button
          role="tab"
          aria-selected={mode === "form"}
          onClick={() => setMode("form")}
          className={
            mode === "form"
              ? "rounded-md bg-azul px-4 py-2 text-sm font-medium text-white"
              : "rounded-md px-4 py-2 text-sm font-medium text-tinta-600"
          }
        >
          Responder un formulario
        </button>
      </div>

      <p className="mb-4 text-sm text-tinta-600">
        Ambas opciones recogen lo mismo. Puedes cambiar entre ellas sin repetir
        lo que ya respondiste.
      </p>

      {mode === "chat" ? (
        <Chat
          initialMessages={props.initialMessages}
          initialQuestionKey={props.initialQuestionKey}
          questions={props.chatQuestions}
          onReviewRequested={goToResumen}
        />
      ) : (
        <IntakeForm questions={props.formQuestions} values={props.values} />
      )}
    </div>
  );
}
