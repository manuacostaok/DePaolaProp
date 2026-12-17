import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { SITE_URL } from "@/lib/site-url";
import { EventForm } from "@/components/admin/event-form";
import { RegistrationList } from "@/components/admin/registration-list";
import { CopyButton } from "@/components/admin/share-kit";
import { PageHeader, Panel } from "@/components/admin/ui";
import { QrCode } from "@/components/ui/qr-code";
import { buttonVariants } from "@/components/ui/button";
import { formatDayTime, toLocalInput } from "@/lib/dates";

export default async function AdminEventPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ creado?: string }> }) {
  const { id } = await params;
  const { creado } = await searchParams;
  const session = (await getSession())!;

  const event = await prisma.event.findUnique({ where: { id }, include: { registrations: { orderBy: { createdAt: "asc" } } } });
  if (!event) notFound();

  const url = `${SITE_URL}/eventos/${event.slug}`;
  const people = event.registrations.reduce((sum, r) => sum + 1 + r.companions, 0);
  const attended = event.registrations.filter((r) => r.attended).reduce((sum, r) => sum + 1 + r.companions, 0);
  const share = `${event.title}\n${formatDayTime(event.startsAt)}${event.place ? `\n📍 ${event.place}` : ""}\n\n${event.registrationOpen ? "Anotate acá" : "Toda la info"}: ${url}`;

  return (
    <div>
      <Link href="/admin/eventos" className="mb-3 inline-flex min-h-10 items-center text-sm text-ink-soft">← Eventos</Link>
      <PageHeader title={event.title} subtitle={`${formatDayTime(event.startsAt)} · ${people} ${people === 1 ? "persona" : "personas"}${attended ? ` · llegaron ${attended}` : ""}`}>
        {event.published && <Link href={`/eventos/${event.slug}`} className={buttonVariants({ variant: "outline", size: "sm", className: "min-h-10" })}>Ver en la web</Link>}
      </PageHeader>

      {(creado || !event.published) && (
        <p role="status" className="mb-4 rounded-card border border-line bg-brand-tint px-4 py-3 text-sm text-brand-dark">
          {event.published ? "Publicado. Compartí el enlace para que se anoten." : "Está en borrador: nadie lo ve hasta que enciendas «Publicado»."}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
        <Panel
          title={`Anotados (${event.registrations.length})`}
          action={event.registrations.length > 0 ? <a href={`/admin/eventos/${event.id}/excel`} className="text-sm text-brand underline">Descargar Excel</a> : undefined}
        >
          <RegistrationList
            eventId={event.id}
            eventTitle={event.title}
            isRaffle={event.kind === "SORTEO"}
            canReset={session.role === "ADMINISTRADOR"}
            registrations={event.registrations}
          />
        </Panel>

        <Panel title="Invitar" className="h-fit">
          <QrCode value={url} label="Código QR del evento" className="mx-auto mb-4 size-40" />
          <div className="grid gap-2">
            <a href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "whatsapp", className: "min-h-11" })}>
              Mandar por WhatsApp
            </a>
            <CopyButton text={share} label="Copiar texto" />
            <CopyButton text={url} label="Copiar enlace" />
          </div>
        </Panel>
      </div>

      <Panel title="Editar evento" className="mt-5">
        <EventForm
          eventId={event.id}
          canDelete={session.role === "ADMINISTRADOR"}
          initial={{
            title: event.title,
            kind: event.kind,
            summary: event.summary,
            description: event.description,
            startsAt: toLocalInput(event.startsAt),
            endsAt: toLocalInput(event.endsAt),
            place: event.place ?? "",
            imageUrl: event.imageUrl ?? "",
            capacity: event.capacity?.toString() ?? "",
            registrationOpen: event.registrationOpen,
            published: event.published,
            externalUrl: event.externalUrl ?? "",
          }}
        />
      </Panel>
    </div>
  );
}
