"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

export type ContentKind = "zona" | "emprendimiento" | "sucursal";
export type ContentValues = Record<string, string | boolean>;

const text = (v: ContentValues, key: string) => String(v[key] ?? "").trim();
const optional = (v: ContentValues, key: string) => text(v, key) || null;
const lines = (value: string) => value.split("\n").map((l) => l.trim()).filter(Boolean);

export async function saveContent(kind: ContentKind, id: string, values: ContentValues) {
  await requireSession("ADMINISTRADOR");

  if (kind === "zona") {
    if (!text(values, "description")) return { error: "La descripción no puede quedar vacía." };
    const zone = await prisma.neighborhood.update({
      where: { id },
      data: {
        description: text(values, "description"),
        lifestyleContent: optional(values, "lifestyleContent"),
        transportContent: optional(values, "transportContent"),
        schoolsContent: optional(values, "schoolsContent"),
        needsReview: !values.approved,
      },
      select: { slug: true },
    });
    revalidatePath(`/zonas/${zone.slug}`);
    revalidatePath("/zonas");
  } else if (kind === "emprendimiento") {
    if (!text(values, "name") || !text(values, "description")) return { error: "El nombre y la descripción son obligatorios." };
    const photos = lines(text(values, "photos"));
    const amenities = text(values, "amenities").split(",").map((a) => a.trim()).filter(Boolean);
    const development = await prisma.development.update({
      where: { id },
      data: {
        name: text(values, "name"),
        tagline: optional(values, "tagline"),
        description: text(values, "description"),
        financing: optional(values, "financing"),
        unitTypes: optional(values, "unitTypes"),
        totalUnits: Number(text(values, "totalUnits")) || null,
        address: optional(values, "address"),
        isSample: false,
        images: { deleteMany: {}, create: photos.map((url, order) => ({ url, order, isCover: order === 0 })) },
        amenities: {
          deleteMany: {},
          create: amenities.map((label) => ({ key: label.toLowerCase().replace(/\s+/g, "-"), label })),
        },
      },
      select: { slug: true },
    });
    revalidatePath(`/emprendimientos/${development.slug}`);
    revalidatePath("/emprendimientos");
  } else if (kind === "sucursal") {
    if (!text(values, "name") || !text(values, "address")) return { error: "El nombre y la dirección son obligatorios." };
    await prisma.office.update({
      where: { id },
      data: {
        name: text(values, "name"),
        address: text(values, "address"),
        phone: optional(values, "phone"),
        whatsapp: optional(values, "whatsapp"),
        email: optional(values, "email"),
        hours: optional(values, "hours"),
      },
    });
    revalidatePath("/", "layout");
  } else {
    return { error: "No se pudo guardar." };
  }

  revalidatePath("/admin/contenido");
  return {};
}
