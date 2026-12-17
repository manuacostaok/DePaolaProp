"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { isValidEmail, isValidPhone, toWhatsAppNumber } from "@/lib/phone";

export interface RegistrationInput {
  eventId: string;
  name: string;
  phone: string;
  email: string;
  companions: number;
  note: string;
  /** Campo trampa: las personas no lo ven; los robots lo completan. */
  website: string;
}

export type RegistrationResult = { ok: true; already: boolean } | { ok: false; error: string };

export async function registerToEvent(input: RegistrationInput): Promise<RegistrationResult> {
  if (input.website) return { ok: true, already: false };

  const name = input.name.trim().slice(0, 80);
  const email = input.email.trim().toLowerCase().slice(0, 120);
  const companions = Math.min(6, Math.max(0, Math.round(Number(input.companions) || 0)));

  if (name.length < 2) return { ok: false, error: "Escribí tu nombre." };
  if (!isValidPhone(input.phone)) return { ok: false, error: "Revisá el WhatsApp: parece incompleto." };
  if (email && !isValidEmail(email)) return { ok: false, error: "Revisá el email." };
  const phone = `+${toWhatsAppNumber(input.phone)}`;

  const event = await prisma.event.findFirst({
    where: { id: input.eventId, published: true },
    select: { id: true, slug: true, kind: true, startsAt: true, endsAt: true, capacity: true, registrationOpen: true },
  });
  if (!event || !event.registrationOpen || (event.endsAt ?? event.startsAt) < new Date()) {
    return { ok: false, error: "La inscripción ya está cerrada." };
  }

  const existing = await prisma.eventRegistration.findUnique({
    where: { eventId_phone: { eventId: event.id, phone } },
    select: { id: true },
  });
  // Ya anotado: no se duplica ni se pisan sus datos con los de otra persona.
  if (existing) return { ok: true, already: true };

  if (event.capacity) {
    const taken = await prisma.eventRegistration.aggregate({ where: { eventId: event.id }, _count: true, _sum: { companions: true } });
    const left = event.capacity - taken._count - (taken._sum.companions ?? 0);
    if (left < 1 + companions) {
      return { ok: false, error: left > 0 ? `Queda${left === 1 ? "" : "n"} solo ${left} ${left === 1 ? "lugar" : "lugares"}.` : "Se completó el cupo." };
    }
  }

  await prisma.eventRegistration.create({
    data: {
      eventId: event.id,
      name,
      phone,
      email: email || null,
      companions: event.kind === "SORTEO" ? 0 : companions,
      note: input.note.trim().slice(0, 300) || null,
    },
  });

  revalidatePath(`/eventos/${event.slug}`);
  return { ok: true, already: false };
}
