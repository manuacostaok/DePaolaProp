"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AgentRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { createSession, requireSession } from "@/lib/session";
import { slugify } from "@/lib/slug";

export interface AgentFormInput {
  name: string;
  slug: string;
  title: string;
  bio: string;
  phone: string;
  whatsapp: string;
  email: string;
  officeId: string;
  role: AgentRole;
  isActive: boolean;
  photoUrl: string;
  neighborhoodIds: string[];
}

export async function createAgent(input: AgentFormInput, password: string) {
  await requireSession("ADMINISTRADOR");
  if (password && password.length < 8) return { error: "La contraseña necesita al menos 8 caracteres." };
  const base = slugify(input.slug || input.name) || "agente";
  let slug = base;
  for (let n = 2; await prisma.agent.findUnique({ where: { slug }, select: { id: true } }); n++) slug = `${base}-${n}`;
  const agent = await prisma.agent.create({
    data: {
      name: input.name,
      slug,
      title: input.title || undefined,
      bio: input.bio || undefined,
      phone: input.phone || undefined,
      whatsapp: input.whatsapp || undefined,
      email: input.email || undefined,
      office: input.officeId ? { connect: { id: input.officeId } } : undefined,
      role: input.role,
      isActive: input.isActive,
      photoUrl: input.photoUrl || null,
      isPlaceholderPhoto: !input.photoUrl,
      specializations: { connect: input.neighborhoodIds.map((id) => ({ id })) },
      passwordHash: password ? await hashPassword(password) : undefined,
    },
  });

  revalidatePath("/admin/agents");
  redirect(`/admin/agents/${agent.id}`);
}

export async function updateAgent(agentId: string, input: AgentFormInput) {
  const session = await requireSession("ADMINISTRADOR");
  const current = await prisma.agent.findUniqueOrThrow({
    where: { id: agentId },
    select: { role: true, isActive: true, photoUrl: true, name: true },
  });
  if (agentId === session.agentId && (!input.isActive || input.role !== "ADMINISTRADOR")) {
    return { error: "No podés quitarte tu propio acceso de administrador." };
  }
  // Cambiar el rol o desactivar cierra las sesiones abiertas de esa persona.
  const revoke = current.role !== input.role || current.isActive !== input.isActive;
  const photoChanged = (current.photoUrl ?? "") !== input.photoUrl;
  await prisma.agent.update({
    where: { id: agentId },
    data: {
      ...(revoke ? { sessionVersion: { increment: 1 } } : {}),
      ...(photoChanged ? { photoUrl: input.photoUrl || null, isPlaceholderPhoto: !input.photoUrl } : {}),
      // Una ficha de ejemplo pasa a ser real (y visible) cuando le cambian el nombre o la foto.
      ...(photoChanged || current.name !== input.name ? { isSample: false } : {}),
      specializations: { set: input.neighborhoodIds.map((id) => ({ id })) },
      name: input.name,
      slug: slugify(input.slug || input.name),
      title: input.title || null,
      bio: input.bio || null,
      phone: input.phone || null,
      whatsapp: input.whatsapp || null,
      email: input.email || null,
      office: input.officeId ? { connect: { id: input.officeId } } : { disconnect: true },
      role: input.role,
      isActive: input.isActive,
    },
  });

  revalidatePath("/admin/agents");
  revalidatePath(`/admin/agents/${agentId}`);
  revalidatePath("/equipo");
  revalidatePath("/nosotros");
  revalidatePath("/");
  return {};
}

export async function resetAgentPassword(agentId: string, newPassword: string) {
  const session = await requireSession("ADMINISTRADOR");
  if (newPassword.length < 8) return { error: "Usá al menos 8 caracteres." };
  const agent = await prisma.agent.update({
    where: { id: agentId },
    data: {
      passwordHash: await hashPassword(newPassword),
      failedLoginCount: 0,
      lockedUntil: null,
      sessionVersion: { increment: 1 },
    },
    select: { id: true, name: true, role: true, sessionVersion: true },
  });
  // Quien cambia la suya sigue adentro; el resto de sus sesiones se cierra.
  if (agent.id === session.agentId) {
    await createSession({ agentId: agent.id, name: agent.name, role: agent.role, sv: agent.sessionVersion });
  }
  return {};
}
