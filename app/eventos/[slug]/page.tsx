import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EventCover } from "@/components/events/event-cover";
import { RegistrationForm } from "@/components/events/registration-form";
import { JsonLd } from "@/components/seo/json-ld";
import { buttonVariants } from "@/components/ui/button";
import { formatDayTime, formatTime } from "@/lib/dates";
import { SITE_URL } from "@/lib/site-url";
import { SITE } from "@/lib/nav";

export const revalidate = 60;

const getEvent = (slug: string) => prisma.event.findFirst({ where: { slug, published: true } });

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const event = await getEvent((await params).slug);
  if (!event) return { title: "Evento no encontrado" };
  return {
    title: event.title,
    description: `${formatDayTime(event.startsAt)}. ${event.summary}`,
    alternates: { canonical: `/eventos/${event.slug}` },
    openGraph: { title: event.title, description: event.summary, images: event.imageUrl ? [event.imageUrl] : ["/opengraph-image.jpg"] },
  };
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const event = await getEvent((await params).slug);
  if (!event) notFound();

  const over = (event.endsAt ?? event.startsAt) < new Date();
  const isRaffle = event.kind === "SORTEO";
  const taken = event.capacity
    ? await prisma.eventRegistration.aggregate({ where: { eventId: event.id }, _count: true, _sum: { companions: true } })
    : null;
  const left = event.capacity && taken ? Math.max(0, event.capacity - taken._count - (taken._sum.companions ?? 0)) : null;

  const contactHref = `https://wa.me/${SITE.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hola, quería consultar por "${event.title}".`)}`;

  return (
    <main className="mx-auto max-w-5xl px-5 py-8 sm:py-12 [&_.grid>*]:min-w-0">
      {!isRaffle && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Event",
            name: event.title,
            description: event.summary,
            startDate: event.startsAt.toISOString(),
            ...(event.endsAt ? { endDate: event.endsAt.toISOString() } : {}),
            eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
            location: { "@type": "Place", name: SITE.name, address: event.place },
            organizer: { "@type": "Organization", name: SITE.name, url: SITE_URL },
          }}
        />
      )}
      <Link href="/eventos" className="mb-4 inline-flex min-h-10 items-center text-sm text-ink-soft">← Todos los eventos</Link>

      <div className="grid gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <EventCover imageUrl={event.imageUrl} title={event.title} startsAt={event.startsAt} sizes="(min-width: 1024px) 55vw, 100vw" className="mb-6 aspect-[16/10] rounded-card" />
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.1em] text-brand">{event.isSample ? "Ejemplo · " : ""}{isRaffle ? "Sorteo" : "Evento"}{over ? " · ya pasó" : ""}</p>
          <h1 className="mb-4 text-[clamp(2rem,6vw,3rem)] leading-[1.1] text-brand-dark">{event.title}</h1>
          {!over && event.registrationOpen && left !== 0 && (
            <a href="#anotarme" className={buttonVariants({ className: "mb-5 min-h-12 w-full lg:hidden" })}>
              {isRaffle ? "Participar" : "Anotarme"}
            </a>
          )}
          <dl className="mb-6 grid gap-3 border-y border-line py-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-ink-soft">{isRaffle ? "Se sortea" : "Cuándo"}</dt>
              <dd className="text-[15px] text-ink">
                {formatDayTime(event.startsAt)}
                {event.endsAt ? ` a ${formatTime(event.endsAt)} hs` : ""}
              </dd>
            </div>
            {event.place && (
              <div>
                <dt className="text-ink-soft">Dónde</dt>
                <dd className="text-[15px] text-ink">
                  <a className="underline" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.place)}`} target="_blank" rel="noopener noreferrer">
                    {event.place}
                  </a>
                </dd>
              </div>
            )}
          </dl>
          <div className="whitespace-pre-line text-[15px] leading-relaxed text-ink">{event.description}</div>
        </div>

        <aside id="anotarme" className="h-fit scroll-mt-24 rounded-card border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-24">
          {over ? (
            <>
              <h2 className="mb-2 text-xl">Este {isRaffle ? "sorteo" : "evento"} ya terminó</h2>
              <p className="mb-4 text-sm">Mirá las próximas fechas o seguinos en Instagram.</p>
              <Link href="/eventos" className={buttonVariants({ className: "w-full" })}>Ver próximos</Link>
            </>
          ) : event.registrationOpen ? (
            <RegistrationForm eventId={event.id} isRaffle={isRaffle} left={left} contactHref={contactHref} />
          ) : (
            <>
              <h2 className="mb-2 text-xl">{isRaffle ? "Cómo participar" : "Más información"}</h2>
              <p className="mb-4 text-sm">Los detalles están en la descripción.</p>
              <a href={contactHref} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "whatsapp", className: "w-full" })}>
                Consultar por WhatsApp
              </a>
            </>
          )}
          {event.externalUrl && (
            <a href={event.externalUrl} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline", className: "mt-3 w-full" })}>
              Ver publicación
            </a>
          )}
        </aside>
      </div>
    </main>
  );
}
