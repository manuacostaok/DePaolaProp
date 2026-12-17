"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { OperationType, PropertyType, PropertyCondition, PropertyStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { slugify } from "@/lib/slug";

export interface PropertyFormInput {
  title: string;
  slug: string;
  description: string;
  operationType: OperationType;
  propertyType: PropertyType;
  condition: PropertyCondition | "";
  status: PropertyStatus;
  price: string;
  currency: "ARS" | "USD" | "";
  coveredArea: string;
  totalArea: string;
  rooms: string;
  bedrooms: string;
  bathrooms: string;
  hasGarage: boolean;
  isFeatured: boolean;
  isSample: boolean;
  needsReview: boolean;
  neighborhoodId: string;
  address: string;
  agentId: string;
  officeId: string;
  imageUrls: string;
  featureLabels: string;
}

// Un agente solo puede modificar sus propiedades; el administrador, todas.
async function requireProperty(propertyId: string) {
  const session = await requireSession();
  const property = await prisma.property.findFirst({
    where: { id: propertyId, ...(session.role === "AGENTE" ? { agentId: session.agentId } : {}) },
    select: { id: true, slug: true, isFeatured: true },
  });
  if (!property) throw new Error("No autorizado.");
  return property;
}

async function uniqueSlug(input: PropertyFormInput, exceptId?: string) {
  const base = slugify(input.slug || input.title) || "propiedad";
  let slug = base;
  for (let n = 2; await prisma.property.findFirst({ where: { slug, NOT: exceptId ? { id: exceptId } : undefined }, select: { id: true } }); n++) {
    slug = `${base}-${n}`;
  }
  return slug;
}

function missing(input: PropertyFormInput) {
  if (!input.title.trim()) return "Falta el título.";
  if (!input.neighborhoodId) return "Elegí la zona.";
  if (!input.agentId) return "Elegí quién la atiende.";
  return null;
}

function refreshPublic(slug: string) {
  revalidatePath("/admin/properties");
  revalidatePath(`/propiedades/${slug}`);
  for (const path of ["/", "/propiedades", "/propiedades/destacadas", "/zonas", "/mercado"]) revalidatePath(path);
}

export async function setPropertyStatus(propertyId: string, status: PropertyStatus) {
  const property = await requireProperty(propertyId);
  await prisma.property.update({ where: { id: propertyId }, data: { status } });
  refreshPublic(property.slug);
}

export async function toggleFeatured(propertyId: string) {
  const property = await requireProperty(propertyId);
  await prisma.property.update({ where: { id: propertyId }, data: { isFeatured: !property.isFeatured } });
  refreshPublic(property.slug);
}

function parseNumber(value: string) {
  return value.trim() === "" ? undefined : Number(value);
}

function buildImages(imageUrls: string) {
  return imageUrls
    .split("\n")
    .map((url) => url.trim())
    .filter(Boolean)
    .map((url, index) => ({ url, order: index, isCover: index === 0 }));
}

function buildFeatures(featureLabels: string) {
  return featureLabels
    .split(",")
    .map((label) => label.trim())
    .filter(Boolean)
    .map((label) => ({ key: label.toLowerCase().replace(/\s+/g, "-"), label }));
}

export async function createProperty(input: PropertyFormInput) {
  await requireSession();
  const error = missing(input);
  if (error) return { error };
  const slug = await uniqueSlug(input);
  const property = await prisma.property.create({
    data: {
      title: input.title,
      slug,
      description: input.description,
      operationType: input.operationType,
      propertyType: input.propertyType,
      condition: input.condition || undefined,
      status: input.status,
      price: parseNumber(input.price),
      currency: input.currency || undefined,
      coveredArea: parseNumber(input.coveredArea),
      totalArea: parseNumber(input.totalArea),
      rooms: parseNumber(input.rooms),
      bedrooms: parseNumber(input.bedrooms),
      bathrooms: parseNumber(input.bathrooms),
      hasGarage: input.hasGarage,
      isFeatured: input.isFeatured,
      isSample: input.isSample,
      needsReview: input.needsReview,
      publishedAt: new Date(),
      agent: { connect: { id: input.agentId } },
      office: input.officeId ? { connect: { id: input.officeId } } : undefined,
      location: {
        create: {
          address: input.address || null,
          neighborhoodId: input.neighborhoodId,
        },
      },
      images: { create: buildImages(input.imageUrls) },
      features: { create: buildFeatures(input.featureLabels) },
    },
  });

  refreshPublic(slug);
  redirect(`/admin/properties/${property.id}?creada=1`);
}

export async function updateProperty(propertyId: string, input: PropertyFormInput) {
  const current = await requireProperty(propertyId);
  const error = missing(input);
  if (error) return { error };
  const slug = await uniqueSlug(input, propertyId);
  await prisma.property.update({
    where: { id: propertyId },
    data: {
      title: input.title,
      slug,
      description: input.description,
      operationType: input.operationType,
      propertyType: input.propertyType,
      condition: input.condition || null,
      status: input.status,
      price: parseNumber(input.price) ?? null,
      currency: input.currency || null,
      coveredArea: parseNumber(input.coveredArea) ?? null,
      totalArea: parseNumber(input.totalArea) ?? null,
      rooms: parseNumber(input.rooms) ?? null,
      bedrooms: parseNumber(input.bedrooms) ?? null,
      bathrooms: parseNumber(input.bathrooms) ?? null,
      hasGarage: input.hasGarage,
      isFeatured: input.isFeatured,
      isSample: input.isSample,
      needsReview: input.needsReview,
      agent: { connect: { id: input.agentId } },
      office: input.officeId ? { connect: { id: input.officeId } } : { disconnect: true },
      location: {
        update: {
          address: input.address || null,
          neighborhoodId: input.neighborhoodId,
        },
      },
      images: {
        deleteMany: {},
        create: buildImages(input.imageUrls),
      },
      features: {
        deleteMany: {},
        create: buildFeatures(input.featureLabels),
      },
    },
  });

  revalidatePath(`/admin/properties/${propertyId}`);
  refreshPublic(slug);
  if (current.slug !== slug) revalidatePath(`/propiedades/${current.slug}`);
  return {};
}

export async function deleteProperty(propertyId: string) {
  const property = await requireProperty(propertyId);
  await prisma.property.delete({ where: { id: propertyId } });
  refreshPublic(property.slug);
  redirect("/admin/properties");
}
