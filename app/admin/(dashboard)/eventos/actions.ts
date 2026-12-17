"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { randomInt } from "node:crypto";
import { EventKind } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { fromLocalInput } from "@/lib/dates";
import { slugify } from "@/lib/slug";

export interface EventFormInput {
  title: string;
  kind: EventKind;
  summary: string;
  description: string;
  startsAt: string;
  endsAt: string;
  place: string;
  imageUrl: string;
  capacity: string;
  registrationOpen: boolean;
  published: boolean;
  externalUrl: string;
}

function refresh(slug?: string) {
  revalidatePath("/admin", "layout");
  revalidatePath("/eventos");
  revalidatePath("/");
  revalidatePath("/links");
  if (slug) revalidatePath(`/eventos/${slug}`);
}

export async function saveEvent(eventId: string | null, input: EventFormInput) {
  await requireSession();

  const title = input.title.trim();
  const startsAt = fromLocalInput(input.startsAt);
  const endsAt = fromLocalInput(input.endsAt);
  if (!title) return { error: "Poné un título." };
  if (!startsAt) return { error: "Elegí el día y la hora." };
  if (endsAt && endsAt < startsAt) return { error: "La hora de fin es anterior al inicio." };
  const external = input.externalUrl.trim();
  if (external && !/^https:\/\//.test(external)) return { error: "El enlace tiene que empezar con https://" };

  const data = {
    title,
    kind: input.kind === "SORTEO" ? EventKind.SORTEO : EventKind.EVENTO,
    summary: input.summary.trim() || title,
    description: input.description.trim(),
    startsAt,
    endsAt,
    place: input.place.trim() || null,
    imageUrl: input.imageUrl.trim() || null,
    capacity: Number(input.capacity) > 0 ? Math.round(Number(input.capacity)) : null,
    registrationOpen: input.registrationOpen,
    published: input.published,
    externalUrl: external || null,
  };

  if (eventId) {
    const event = await prisma.event.update({ where: { id: eventId }, data: { ...data, isSample: false }, select: { slug: true } });
    refresh(event.slug);
    return {};
  }

  const base = slugify(title) || "evento";
  let slug = base;
  for (let n = 2; await prisma.event.findUnique({ where: { slug }, select: { id: true } }); n++) slug = `${base}-${n}`;
  const event = await prisma.event.create({ data: { ...data, slug } });
  refresh(slug);
  redirect(`/admin/eventos/${event.id}?creado=1`);
}

export async function deleteEvent(eventId: string) {
  await requireSession("ADMINISTRADOR");
  const event = await prisma.event.delete({ where: { id: eventId }, select: { slug: true } });
  refresh(event.slug);
  redirect("/admin/eventos");
}

export async function setAttended(registrationId: string, attended: boolean) {
  await requireSession();
  const r = await prisma.eventRegistration.update({ where: { id: registrationId }, data: { attended }, select: { eventId: true } });
  revalidatePath(`/admin/eventos/${r.eventId}`);
}

export async function removeRegistration(registrationId: string) {
  await requireSession();
  const r = await prisma.eventRegistration.delete({ where: { id: registrationId }, select: { eventId: true } });
  revalidatePath(`/admin/eventos/${r.eventId}`);
}

/** Elige un ganador al azar entre los anotados que todavía no ganaron. */
export async function drawWinner(eventId: string) {
  await requireSession();
  const candidates = await prisma.eventRegistration.findMany({ where: { eventId, isWinner: false }, select: { id: true, name: true } });
  if (candidates.length === 0) return { error: "No queda nadie para sortear." };
  const winner = candidates[randomInt(candidates.length)];
  await prisma.eventRegistration.update({ where: { id: winner.id }, data: { isWinner: true } });
  revalidatePath(`/admin/eventos/${eventId}`);
  return { name: winner.name };
}

export async function resetWinners(eventId: string) {
  await requireSession("ADMINISTRADOR");
  await prisma.eventRegistration.updateMany({ where: { eventId }, data: { isWinner: false } });
  revalidatePath(`/admin/eventos/${eventId}`);
}
