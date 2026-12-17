"use client";

import { useState } from "react";

type ActionResult = { ok: true } | { ok: false; error: string };

const NETWORK_ERROR = "No pudimos enviarlo. Revisá tu conexión y probá de nuevo, o escribinos por WhatsApp.";

/**
 * Estado de envío de un formulario: nunca queda colgado en "Enviando…" y
 * siempre dice qué pasó si falla.
 */
export function useSubmit() {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function run<T extends ActionResult>(action: () => Promise<T>): Promise<Extract<T, { ok: true }> | null> {
    setSubmitting(true);
    setError("");
    try {
      const result = await action();
      if (!result.ok) {
        setError(result.error);
        return null;
      }
      return result as Extract<T, { ok: true }>;
    } catch {
      setError(NETWORK_ERROR);
      return null;
    } finally {
      setSubmitting(false);
    }
  }

  return { submitting, error, run };
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-4 rounded-control border border-alert/50 bg-alert/10 px-3.5 py-2.5 text-sm text-ink">
      {message}
    </p>
  );
}
