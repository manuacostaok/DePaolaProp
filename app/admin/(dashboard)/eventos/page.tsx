import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DateBlock } from "@/components/ui/date-block";
import { EmptyState, PageHeader } from "@/components/admin/ui";
import { formatDayTime, startOfToday } from "@/lib/dates";
import { requirePageSession } from "@/lib/session";

export default async function AdminEventsPage() {
  await requirePageSession();
  const events = await prisma.event.findMany({
    include: { registrations: { select: { companions: true } } },
    orderBy: { startsAt: "desc" },
  });
  const today = startOfToday();
  const upcoming = events.filter((e) => e.startsAt >= today).reverse();
  const past = events.filter((e) => e.startsAt < today);

  const list = (items: typeof events) => (
    <ul className="grid gap-3">
      {items.map((event) => {
        const people = event.registrations.reduce((sum, r) => sum + 1 + r.companions, 0);
        return (
          <li key={event.id}>
            <Link href={`/admin/eventos/${event.id}`} className="flex items-center gap-4 rounded-card border border-line bg-white p-4 transition-colors hover:border-brand">
              <DateBlock date={event.startsAt} className="size-14" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium text-ink">{event.title}</span>
                <span className="block text-[13px] text-ink-soft">{formatDayTime(event.startsAt)}</span>
                <span className="mt-1 flex flex-wrap items-center gap-1.5">
                  <Badge variant="outline">{event.kind === "SORTEO" ? "Sorteo" : "Evento"}</Badge>
                  {!event.published && <Badge variant="alert">Borrador</Badge>}
                  {event.isSample && <Badge variant="outline">Ejemplo</Badge>}
                </span>
              </span>
              <span className="text-right">
                <span className="block font-display text-2xl leading-none text-brand-dark">{people}</span>
                <span className="text-xs text-ink-soft">{event.capacity ? `de ${event.capacity}` : "personas"}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div>
      <PageHeader title="Eventos y sorteos" subtitle="Publicalos, compartí el enlace en Instagram y mirá quién se anotó.">
        <Link href="/admin/eventos/nuevo" className={buttonVariants({ className: "min-h-11" })}>+ Nuevo</Link>
      </PageHeader>

      {events.length === 0 && <EmptyState title="Todavía no hay eventos">Creá el primero: un sorteo, una tarde en la oficina o una charla para inversores.</EmptyState>}
      {upcoming.length > 0 && list(upcoming)}
      {past.length > 0 && (
        <>
          <h2 className="mb-3 mt-8 text-lg text-ink">Anteriores</h2>
          {list(past)}
        </>
      )}
    </div>
  );
}
