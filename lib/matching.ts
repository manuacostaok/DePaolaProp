// Cruce entre una propiedad y lo que la gente dijo que busca. Sin base de datos
// acá: recibe los datos ya leídos, así se puede probar solo.

export interface MatchProperty {
  id: string;
  operationType: "VENTA" | "ALQUILER";
  propertyType: string;
  neighborhoodId: string;
  rooms: number | null;
  price: number | null;
  currency: "USD" | "ARS" | null;
}

export interface MatchLead {
  neighborhoodId: string | null;
  filtersJson: unknown;
  /** La propiedad por la que consultó, si la consulta salió de una ficha. */
  property: { id: string; operationType: "VENTA" | "ALQUILER"; propertyType: string; neighborhoodId: string } | null;
}

/** Quién puede estar interesado según la operación de la propiedad. */
export const SEEKER_TYPES = {
  VENTA: ["COMPRAR", "INVERTIR"],
  ALQUILER: ["ALQUILAR"],
} as const;

/** Margen sobre el presupuesto: mucha gente estira un poco si algo le gusta. */
const STRETCH = 1.1;
const FAR_BELOW = 0.7;

/**
 * Devuelve por qué coincide, o null si no coincide. Lo que la persona no dijo
 * no descarta, pero hace falta al menos una coincidencia concreta (zona, tipo
 * o presupuesto) para no sugerir a cualquiera.
 */
export function matchReasons(lead: MatchLead, property: MatchProperty): string[] | null {
  if (lead.property?.id === property.id) return null;
  const filters = (lead.filtersJson ?? {}) as Record<string, unknown>;
  const reasons: string[] = [];

  const zone = lead.neighborhoodId ?? lead.property?.neighborhoodId;
  if (zone) {
    if (zone !== property.neighborhoodId) return null;
    reasons.push("Misma zona");
  }

  const type = (filters.propertyType as string | undefined) || lead.property?.propertyType;
  if (type) {
    if (type !== property.propertyType) return null;
    reasons.push("Mismo tipo");
  }

  // Los formularios piden el presupuesto en dólares: un precio en pesos no se compara.
  const min = Number(filters.budgetMin) || 0;
  const max = Number(filters.budgetMax) || 0;
  if ((min || max) && property.price && property.currency === "USD") {
    if (max && property.price > max * STRETCH) return null;
    if (min && property.price < min * FAR_BELOW) return null;
    reasons.push(max && property.price > max ? "Apenas arriba de su presupuesto" : "Entra en su presupuesto");
  }

  if (reasons.length === 0) return null;

  const rooms = Number(filters.rooms) || 0;
  if (rooms && property.rooms != null) {
    if (property.rooms < rooms) return null;
    reasons.push(`Pide ${rooms}+ ambientes`);
  }

  return reasons;
}
