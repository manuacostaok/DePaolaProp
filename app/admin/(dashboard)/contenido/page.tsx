import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { Badge } from "@/components/ui/badge";
import { PageHeader, Panel } from "@/components/admin/ui";

export default async function ContentPage() {
  if ((await getSession())?.role !== "ADMINISTRADOR") redirect("/admin");
  const [zones, developments, offices] = await Promise.all([
    prisma.neighborhood.findMany({ orderBy: { name: "asc" } }),
    prisma.development.findMany({ orderBy: { name: "asc" } }),
    prisma.office.findMany({ orderBy: { name: "asc" } }),
  ]);

  const row = (href: string, label: string, badge?: string) => (
    <li key={href}>
      <Link href={href} className="flex min-h-12 items-center justify-between gap-3 text-[15px] text-ink">
        <span>{label}</span>
        <span className="flex items-center gap-2">
          {badge && <Badge variant="alert">{badge}</Badge>}
          <span aria-hidden="true" className="text-ink-soft">›</span>
        </span>
      </Link>
    </li>
  );
  const list = "-my-2 divide-y divide-line";

  return (
    <div className="max-w-2xl">
      <PageHeader title="Zonas y Campus" subtitle="Los textos y fotos de la web que no son propiedades." />
      <div className="flex flex-col gap-5">
        <Panel title="Emprendimientos">
          <ul className={list}>{developments.map((d) => row(`/admin/contenido/emprendimiento/${d.id}`, d.name))}</ul>
        </Panel>
        <Panel title="Zonas">
          <ul className={list}>{zones.map((z) => row(`/admin/contenido/zona/${z.id}`, z.name, z.needsReview ? "A revisar" : undefined))}</ul>
        </Panel>
        <Panel title="Sucursales">
          <ul className={list}>{offices.map((o) => row(`/admin/contenido/sucursal/${o.id}`, o.name))}</ul>
        </Panel>
      </div>
    </div>
  );
}
