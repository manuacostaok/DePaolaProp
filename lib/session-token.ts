// Solo la firma de la cookie, sin base de datos: lo que puede correr en el borde.
// La vigencia real (usuario activo, contraseña sin cambiar) la confirma
// lib/session en cada pantalla y en cada acción del panel.
import { jwtVerify } from "jose";

export const SESSION_COOKIE_NAME = "depaola_session";

export function getSecretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error("Falta AUTH_SECRET en las variables de entorno.");
  return new TextEncoder().encode(secret);
}

export async function hasValidSignature(token: string) {
  try {
    return Boolean((await jwtVerify(token, getSecretKey())).payload.agentId);
  } catch {
    return false;
  }
}
