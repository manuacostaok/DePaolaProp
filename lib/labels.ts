import type { LeadStatus, LeadType } from "@prisma/client";

export const LEAD_TYPE_LABELS: Record<LeadType, string> = {
  COMPRAR: "Comprar",
  ALQUILAR: "Alquilar",
  VENDER: "Vender",
  TASAR: "Tasar",
  INVERTIR: "Invertir",
};

export const LEAD_STATUS_LABELS: Record<LeadStatus, string> = {
  NUEVO: "Sin contactar",
  CONTACTADO: "Contactado",
  EN_PROCESO: "En proceso",
  CERRADO: "Cerrado",
};

export const LEAD_SOURCE_LABELS: Record<string, string> = {
  web: "Web",
  whatsapp: "WhatsApp",
  instagram: "Instagram",
  telefono: "Teléfono",
  oficina: "En la oficina",
};

/** Nombres legibles para lo que guardan los formularios de la web. */
export const LEAD_FIELD_LABELS: Record<string, string> = {
  propertyType: "Tipo",
  budgetMin: "Presupuesto desde (USD)",
  budgetMax: "Presupuesto hasta (USD)",
  rooms: "Ambientes",
  needsToSell: "Necesita vender antes",
  guarantee: "Garantía",
  availability: "Disponibilidad",
  investmentType: "Tipo de inversión",
  coveredArea: "Superficie cubierta (m²)",
  totalArea: "Superficie total (m²)",
  condition: "Estado",
  hasGarage: "Cochera",
};
