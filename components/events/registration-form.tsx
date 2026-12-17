"use client";

import { useState } from "react";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { useSubmit, FormError } from "@/components/ui/use-submit";
import { registerToEvent } from "@/app/eventos/actions";

/**
 * El título y el estado «completo» viven acá: la página se vuelve a generar al
 * anotarse, y quien ocupa el último lugar tiene que ver su confirmación.
 */
export function RegistrationForm({ eventId, isRaffle, left, contactHref }: { eventId: string; isRaffle: boolean; left: number | null; contactHref: string }) {
  const [form, setForm] = useState({ name: "", phone: "", email: "", companions: 0, note: "", website: "" });
  const [done, setDone] = useState<null | { already: boolean }>(null);
  const submit = useSubmit();
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

  if (done) {
    return (
      <div role="status" className="py-4 text-center">
        <p className="mb-2 font-display text-3xl text-brand-dark">{done.already ? "Ya estabas en la lista" : "¡Listo, te anotamos!"}</p>
        <p className="text-sm">{isRaffle ? "Si salís sorteado te escribimos por WhatsApp." : "Te esperamos. Si algo cambia te avisamos por WhatsApp."}</p>
      </div>
    );
  }

  if (left === 0) {
    return (
      <>
        <h2 className="mb-2 text-xl">Cupo completo</h2>
        <p className="mb-4 text-sm">Escribinos y te avisamos si se libera un lugar.</p>
        <a href={contactHref} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "whatsapp", className: "w-full" })}>
          Consultar por WhatsApp
        </a>
      </>
    );
  }

  const stepper = "flex size-12 items-center justify-center rounded-control border border-line bg-white text-xl text-ink disabled:opacity-30";

  return (
    <>
      <h2 className="mb-1 text-2xl">{isRaffle ? "Participá" : "Anotate"}</h2>
      <p className="mb-4 text-sm">{left != null ? (left === 1 ? "Queda 1 lugar." : `Quedan ${left} lugares.`) : "Te lleva menos de un minuto."}</p>
    <form
      className="grid gap-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const result = await submit.run(() => registerToEvent({ eventId, ...form }));
        if (result) setDone({ already: result.already });
      }}
    >
      <Input label="Nombre y apellido" autoComplete="name" value={form.name} onChange={(e) => set("name", e.target.value)} required />
      <Input label="WhatsApp" type="tel" inputMode="tel" autoComplete="tel" placeholder="11 2345 6789" value={form.phone} onChange={(e) => set("phone", e.target.value)} required />
      <Input label="Email (opcional)" type="email" autoComplete="email" value={form.email} onChange={(e) => set("email", e.target.value)} />

      {!isRaffle && (
        <div>
          <p id="companions-label" className="mb-1.5 text-sm font-medium text-ink">¿Cuántos vienen con vos?</p>
          <div className="flex items-center gap-4" role="group" aria-labelledby="companions-label">
            <button type="button" className={stepper} disabled={form.companions === 0} onClick={() => set("companions", form.companions - 1)} aria-label="Uno menos">−</button>
            <span className="w-8 text-center font-display text-3xl text-brand-dark" aria-live="polite">{form.companions}</span>
            <button type="button" className={stepper} disabled={form.companions === 6} onClick={() => set("companions", form.companions + 1)} aria-label="Uno más">+</button>
          </div>
        </div>
      )}

      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          No completar
          <input tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set("website", e.target.value)} />
        </label>
      </div>

      <FormError message={submit.error} />
      <Button type="submit" disabled={submit.submitting} className="min-h-12 w-full">
        {submit.submitting ? "Anotando…" : isRaffle ? "Participar" : "Anotarme"}
      </Button>
      <p className="text-center text-xs">
        Usamos tus datos solo para este {isRaffle ? "sorteo" : "evento"}. <Link href="/privacidad" className="underline">Privacidad</Link>
      </p>
    </form>
    </>
  );
}
