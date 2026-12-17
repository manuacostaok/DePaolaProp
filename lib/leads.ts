"use server";

import { LeadType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { isValidEmail, isValidPhone } from "@/lib/phone";

export interface CreateLeadInput {
  type: LeadType;
  contactName: string;
  contactPhone?: string;
  contactEmail?: string;
  neighborhoodId?: string;
  developmentId?: string;
  message?: string;
  filtersJson?: Record<string, unknown>;
}

export type CreateLeadResult = { ok: true; leadId: string } | { ok: false; error: string };

const MINUTE = 60_000;
const MAX_PER_HOUR = 6;

export async function createLead(input: CreateLeadInput): Promise<CreateLeadResult> {
  const contactName = input.contactName?.trim().slice(0, 80) ?? "";
  const contactPhone = input.contactPhone?.trim().slice(0, 30) || undefined;
  const contactEmail = input.contactEmail?.trim().toLowerCase().slice(0, 120) || undefined;

  if (contactName.length < 2) return { ok: false, error: "Escribí tu nombre." };
  if (contactPhone && !isValidPhone(contactPhone)) return { ok: false, error: "Revisá el número: parece incompleto." };
  if (contactEmail && !isValidEmail(contactEmail)) return { ok: false, error: "Revisá el email." };
  if (!contactPhone && !contactEmail) return { ok: false, error: "Dejanos un WhatsApp o un email para responderte." };
  if (!Object.values(LeadType).includes(input.type)) return { ok: false, error: "No pudimos enviar la consulta." };
  if (input.filtersJson && JSON.stringify(input.filtersJson).length > 4000) {
    return { ok: false, error: "La consulta es demasiado larga." };
  }

  const same = {
    OR: [
      ...(contactPhone ? [{ contactPhone }] : []),
      ...(contactEmail ? [{ contactEmail }] : []),
    ],
  };

  // Doble toque en "Enviar": se devuelve la consulta ya creada.
  const repeated = await prisma.lead.findFirst({
    where: { ...same, type: input.type, createdAt: { gte: new Date(Date.now() - 2 * MINUTE) } },
    select: { id: true },
  });
  if (repeated) return { ok: true, leadId: repeated.id };

  const lastHour = await prisma.lead.count({ where: { ...same, createdAt: { gte: new Date(Date.now() - 60 * MINUTE) } } });
  if (lastHour >= MAX_PER_HOUR) {
    return { ok: false, error: "Ya recibimos varias consultas tuyas. Te respondemos en breve." };
  }

  const defaultAgent = await prisma.agent.findFirst({ orderBy: { createdAt: "asc" }, select: { id: true } });

  const lead = await prisma.lead.create({
    data: {
      type: input.type,
      contactName,
      contactPhone,
      contactEmail,
      neighborhoodId: input.neighborhoodId || undefined,
      developmentId: input.developmentId || undefined,
      message: input.message?.trim().slice(0, 1500) || undefined,
      agentId: defaultAgent?.id,
      filtersJson: input.filtersJson as Prisma.InputJsonValue | undefined,
    },
  });

  return { ok: true, leadId: lead.id };
}
