import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, PageHeader, Panel } from "@/components/admin/ui";
import { DateBlock } from "@/components/ui/date-block";
import { LeadCard } from "@/components/admin/lead-card";
import { formatDay, formatTime, startOfToday } from "@/lib/dates";

export default async function AdminHomePage() {
  const session = (await getSession())!;
  const mine = session.role === "AGENTE" ? { agentId: session.agentId } : {};
  const today = startOfToday();

  const [pending, pendingCount, visits, events, activeProperties, weekCount] = await Promise.all([
    prisma.lead.findMany({
      where: { status: "NUEVO", ...mine },
      include: { neighborhood: true, property: { select: { title: true } } },
      orderBy: { createdAt: "asc" },
      take: 5,
    }),
    prisma.lead.count({ where: { status: "NUEVO", ...mine } }),
    prisma.appointment.findMany({
      where: { preferredDate: { gte: today }, ...mine },
      include: { lead: true },
      orderBy: { preferredDate: "asc" },
      take: 5,
    }),
    prisma.event.findMany({
      where: { startsAt: { gte: today } },
      include: { _count: { select: { registrations: true } } },
      orderBy: { startsAt: "asc" },
      take: 3,
    }),
    prisma.property.count({ where: { status: "ACTIVA" } }),
    prisma.lead.count({ where: { createdAt: { gte: new Date(today.getTime() - 6 * 86_400_000) }, ...mine } }),
  ]);

  const stats = [
    { label: "Sin contactar", value: pendingCount, href: "/admin/leads", alert: pendingCount > 0 },
    { label: "Consultas en 7 días", value: weekCount, href: "/admin/leads?vista=todas" },
    { label: "Propiedades activas", value: activeProperties, href: "/admin/properties" },
    { label: "Eventos por venir", value: events.length, href: "/admin/eventos" },
  ];
  const day = formatDay(new Date());

  return (
    <div>
      <PageHeader title={`Hola, ${session.name.split(" ")[0]}`} subtitle={day.charAt(0).toUpperCase() + day.slice(1)} />

      <ul className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label}>
            <Link href={stat.href} className="block rounded-card border border-line bg-white p-4 transition-colors hover:border-brand">
              <span className={`block font-display text-4xl leading-none ${stat.alert ? "text-alert" : "text-brand-dark"}`}>{stat.value}</span>
              <span className="mt-2 block text-[13px] text-ink-soft">{stat.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mb-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <Link href="/admin/properties/new" className={buttonVariants({ className: "min-h-11" })}>+ Propiedad</Link>
        <Link href="/admin/leads/nueva" className={buttonVariants({ variant: "outline", className: "min-h-11" })}>+ Consulta</Link>
        <Link href="/admin/eventos/nuevo" className={buttonVariants({ variant: "outline", className: "min-h-11" })}>+ Evento</Link>
        <Link href="/links" className={buttonVariants({ variant: "ghost", className: "min-h-11" })}>Link de la bio</Link>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Panel
          title="Para responder ahora"
          action={pendingCount > pending.length ? <Link href="/admin/leads" className="text-sm text-brand underline">Ver las {pendingCount}</Link> : undefined}
        >
          {pending.length === 0 ? (
            <EmptyState title="Estás al día">No hay consultas sin contactar.</EmptyState>
          ) : (
            <ul className="-my-2 divide-y divide-line">
              {pending.map((lead) => (
                <LeadCard key={lead.id} lead={lead} />
              ))}
            </ul>
          )}
        </Panel>

        <div className="flex flex-col gap-5">
          <Panel title="Próximas visitas">
            {visits.length === 0 ? (
              <p className="text-sm">Sin visitas agendadas. Se cargan desde cada consulta.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {visits.map((visit) => (
                  <li key={visit.id}>
                    <Link href={`/admin/leads/${visit.leadId}`} className="flex items-center gap-3">
                      <DateBlock date={visit.preferredDate!} />
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-ink">{visit.lead.contactName}</span>
                        <span className="block text-[13px] text-ink-soft">
                          {visit.preferredTimeSlot === "manana"
                            ? "Por la mañana"
                            : visit.preferredTimeSlot === "tarde"
                              ? "Por la tarde"
                              : `${formatTime(visit.preferredDate!)} hs`}
                          {visit.confirmed ? " · confirmada" : " · sin confirmar"}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Eventos" action={<Link href="/admin/eventos" className="text-sm text-brand underline">Ver todos</Link>}>
            {events.length === 0 ? (
              <p className="text-sm">No hay eventos programados.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {events.map((event) => (
                  <li key={event.id}>
                    <Link href={`/admin/eventos/${event.id}`} className="flex items-center gap-3">
                      <DateBlock date={event.startsAt} />
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-ink">{event.title}</span>
                        <span className="block text-[13px] text-ink-soft">
                          {event._count.registrations} {event._count.registrations === 1 ? "anotado" : "anotados"}
                          {event.published ? "" : " · borrador"}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
