"use client";

import { usePathname } from "next/navigation";

/** Cabecera, pie y WhatsApp flotante no van dentro del panel, su guía ni /links. */
export function PublicOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin") || pathname === "/links" || pathname === "/ayuda") return null;
  return <>{children}</>;
}
