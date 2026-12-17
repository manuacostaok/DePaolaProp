import Link from "next/link";
import { EventForm } from "@/components/admin/event-form";
import { PageHeader, Panel } from "@/components/admin/ui";
import { requirePageSession } from "@/lib/session";

export default async function NewEventPage() {
  await requirePageSession();
  return (
    <div className="max-w-3xl">
      <Link href="/admin/eventos" className="mb-3 inline-flex min-h-10 items-center text-sm text-ink-soft">← Eventos</Link>
      <PageHeader title="Nuevo evento" />
      <Panel>
        <EventForm
          eventId={null}
          initial={{ title: "", kind: "EVENTO", summary: "", description: "", startsAt: "", endsAt: "", place: "Av. Laprida 3731, Villa Martelli", imageUrl: "", capacity: "", registrationOpen: true, published: false, externalUrl: "" }}
        />
      </Panel>
    </div>
  );
}
