"use client";

import { useState, useTransition } from "react";
import { EventKind } from "@prisma/client";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { PhotoField } from "@/components/admin/photo-field";
import { saveEvent, deleteEvent, type EventFormInput } from "@/app/admin/(dashboard)/eventos/actions";

function Toggle({ label, hint, checked, onChange }: { label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-card border border-line p-3.5">
      <input type="checkbox" className="mt-0.5 size-5 shrink-0" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        <span className="block text-xs text-ink-soft">{hint}</span>
      </span>
    </label>
  );
}

export function EventForm({ eventId, initial, canDelete }: { eventId: string | null; initial: EventFormInput; canDelete?: boolean }) {
  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof EventFormInput>(key: K, value: EventFormInput[K]) => {
    setSaved(false);
    setForm((f) => ({ ...f, [key]: value }));
  };

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        startTransition(async () => {
          const result = await saveEvent(eventId, form);
          if (result?.error) setError(result.error);
          else if (eventId) setSaved(true);
        });
      }}
    >
      <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
        <Input label="Título" value={form.title} onChange={(e) => set("title", e.target.value)} placeholder="Ej: Papá Noel en la oficina" required />
        <Select
          label="Tipo"
          value={form.kind}
          onChange={(e) => set("kind", e.target.value as EventKind)}
          options={[
            { value: "EVENTO", label: "Evento" },
            { value: "SORTEO", label: "Sorteo" },
          ]}
        />
      </div>
      <Input label="Frase corta" value={form.summary} onChange={(e) => set("summary", e.target.value)} placeholder="Lo que se lee en la lista y al compartir" maxLength={160} />
      <Textarea label="Detalle" rows={5} value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Qué va a pasar, quién puede ir, bases del sorteo…" />

      <div className="grid gap-5 sm:grid-cols-2">
        <Input label={form.kind === "SORTEO" ? "Fecha del sorteo" : "Empieza"} type="datetime-local" value={form.startsAt} onChange={(e) => set("startsAt", e.target.value)} required />
        <Input label="Termina (opcional)" type="datetime-local" value={form.endsAt} onChange={(e) => set("endsAt", e.target.value)} />
      </div>
      <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
        <Input label="Lugar" value={form.place} onChange={(e) => set("place", e.target.value)} placeholder="Ej: Av. Laprida 3731, Villa Martelli" />
        <Input label="Cupo (vacío = sin límite)" type="number" min={1} value={form.capacity} onChange={(e) => set("capacity", e.target.value)} />
      </div>

      <PhotoField label="Imagen" hint="El flyer o una foto. Si no cargás ninguna se ve una portada con la fecha." value={form.imageUrl} onChange={(v) => set("imageUrl", v)} />

      <Input label="Enlace a Instagram u otra página (opcional)" type="url" value={form.externalUrl} onChange={(e) => set("externalUrl", e.target.value)} placeholder="https://www.instagram.com/p/…" />

      <div className="grid gap-3 sm:grid-cols-2">
        <Toggle label="Publicado" hint="Si está apagado, nadie lo ve en la web." checked={form.published} onChange={(v) => set("published", v)} />
        <Toggle label="Anotarse desde la web" hint="Apagalo si se participa solo por Instagram." checked={form.registrationOpen} onChange={(v) => set("registrationOpen", v)} />
      </div>

      {error && <p role="alert" className="rounded-control border border-alert/50 bg-alert/10 px-3.5 py-2.5 text-sm text-ink">{error}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={pending} className="min-h-11">{pending ? "Guardando…" : eventId ? "Guardar cambios" : "Crear evento"}</Button>
          {saved && <span role="status" className="text-sm text-success">Guardado ✓</span>}
        </div>
        {eventId && canDelete &&
          (confirming ? (
            <span className="flex items-center gap-3 text-sm">
              <span className="text-ink">Se borran también los anotados.</span>
              <button type="button" className="min-h-10 font-medium text-alert underline" onClick={() => startTransition(() => deleteEvent(eventId))}>Sí, eliminar</button>
              <button type="button" className="min-h-10 text-ink-soft" onClick={() => setConfirming(false)}>No</button>
            </span>
          ) : (
            <button type="button" className="min-h-10 text-sm text-alert underline" onClick={() => setConfirming(true)}>Eliminar evento</button>
          ))}
      </div>
    </form>
  );
}
