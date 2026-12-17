import type { Metadata } from "next";
import Link from "next/link";
import { getPastEvents, getUpcomingEvents } from "@/lib/events";
import { EventCover } from "@/components/events/event-cover";
import { formatDayTime } from "@/lib/dates";
import { SITE } from "@/lib/nav";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Eventos y sorteos",
  description: "Lo que organiza De Paola Propiedades en Villa Martelli y Florida: encuentros en la oficina, charlas y sorteos para el barrio.",
  alternates: { canonical: "/eventos" },
};

export default async function EventsPage() {
  const [upcoming, past] = await Promise.all([getUpcomingEvents(), getPastEvents()]);

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 sm:py-16">
      <header className="mb-10 max-w-2xl">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.1em] text-ink-soft">En el barrio</p>
        <h1 className="mb-3 text-[clamp(2.25rem,7vw,3.75rem)] leading-[1.05] text-brand-dark">Eventos y sorteos</h1>
        <p>Además de vender y alquilar, abrimos la oficina para celebrar con los vecinos.</p>
      </header>

      {upcoming.length === 0 ? (
        <div className="rounded-card border border-dashed border-line px-5 py-10 text-center">
          <p className="mb-2 font-medium text-ink">Por ahora no hay fechas anunciadas</p>
          <p className="text-sm">
            Seguinos en <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-brand underline">Instagram</a> para enterarte primero.
          </p>
        </div>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2">
          {upcoming.map((event, i) => (
            <li key={event.id} className={i === 0 && upcoming.length % 2 === 1 ? "md:col-span-2" : undefined}>
              <Link href={`/eventos/${event.slug}`} className="group block overflow-hidden rounded-card border border-line bg-white">
                <EventCover
                  imageUrl={event.imageUrl}
                  title={event.title}
                  startsAt={event.startsAt}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className={i === 0 && upcoming.length % 2 === 1 ? "aspect-[16/9] md:aspect-[3/1]" : "aspect-[16/10]"}
                />
                <div className="p-5">
                  <p className="mb-1.5 text-xs font-medium uppercase tracking-[0.1em] text-brand">
                    {event.isSample ? "Ejemplo · " : ""}{event.kind === "SORTEO" ? "Sorteo · " : ""}{formatDayTime(event.startsAt)}
                  </p>
                  <h2 className="mb-1.5 text-2xl text-ink group-hover:text-brand-dark">{event.title}</h2>
                  <p className="text-sm">{event.summary}</p>
                  <span className="mt-4 inline-block text-sm font-semibold text-brand underline underline-offset-4">
                    {event.registrationOpen ? "Anotarme" : "Ver detalles"}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {past.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-4 text-2xl text-ink">Ya pasaron</h2>
          <ul className="divide-y divide-line border-y border-line">
            {past.map((event) => (
              <li key={event.id}>
                <Link href={`/eventos/${event.slug}`} className="flex flex-wrap items-baseline justify-between gap-2 py-4">
                  <span className="font-display text-lg text-ink">{event.title}</span>
                  <span className="text-sm text-ink-soft">{formatDayTime(event.startsAt)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
