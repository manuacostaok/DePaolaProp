import "server-only";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { SITE_URL } from "@/lib/site-url";
import type { ShareableProperty } from "@/lib/share";

export async function loadShareable(id: string) {
  const session = await getSession();
  const property = await prisma.property.findFirst({
    where: { id, ...(session?.role === "AGENTE" ? { agentId: session.agentId } : {}) },
    include: {
      location: { include: { neighborhood: true } },
      images: { orderBy: { order: "asc" }, take: 3 },
      features: true,
    },
  });
  if (!property) notFound();

  const data: ShareableProperty = {
    title: property.title,
    description: property.description,
    operationType: property.operationType,
    propertyType: property.propertyType,
    price: property.price ? Number(property.price) : null,
    currency: property.currency,
    address: property.location.address,
    zone: property.location.neighborhood.name,
    coveredArea: property.coveredArea,
    totalArea: property.totalArea,
    rooms: property.rooms,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    hasGarage: property.hasGarage,
    features: property.features.map((f) => f.label),
  };

  return { property, data, url: `${SITE_URL}/propiedades/${property.slug}` };
}
