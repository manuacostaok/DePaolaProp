import { NextRequest, NextResponse } from "next/server";
import { hasValidSignature, SESSION_COOKIE_NAME } from "@/lib/session-token";

// Se usa "middleware" (runtime edge) y no "proxy" porque en Cloudflare el
// soporte de proxy en Node todavía es experimental. Es solo el primer filtro.
export async function middleware(request: NextRequest) {
  if (request.nextUrl.pathname === "/admin/login") return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token || !(await hasValidSignature(token))) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/admin/:path*",
};
