"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type Option = { value: string; label: string };
type QuestionInfo = { prompt: string; options: Option[] };

type Message = { role: "user" | "assistant"; content: string };

export type ChatProps = {
  initialMessages: Message[];
  initialQuestionKey: string | null;
  questions: Record<string, QuestionInfo>;
  onReviewRequested: () => void;
};

export function Chat({
  initialMessages,
  initialQuestionKey,
  questions,
  onReviewRequested,
}: ChatProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [currentKey, setCurrentKey] = useState<string | null>(initialQuestionKey);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  const options = currentKey ? questions[currentKey]?.options ?? [] : [];

  function scrollToEnd() {
    requestAnimationFrame(() => {
      logRef.current?.scrollTo({ top: logRef.current.scrollHeight });
    });
  }

  async function send(text: string) {
    const content = text.trim();
    if (!content || busy) return;
    setError(null);
    setBusy(true);
    setInput("");
    setMessages((m) => [...m, { role: "user", content }]);
    // Placeholder de la respuesta en streaming.
    setMessages((m) => [...m, { role: "assistant", content: "" }]);
    scrollToEnd();

    try {
      const res = await fetch("/api/evaluacion/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content }),
      });

      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "No pudimos procesar tu mensaje.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistantText = "";

      // eslint-disable-next-line no-constant-condition
      while (true) {
        const { value, done: streamDone } = await reader.read();
        if (streamDone) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const evt = JSON.parse(line);
          if (evt.type === "delta") {
            assistantText += evt.value;
            setMessages((m) => {
              const copy = [...m];
              copy[copy.length - 1] = { role: "assistant", content: assistantText };
              return copy;
            });
            scrollToEnd();
          } else if (evt.type === "done") {
            setCurrentKey(evt.nextQuestionKey);
            if (evt.nextQuestionKey === null) setDone(true);
          } else if (evt.type === "error") {
            setError(evt.value);
          }
        }
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Ocurrió un error.");
      // Quitar el placeholder vacío si falló.
      setMessages((m) => {
        const copy = [...m];
        if (copy.at(-1)?.role === "assistant" && copy.at(-1)?.content === "") {
          copy.pop();
        }
        return copy;
      });
    } finally {
      setBusy(false);
      scrollToEnd();
    }
  }

  return (
    <div className="flex h-[32rem] flex-col rounded-xl border border-arena bg-white/80 shadow-sm">
      <div
        ref={logRef}
        className="flex-1 space-y-4 overflow-y-auto p-4"
        aria-live="polite"
        aria-label="Conversación con el asistente"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
          >
            <div
              className={
                m.role === "user"
                  ? "max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-azul px-4 py-2.5 text-white"
                  : "max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-arena-300 px-4 py-2.5 text-tinta"
              }
            >
              {m.content || (busy ? "…" : "")}
            </div>
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" className="px-4 pb-1 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Opciones rápidas de la pregunta actual + centinelas universales. */}
      {!done && options.length > 0 && (
        <div className="flex flex-wrap gap-2 border-t border-arena px-4 py-3">
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              disabled={busy}
              onClick={() => send(o.value)}
              className="rounded-full border border-azul/25 bg-white px-3 py-1.5 text-sm text-azul hover:bg-arena-300 disabled:opacity-50"
            >
              {o.label}
            </button>
          ))}
        </div>
      )}

      {done ? (
        <div className="border-t border-arena p-4">
          <p className="mb-3 text-sm text-tinta-600">
            Terminamos las preguntas básicas. Revisa y confirma tus respuestas
            para ver tu resumen.
          </p>
          <Button type="button" onClick={onReviewRequested}>
            Revisar y ver mi resumen
          </Button>
        </div>
      ) : (
        <form
          className="flex gap-2 border-t border-arena p-3"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          <label htmlFor="chat-input" className="sr-only">
            Escribe tu respuesta
          </label>
          <input
            id="chat-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={busy}
            placeholder="Escribe tu respuesta…"
            className="flex-1 rounded-lg border border-arena bg-white px-4 py-2.5 text-tinta focus:border-azul"
            maxLength={2000}
          />
          <Button type="submit" disabled={busy || !input.trim()}>
            Enviar
          </Button>
        </form>
      )}

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-arena px-4 py-2 text-xs text-tinta-600">
        <span>Asistente automatizado · puede equivocarse</span>
        <button
          type="button"
          onClick={onReviewRequested}
          className="font-medium text-azul underline underline-offset-2"
        >
          Ver mi resumen
        </button>
      </div>
    </div>
  );
}
