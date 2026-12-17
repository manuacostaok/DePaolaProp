"use client";

import { useState, useTransition } from "react";
import { OperationType, PropertyType, PropertyCondition, PropertyStatus } from "@prisma/client";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { PhotoField } from "@/components/admin/photo-field";
import { PROPERTY_TYPE_OPTIONS, CONDITION_OPTIONS, INDUSTRIAL_FEATURE_SUGGESTIONS } from "@/lib/property-options";
import { createProperty, updateProperty, deleteProperty, type PropertyFormInput } from "@/app/admin/(dashboard)/properties/actions";

export interface PropertyFormProps {
  propertyId?: string;
  initial: PropertyFormInput;
  neighborhoodOptions: { value: string; label: string }[];
  agentOptions: { value: string; label: string }[];
  officeOptions: { value: string; label: string }[];
}

const STATUS_OPTIONS = [
  { value: "ACTIVA", label: "Activa" },
  { value: "RESERVADA", label: "Reservada" },
  { value: "VENDIDA", label: "Vendida" },
  { value: "ALQUILADA", label: "Alquilada" },
  { value: "PAUSADA", label: "Pausada" },
];

export function PropertyForm({ propertyId, initial, neighborhoodOptions, agentOptions, officeOptions }: PropertyFormProps) {
  const [form, setForm] = useState<PropertyFormInput>(initial);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  function update<K extends keyof PropertyFormInput>(key: K, value: PropertyFormInput[K]) {
    setSaved(false);
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    startTransition(async () => {
      const result = propertyId ? await updateProperty(propertyId, form) : await createProperty(form);
      if (result?.error) setError(result.error);
      else if (propertyId) setSaved(true);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-5">
      <PhotoField
        label="Fotos"
        hint="La primera es la portada. Con las flechas cambiás el orden."
        multiple
        value={form.imageUrls}
        onChange={(value) => update("imageUrls", value)}
      />

      <Input label="Título" value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="Ej: Casa de 4 ambientes con pileta" required />

      <Textarea label="Descripción" value={form.description} onChange={(e) => update("description", e.target.value)} rows={4} />

      <div className="grid gap-5 sm:grid-cols-3">
        <Select
          label="Operación"
          value={form.operationType}
          onChange={(e) => update("operationType", e.target.value as OperationType)}
          options={[
            { value: "VENTA", label: "Venta" },
            { value: "ALQUILER", label: "Alquiler" },
          ]}
        />
        <Select
          label="Tipo"
          value={form.propertyType}
          onChange={(e) => update("propertyType", e.target.value as PropertyType)}
          options={PROPERTY_TYPE_OPTIONS}
        />
        <Select
          label="Estado de publicación"
          value={form.status}
          onChange={(e) => update("status", e.target.value as PropertyStatus)}
          options={STATUS_OPTIONS}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <Input label="Precio (vacío = consultar)" type="number" min={0} value={form.price} onChange={(e) => update("price", e.target.value)} />
        <Select
          label="Moneda"
          value={form.currency}
          placeholder="—"
          onChange={(e) => update("currency", e.target.value as "ARS" | "USD")}
          options={[
            { value: "USD", label: "USD" },
            { value: "ARS", label: "ARS" },
          ]}
        />
        <Select
          label="Estado de la propiedad"
          value={form.condition}
          placeholder="—"
          onChange={(e) => update("condition", e.target.value as PropertyCondition)}
          options={CONDITION_OPTIONS}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-5">
        <Input label="Sup. cubierta" type="number" min={0} value={form.coveredArea} onChange={(e) => update("coveredArea", e.target.value)} />
        <Input label="Sup. total" type="number" min={0} value={form.totalArea} onChange={(e) => update("totalArea", e.target.value)} />
        <Input label="Ambientes" type="number" min={0} value={form.rooms} onChange={(e) => update("rooms", e.target.value)} />
        <Input label="Dormitorios" type="number" min={0} value={form.bedrooms} onChange={(e) => update("bedrooms", e.target.value)} />
        <Input label="Baños" type="number" min={0} value={form.bathrooms} onChange={(e) => update("bathrooms", e.target.value)} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label="Zona"
          value={form.neighborhoodId}
          placeholder="Elegí una zona"
          onChange={(e) => update("neighborhoodId", e.target.value)}
          options={neighborhoodOptions}
        />
        <Input label="Dirección" value={form.address} onChange={(e) => update("address", e.target.value)} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Select
          label="Agente a cargo"
          value={form.agentId}
          placeholder="Elegí un agente"
          onChange={(e) => update("agentId", e.target.value)}
          options={agentOptions}
        />
        <Select
          label="Sucursal de origen"
          value={form.officeId}
          placeholder="—"
          onChange={(e) => update("officeId", e.target.value)}
          options={officeOptions}
        />
      </div>

      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={form.hasGarage} onChange={(e) => update("hasGarage", e.target.checked)} />
          Cochera
        </label>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={form.isFeatured} onChange={(e) => update("isFeatured", e.target.checked)} />
          Destacada
        </label>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={form.isSample} onChange={(e) => update("isSample", e.target.checked)} />
          Es de ejemplo
        </label>
        <label className="flex items-center gap-2 text-sm text-ink">
          <input type="checkbox" checked={form.needsReview} onChange={(e) => update("needsReview", e.target.checked)} />
          Pendiente de revisión
        </label>
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-medium text-ink">Características (separadas por coma)</label>
        <Input
          value={form.featureLabels}
          onChange={(e) => update("featureLabels", e.target.value)}
          placeholder={
            form.propertyType === "GALPON" ? INDUSTRIAL_FEATURE_SUGGESTIONS.slice(0, 3).join(", ") : "Pileta, Jardín, Garage"
          }
        />
      </div>

      {error && <p role="alert" className="rounded-control border border-alert/50 bg-alert/10 px-3.5 py-2.5 text-sm text-ink">{error}</p>}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
        <div className="flex items-center gap-3">
          <Button type="submit" disabled={isPending} className="min-h-11">
            {isPending ? "Guardando…" : propertyId ? "Guardar cambios" : "Publicar propiedad"}
          </Button>
          {saved && <span role="status" className="text-sm text-success">Guardado ✓</span>}
        </div>
        {propertyId &&
          (confirmingDelete ? (
            <span className="flex items-center gap-3 text-sm">
              <span className="text-ink">¿Eliminar para siempre?</span>
              <button type="button" onClick={() => startTransition(() => deleteProperty(propertyId))} className="min-h-10 font-medium text-alert underline">
                Sí, eliminar
              </button>
              <button type="button" onClick={() => setConfirmingDelete(false)} className="min-h-10 text-ink-soft">No</button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirmingDelete(true)} className="min-h-10 text-sm text-alert underline">
              Eliminar propiedad
            </button>
          ))}
      </div>
    </form>
  );
}
