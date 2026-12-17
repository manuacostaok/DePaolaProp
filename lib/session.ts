import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import type { AgentRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSecretKey, SESSION_COOKIE_NAME as COOKIE_NAME } from "@/lib/session-token";

const SESSION_DURATION = 60 * 60 * 24 * 7; // 7 días

export interface SessionPayload {
  agentId: string;
  name: string;
  role: AgentRole;
  sv: number;
}

export async function createSession(payload: SessionPayload) {
  const token = await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION}s`)
    .sign(getSecretKey());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_DURATION,
    path: "/",
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

// Una firma válida no alcanza: la sesión tiene que seguir vigente en la base.
// Cambiar la contraseña, el rol o desactivar a alguien sube sessionVersion y
// deja sin efecto las cookies emitidas antes.
export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  let payload: Partial<SessionPayload>;
  try {
    payload = (await jwtVerify(token, getSecretKey())).payload as Partial<SessionPayload>;
  } catch {
    return null;
  }
  if (!payload.agentId) return null;

  const agent = await prisma.agent.findUnique({
    where: { id: payload.agentId },
    select: { id: true, name: true, role: true, isActive: true, sessionVersion: true },
  });
  if (!agent || !agent.isActive || agent.sessionVersion !== (payload.sv ?? 0)) return null;

  return { agentId: agent.id, name: agent.name, role: agent.role, sv: agent.sessionVersion };
}

export const getSession = cache(async (): Promise<SessionPayload | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return token ? verifySessionToken(token) : null;
});

// Defensa en profundidad: cada acción sensible lo llama explícitamente en vez
// de confiar solo en el middleware.
export async function requireSession(role?: AgentRole): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error("No autorizado.");
  if (role && session.role !== role) throw new Error("No autorizado.");
  return session;
}

/** Para pantallas del panel: sin sesión vigente (o sin el rol), afuera. */
export async function requirePageSession(role?: AgentRole): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) redirect("/admin/login");
  if (role && session.role !== role) redirect("/admin");
  return session;
}

export { SESSION_COOKIE_NAME } from "@/lib/session-token";
