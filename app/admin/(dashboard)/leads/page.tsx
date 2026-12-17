import Link from "next/link";
import { LeadType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, FilterChip, PageHeader } from "@/components/admin/ui";
import { LeadCard } from "@/components/admin/lead-card";
import { LEAD_TYPE_LABELS } from "@/lib/labels";

const VIEWS = {
  nuevas: { label: "Sin contactar", where: { status: "NUEVO" } },
  seguimiento: { label: "En seguimiento", where: { status: { in: ["CONTACTADO", "EN_PROCESO"] } } },
  cerradas: { label: "Cerradas", where: { status: "CERRADO" } },
  todas: { label: "Todas", where: {} },
} satisfies Record<string, { label: string; where: Prisma.LeadWhereInput }>;

type View = keyof typeof VIEWS;

export default async function AdminLeadsPage({ searchParams }: { searchParams: Promise<{ tipo?: string; vista?: string; q?: string }> }) {
  const session = (await getSession())!;
  const params = await searchParams;
  const view: View = params.vista && params.vista in VIEWS ? (params.vista as View) : "nuevas";
  const type = params.tipo && params.tipo in LEAD_TYPE_LABELS ? (params.tipo as LeadType) : undefined;
  const query = params.q?.trim() ?? "";

  const mine: Prisma.LeadWhereInput = session.role === "AGENTE" ? { agentId: session.agentId } : {};
  const search: Prisma.LeadWhereInput = query
    ? {
        OR: [
          { contactName: { contains: query, mode: "insensitive" } },
          { contactPhone: { contains: query } },
          { contactEmail: { contains: query, mode: "insensitive" } },
        ],
      }
    : {};

  const [leads, counts] = await Promise.all([
    prisma.lead.findMany({
      // Al buscar se mira todo, sin importar la pestaña.
      where: { AND: [mine, search, query ? {} : VIEWS[view].where, type ? { type } : {}] },
      include: { neighborhood: true, property: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
      take: 100,
    }),
    Promise.all(Object.values(VIEWS).map((v) => prisma.lead.count({ where: { AND: [mine, v.where] } }))),
  ]);

  const href = (next: { vista?: View; tipo?: string }) => {
    const p = new URLSearchParams({ vista: next.vista ?? view });
    const t = next.tipo ?? type;
    if (t) p.set("tipo", t);
    return `/admin/leads?${p}`;
  };
  const typeLink = (active: boolean) => `shrink-0 py-2 ${active ? "font-medium text-brand-dark underline underline-offset-4" : "text-ink-soft"}`;

  return (
    <div>
      <PageHeader title="Consultas">
        <Link href="/admin/leads/nueva" className={buttonVariants({ className: "min-h-11" })}>+ Cargar consulta</Link>
      </PageHeader>

      <form action="/admin/leads" className="mb-3">
        <input
          type="search"
          name="q"
          defaultValue={query}
          aria-label="Buscar consulta"
          placeholder="Buscar por nombre, teléfono o email"
          className="min-h-11 w-full rounded-control border border-line bg-white px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand-tint"
        />
      </form>

      {!query && (
        <>
          <div className="-mx-4 mb-2 flex gap-2 overflow-x-auto [scrollbar-width:none] px-4 pb-1 sm:mx-0 sm:px-0">
            {Object.entries(VIEWS).map(([key, v], i) => (
              <FilterChip key={key} href={href({ vista: key as View })} active={view === key}>
                {v.label} <span className="opacity-70">{counts[i]}</span>
              </FilterChip>
            ))}
          </div>
          <div className="-mx-4 mb-4 flex gap-4 overflow-x-auto [scrollbar-width:none] px-4 text-sm sm:mx-0 sm:px-0">
            <Link href={`/admin/leads?vista=${view}`} className={typeLink(!type)}>Cualquier motivo</Link>
            {Object.entries(LEAD_TYPE_LABELS).map(([value, label]) => (
              <Link key={value} href={href({ tipo: value })} className={typeLink(type === value)}>{label}</Link>
            ))}
          </div>
        </>
      )}

      {leads.length === 0 ? (
        <EmptyState title={query ? "No encontramos esa consulta" : view === "nuevas" ? "Estás al día" : "No hay consultas acá"}>
          {view === "nuevas" && !query ? "No quedan consultas sin contactar." : "Probá con otro filtro."}
        </EmptyState>
      ) : (
        <ul className="divide-y divide-line rounded-card border border-line bg-white px-4">
          {leads.map((lead) => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
        </ul>
      )}
    </div>
  );
}
