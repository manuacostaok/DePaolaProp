"use client";

import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { cn } from "@/lib/cn";

export interface PropertyCardAgent {
  name: string;
  slug: string;
  photoUrl: string | null;
  isPlaceholderPhoto: boolean;
}

export interface PropertyCardProps {
  href: string;
  title: string;
  neighborhoodName: string;
  price: number | null;
  currency: "ARS" | "USD" | null;
  operationType: "VENTA" | "ALQUILER";
  imageUrl: string;
  imageAlt: string;
  rooms?: number | null;
  bathrooms?: number | null;
  coveredArea?: number | null;
  isSample?: boolean;
  isFavorite?: boolean;
  onToggleFavorite?: () => void;
  // Opcional: se omite en contextos donde ya es redundante (ej. la propia
  // página de perfil del agente, donde todas sus propiedades son de la
  // misma persona).
  agent?: PropertyCardAgent;
}

export function PropertyCard({
  href,
  title,
  neighborhoodName,
  price,
  currency,
  operationType,
  imageUrl,
  imageAlt,
  rooms,
  bathrooms,
  coveredArea,
  isSample = false,
  isFavorite = false,
  onToggleFavorite,
  agent,
}: PropertyCardProps) {
  const specs = [
    rooms != null ? `${rooms} amb.` : null,
    bathrooms != null ? `${bathrooms} ${bathrooms === 1 ? "baño" : "baños"}` : null,
    coveredArea != null ? `${coveredArea} m²` : null,
  ].filter(Boolean);

  return (
    <div className="group">
      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-bg-alt">
        <Link href={href} className="absolute inset-0 block">
          <Image
            src={imageUrl}
            alt={imageAlt}
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className={cn(
              // Curva de marca en vez de ease-out genérico — DESIGN.md "Riesgo #3 aceptado",
              // valor acordado en el prototipo de /design-html (430ms, escala 1.08).
              "object-cover transition-transform duration-[430ms] ease-brand group-hover:scale-[1.08]",
              isSample && "opacity-[0.55]",
            )}
          />
        </Link>
        {/* Etiqueta de operación como leyenda de galería (scrim translúcido,
            sin peso de pastilla de e-commerce) — DESIGN.md riesgo de card
            editorial, evolución del Badge sólido original. */}
        <span className="pointer-events-none absolute left-3 top-3 rounded-[3px] bg-bg/90 px-2.5 py-1 text-[10.5px] font-medium uppercase tracking-[0.12em] text-brand-dark backdrop-blur-[2px]">
          {operationType === "VENTA" ? "Venta" : "Alquiler"}
        </span>
        {isSample && (
          <span className="pointer-events-none absolute bottom-3 left-3 rounded-[3px] bg-ink/[0.82] px-2 py-1 text-[11px] font-medium uppercase tracking-wider text-white">
            Ejemplo
          </span>
        )}
        {onToggleFavorite && (
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? "Quitar de favoritos" : "Guardar en favoritos"}
            className="absolute right-3 top-3 flex size-11 items-center justify-center rounded-full bg-bg/90 text-lg backdrop-blur-[2px]"
          >
            {isFavorite ? "♥" : "♡"}
          </button>
        )}
      </div>
      <div className="pt-4">
        <span className="mb-1 block text-[11px] font-medium uppercase tracking-[0.1em] text-ink-soft">
          {neighborhoodName}
        </span>
        <Link href={href} className="mb-1.5 block font-display text-[18px] leading-snug text-ink hover:text-brand-dark">
          {title}
        </Link>
        <p className="mb-1.5 font-display text-[23px] text-brand-dark">{formatPrice(price, currency)}</p>
        {specs.length > 0 && <p className="text-[13px] text-ink-soft">{specs.join(" · ")}</p>}
        {agent && (
          <Link href={`/equipo/${agent.slug}`} className="mt-3 flex items-center gap-2">
            {!agent.isPlaceholderPhoto && agent.photoUrl ? (
              <span className="relative size-6 shrink-0 overflow-hidden rounded-full">
                <Image src={agent.photoUrl} alt={agent.name} fill sizes="24px" className="object-cover" />
              </span>
            ) : (
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-tint text-[10px] font-semibold text-brand-dark">
                {agent.name
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")}
              </span>
            )}
            <span className="text-[12px] text-ink-soft">{agent.name}</span>
          </Link>
        )}
      </div>
    </div>
  );
}
