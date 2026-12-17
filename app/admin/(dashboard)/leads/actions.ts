"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { LeadStatus, LeadType } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { fromLocalInput } from "@/lib/dates";
import { LEAD_SOURCE_LABELS } from "@/lib/labels";

// Un agente solo puede tocar sus consultas; el administrador, todas.
async function requireLead(leadId: string) {
  const session = await requireSession();
  const lead = await prisma.lead.findFirst({
    where: { id: leadId, ...(session.role === "AGENTE" ? { agentId: session.agentId } : {}) },
    select: { id: true, agentId: true },
  });
  if (!lead) throw new Error("No autorizado.");
  return { session, lead };
}

function refresh(leadId: string) {
  revalidatePath("/admin", "layout");
  revalidatePath(`/admin/leads/${leadId}`);
}

export async function updateLeadStatus(leadId: string, status: LeadStatus) {
  await requireLead(leadId);
  await prisma.lead.update({ where: { id: leadId }, data: { status } });
  refresh(leadId);
}

export async function reassignLead(leadId: string, agentId: string) {
  await requireLead(leadId);
  await prisma.lead.update({ where: { id: leadId }, data: { agentId: agentId || null } });
  refresh(leadId);
}

export async function updateLeadNotes(leadId: string, internalNotes: string) {
  await requireLead(leadId);
  await prisma.lead.update({ where: { id: leadId }, data: { internalNotes: internalNotes.slice(0, 4000) } });
  refresh(leadId);
}

export async function scheduleVisit(leadId: string, when: string, confirmed: boolean) {
  const { session, lead } = await requireLead(leadId);
  const preferredDate = fromLocalInput(when);
  if (!preferredDate || Number.isNaN(preferredDate.getTime())) throw new Error("Elegí día y hora.");
  const data = { preferredDate, preferredTimeSlot: null, confirmed };
  await prisma.appointment.upsert({
    where: { leadId },
    update: data,
    create: { ...data, leadId, agentId: lead.agentId ?? session.agentId },
  });
  refresh(leadId);
}

export async function cancelVisit(leadId: string) {
  await requireLead(leadId);
  await prisma.appointment.deleteMany({ where: { leadId } });
  refresh(leadId);
}

export interface ManualLeadInput {
  type: LeadType;
  source: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  neighborhoodId: string;
  message: string;
  propertyType: string;
  budgetMax: string;
  rooms: string;
}

export async function createManualLead(input: ManualLeadInput) {
  const session = await requireSession();
  const contactName = input.contactName.trim();
  if (!contactName) throw new Error("Falta el nombre.");

  // Lo que busca, con las mismas claves que los formularios de la web (sirve para cruzarlo con propiedades).
  const wanted = Object.fromEntries(
    Object.entries({ propertyType: input.propertyType, budgetMax: Number(input.budgetMax) || "", rooms: Number(input.rooms) || "" }).filter(([, v]) => v !== ""),
  );

  const lead = await prisma.lead.create({
    data: {
      type: input.type,
      source: input.source in LEAD_SOURCE_LABELS ? input.source : "telefono",
      contactName,
      contactPhone: input.contactPhone.trim() || null,
      contactEmail: input.contactEmail.trim() || null,
      neighborhoodId: input.neighborhoodId || null,
      message: input.message.trim() || null,
      filtersJson: Object.keys(wanted).length ? wanted : undefined,
      agentId: session.agentId,
    },
  });

  revalidatePath("/admin", "layout");
  redirect(`/admin/leads/${lead.id}`);
}
