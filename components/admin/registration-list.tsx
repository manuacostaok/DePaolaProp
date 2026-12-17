"use client";

import { useState, useTransition } from "react";
import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/phone";
import { drawWinner, removeRegistration, resetWinners, setAttended } from "@/app/admin/(dashboard)/eventos/actions";

export interface Registration {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  companions: number;
  note: string | null;
  attended: boolean;
  isWinner: boolean;
}

export function RegistrationList({
  eventId,
  eventTitle,
  isRaffle,
  canReset,
  registrations,
}: {
  eventId: string;
  eventTitle: string;
  isRaffle: boolean;
  canReset: boolean;
  registrations: Registration[];
}) {
  const [query, setQuery] = useState("");
  const [drawn, setDrawn] = useState("");
  const [removing, setRemoving] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const q = query.trim().toLowerCase();
  const visible = registrations.filter((r) => !q || r.name.toLowerCase().includes(q) || r.phone.includes(q));
  const winners = registrations.filter((r) => r.isWinner);

  return (
    <div>
      {isRaffle && (
        <div className="mb-4 rounded-card border border-line bg-brand-tint p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-brand-dark">
              {winners.length ? `Ganadores: ${winners.map((w) => w.name).join(", ")}` : "Cuando llegue el momento, sorteá entre todos los anotados."}
            </p>
            <div className="flex gap-2">
              <Button
                type="button"
                className="min-h-11"
                disabled={pending || registrations.length === winners.length}
                onClick={() =>
                  startTransition(async () => {
                    const result = await drawWinner(eventId);
                    setDrawn(result.name ?? result.error ?? "");
                  })
                }
              >
                {pending ? "Sorteando…" : winners.length ? "Sortear otro" : "Sortear ganador"}
              </Button>
              {canReset && winners.length > 0 && (
                <Button type="button" variant="ghost" disabled={pending} onClick={() => startTransition(async () => { await resetWinners(eventId); setDrawn(""); })}>
                  Reiniciar
                </Button>
              )}
            </div>
          </div>
          {drawn && <p role="status" className="mt-3 font-display text-2xl text-brand-dark">🎉 {drawn}</p>}
        </div>
      )}

      {registrations.length > 5 && (
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Buscar anotado"
          placeholder="Buscar por nombre o teléfono"
          className="mb-3 min-h-11 w-full rounded-control border border-line bg-white px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand-tint"
        />
      )}

      {visible.length === 0 ? (
        <p className="py-6 text-center text-sm">{registrations.length ? "Nadie con ese nombre." : "Todavía no hay anotados. Compartí el enlace del evento."}</p>
      ) : (
        <ul className="divide-y divide-line">
          {visible.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 py-3">
              {!isRaffle && (
                <button
                  type="button"
                  aria-pressed={r.attended}
                  aria-label={`Marcar que llegó ${r.name}`}
                  onClick={() => startTransition(() => setAttended(r.id, !r.attended))}
                  className={cn(
                    "flex size-11 shrink-0 items-center justify-center rounded-full border-2 text-lg",
                    r.attended ? "border-success bg-success text-white" : "border-line text-transparent hover:border-success",
                  )}
                >
                  ✓
                </button>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium text-ink">
                  {r.name}
                  {r.companions > 0 && <span className="font-normal text-ink-soft"> + {r.companions}</span>}
                  {r.isWinner && <span className="ml-2 rounded-full bg-alert/15 px-2 py-0.5 text-xs text-[#7a5418]">Ganó</span>}
                </p>
                <p className="text-[13px]">
                  {r.phone}
                  {r.note ? ` · ${r.note}` : ""}
                </p>
              </div>
              <a
                href={whatsappLink(r.phone, `Hola ${r.name.split(" ")[0]}, te escribo de De Paola Propiedades por "${eventTitle}".`)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-10 items-center rounded-pill bg-whatsapp px-3.5 text-[13px] font-semibold text-white"
              >
                WhatsApp
              </a>
              {removing === r.id ? (
                <span className="flex items-center gap-2 text-sm">
                  <button type="button" className="min-h-10 font-medium text-alert underline" onClick={() => startTransition(() => removeRegistration(r.id))}>Sí, quitar</button>
                  <button type="button" className="min-h-10 text-ink-soft" onClick={() => setRemoving(null)}>No</button>
                </span>
              ) : (
                <button type="button" aria-label={`Quitar a ${r.name}`} className="size-10 text-ink-soft hover:text-alert" onClick={() => setRemoving(r.id)}>✕</button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
