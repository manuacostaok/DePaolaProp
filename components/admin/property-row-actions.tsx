"use client";

import { useTransition } from "react";
import Link from "next/link";
import { PropertyStatus } from "@prisma/client";
import { cn } from "@/lib/cn";
import { buttonVariants } from "@/components/ui/button";
import { setPropertyStatus, toggleFeatured } from "@/app/admin/(dashboard)/properties/actions";

export const PROPERTY_STATUS_LABELS: Record<PropertyStatus, string> = {
  ACTIVA: "Activa",
  RESERVADA: "Reservada",
  VENDIDA: "Vendida",
  ALQUILADA: "Alquilada",
  PAUSADA: "Pausada",
};

export function PropertyRowActions({ id, status, isFeatured, title }: { id: string; status: PropertyStatus; isFeatured: boolean; title: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex flex-wrap items-center gap-2" aria-busy={pending}>
      <select
        aria-label={`Estado de ${title}`}
        value={status}
        disabled={pending}
        onChange={(e) => startTransition(() => setPropertyStatus(id, e.target.value as PropertyStatus))}
        className="min-h-10 rounded-control border border-line bg-white px-3 text-sm text-ink"
      >
        {Object.entries(PROPERTY_STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>
      <button
        type="button"
        aria-pressed={isFeatured}
        disabled={pending}
        onClick={() => startTransition(() => toggleFeatured(id))}
        className={cn(
          "min-h-10 rounded-pill border px-3.5 text-[13px] font-medium",
          isFeatured ? "border-alert bg-alert/15 text-[#7a5418]" : "border-line text-ink-soft hover:border-brand",
        )}
      >
        {isFeatured ? "★ Destacada" : "☆ Destacar"}
      </button>
      <Link href={`/admin/properties/${id}/compartir`} className={buttonVariants({ variant: "outline", size: "sm", className: "min-h-10" })}>
        Compartir
      </Link>
    </div>
  );
}
