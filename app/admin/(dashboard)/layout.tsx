import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { logout } from "@/app/admin/login/actions";
import { SideNav, TabBar } from "@/components/admin/nav";
import { PRIMARY_NAV, secondaryNav } from "@/lib/admin-nav";

export const metadata: Metadata = { title: "Panel", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const pending = await prisma.lead.count({
    where: { status: "NUEVO", ...(session.role === "AGENTE" ? { agentId: session.agentId } : {}) },
  });
  const primary = PRIMARY_NAV.map((item) => (item.href === "/admin/leads" ? { ...item, badge: pending } : item));

  return (
    <div className="min-h-screen bg-bg-alt/60 md:flex">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col overflow-y-auto bg-brand-dark p-4 md:flex print:hidden">
        <Link href="/admin" className="mb-5 px-3 font-display text-xl text-white">
          De Paola <span className="text-white/60">· Panel</span>
        </Link>
        <SideNav items={primary} />
        <div className="my-4 border-t border-white/15" />
        <SideNav items={secondaryNav(session.role === "ADMINISTRADOR")} />
        <div className="mt-auto pt-6 text-[13px] text-white/70">
          <p className="px-3 text-white/70">{session.name}</p>
          <Link href="/" className="block px-3 py-2 hover:text-white">Ver la web ↗</Link>
          <form action={logout}>
            <button type="submit" className="px-3 py-2 hover:text-white">Cerrar sesión</button>
          </form>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-line bg-brand-dark px-4 py-3 md:hidden print:hidden">
          <Link href="/admin" className="font-display text-lg text-white">De Paola · Panel</Link>
          <Link href="/" className="min-h-9 py-2 text-[13px] text-white/80">Ver la web ↗</Link>
        </header>
        {/* Las columnas de grid no crecen más que la pantalla (textos largos, inputs). */}
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-5 sm:px-6 md:pb-12 md:pt-8 [&_.grid>*]:min-w-0">{children}</main>
      </div>

      <TabBar items={[...primary, { href: "/admin/mas", label: "Más", icon: "mas" }]} />
    </div>
  );
}
