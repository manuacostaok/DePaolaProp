import type { OperationType, PropertyType } from "@prisma/client";
import { PROPERTY_TYPE_LABELS } from "@/lib/property-options";
import { formatPrice } from "@/lib/format";
import { slugify } from "@/lib/slug";

export interface ShareableProperty {
  title: string;
  description: string;
  operationType: OperationType;
  propertyType: PropertyType;
  price: number | null;
  currency: "ARS" | "USD" | null;
  address: string | null;
  zone: string;
  coveredArea: number | null;
  totalArea: number | null;
  rooms: number | null;
  bedrooms: number | null;
  bathrooms: number | null;
  hasGarage: boolean;
  features: string[];
}

const ICONS: Record<PropertyType, string> = {
  CASA: "🏡",
  DEPARTAMENTO: "🏢",
  PH: "🏘️",
  TERRENO: "🌳",
  LOCAL: "🏪",
  OFICINA: "💼",
  GALPON: "🏭",
};

export function highlights(p: ShareableProperty) {
  return [
    p.coveredArea ? `${p.coveredArea} m² cubiertos` : null,
    p.totalArea ? `${p.totalArea} m² totales` : null,
    p.rooms ? `${p.rooms} ${p.rooms === 1 ? "ambiente" : "ambientes"}` : null,
    p.bedrooms ? `${p.bedrooms} ${p.bedrooms === 1 ? "dormitorio" : "dormitorios"}` : null,
    p.bathrooms ? `${p.bathrooms} ${p.bathrooms === 1 ? "baño" : "baños"}` : null,
    p.hasGarage ? "Cochera" : null,
    ...p.features.filter((f) => !(p.hasGarage && /cochera|garage/i.test(f))),
  ].filter((v): v is string => Boolean(v));
}

/** Texto de publicación con el formato que De Paola ya usa en Instagram. */
export function instagramCaption(p: ShareableProperty) {
  const icon = ICONS[p.propertyType];
  const type = PROPERTY_TYPE_LABELS[p.propertyType];
  const operation = p.operationType === "VENTA" ? "en venta" : "en alquiler";
  const price = p.price ? `${formatPrice(p.price, p.currency)}${p.operationType === "ALQUILER" ? " / mes" : ""}` : "Consultar valor";
  const tag = (text: string) => `#${slugify(text).replaceAll("-", "")}`;

  return [
    `${icon} ${type.toUpperCase()} ${operation.toUpperCase()} · ${p.zone.toUpperCase()} ${icon}`,
    p.address ? `📍 ${p.address}` : `📍 ${p.zone}`,
    highlights(p).map((h) => `✔️ ${h}`).join("\n"),
    `💰 ${price}`,
    "Escribinos por DM o por WhatsApp y coordinamos una visita 📲",
    "De Paola Propiedades",
    [tag(`${type} ${operation}`), tag(p.zone), "#zonanorte", "#depaolapropiedades"].join(" "),
  ]
    .filter(Boolean)
    .join("\n\n");
}
