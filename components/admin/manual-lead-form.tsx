"use client";

import { useState, useTransition } from "react";
import { LeadType } from "@prisma/client";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { LEAD_SOURCE_LABELS, LEAD_TYPE_LABELS } from "@/lib/labels";
import { PROPERTY_TYPE_OPTIONS, ROOMS_OPTIONS } from "@/lib/property-options";
import { createManualLead, type ManualLeadInput } from "@/app/admin/(dashboard)/leads/actions";

export function ManualLeadForm({ neighborhoodOptions }: { neighborhoodOptions: { value: string; label: string }[] }) {
  const [form, setForm] = useState<ManualLeadInput>({ type: "COMPRAR", source: "whatsapp", contactName: "", contactPhone: "", contactEmail: "", neighborhoodId: "", message: "", propertyType: "", budgetMax: "", rooms: "" });
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof ManualLeadInput>(key: K, value: ManualLeadInput[K]) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <form
      className="grid gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(() => createManualLead(form));
      }}
    >
      <Input label="Nombre" value={form.contactName} onChange={(e) => set("contactName", e.target.value)} required autoFocus />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input label="WhatsApp o teléfono" type="tel" inputMode="tel" value={form.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} />
        <Input label="Email (opcional)" type="email" value={form.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <Select label="Quiere" value={form.type} onChange={(e) => set("type", e.target.value as LeadType)} options={Object.entries(LEAD_TYPE_LABELS).map(([value, label]) => ({ value, label }))} />
        <Select
          label="Llegó por"
          value={form.source}
          onChange={(e) => set("source", e.target.value)}
          options={Object.entries(LEAD_SOURCE_LABELS).filter(([v]) => v !== "web").map(([value, label]) => ({ value, label }))}
        />
        <Select label="Zona" value={form.neighborhoodId} onChange={(e) => set("neighborhoodId", e.target.value)} options={[{ value: "", label: "Sin definir" }, ...neighborhoodOptions]} />
      </div>
      {(form.type === "COMPRAR" || form.type === "ALQUILAR" || form.type === "INVERTIR") && (
        <fieldset className="grid gap-5 sm:grid-cols-3">
          <legend className="mb-3 text-sm text-ink-soft">Qué busca (opcional). Con esto el panel te avisa cuando entra una propiedad que le sirve.</legend>
          <Select label="Tipo de propiedad" value={form.propertyType} onChange={(e) => set("propertyType", e.target.value)} options={[{ value: "", label: "Cualquiera" }, ...PROPERTY_TYPE_OPTIONS]} />
          <Input label="Hasta (USD)" type="number" inputMode="numeric" min={0} value={form.budgetMax} onChange={(e) => set("budgetMax", e.target.value)} />
          <Select label="Ambientes" value={form.rooms} onChange={(e) => set("rooms", e.target.value)} options={[{ value: "", label: "Cualquiera" }, ...ROOMS_OPTIONS]} />
        </fieldset>
      )}
      <Textarea label="Qué dijo" rows={3} value={form.message} onChange={(e) => set("message", e.target.value)} />
      <Button type="submit" disabled={pending || !form.contactName.trim()} className="min-h-11 w-full sm:w-fit">
        {pending ? "Guardando…" : "Guardar consulta"}
      </Button>
    </form>
  );
}
