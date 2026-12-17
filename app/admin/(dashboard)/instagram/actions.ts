"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

// Se guarda la dirección limpia (sin ?igsh=…) para no cargar dos veces la misma.
const POST_URL = /^https:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(p|reel|tv)\/([\w-]+)/i;

export async function addPost(rawUrl: string, imageUrl: string) {
  await requireSession("ADMINISTRADOR");
  const match = POST_URL.exec(rawUrl.trim());
  if (!match) return { ok: false as const, error: "Pegá el enlace de una publicación o reel de Instagram." };
  if (!imageUrl.startsWith("/media/")) return { ok: false as const, error: "Falta la foto de portada." };
  const url = `https://www.instagram.com/${match[1].toLowerCase()}/${match[2]}/`;
  if (await prisma.instagramPost.findUnique({ where: { url } })) {
    return { ok: false as const, error: "Esa publicación ya está cargada." };
  }
  await prisma.instagramPost.create({ data: { url, imageUrl } });
  revalidatePath("/");
  revalidatePath("/admin/instagram");
  return { ok: true as const };
}

export async function removePost(id: string) {
  await requireSession("ADMINISTRADOR");
  await prisma.instagramPost.deleteMany({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin/instagram");
}
