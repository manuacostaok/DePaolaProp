import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { LeadDetailForm } from "@/components/admin/lead-detail-form";
import { PageHeader, Panel, StatusPill } from "@/components/admin/ui";
import { greeting } from "@/components/admin/lead-card";
import { buttonVariants } from "@/components/ui/button";
import { LEAD_FIELD_LABELS, LEAD_SOURCE_LABELS, LEAD_TYPE_LABELS } from "@/lib/labels";
import { PROPERTY_TYPE_LABELS } from "@/lib/property-options";
import { formatDayTime, timeAgo, toLocalInput } from "@/lib/dates";
import { whatsappLink } from "@/lib/phone";

function readable(key: string, value: unknown) {
  if (typeof value === "boolean") return value ? "Sí" : "No";
  if (key === "propertyType") return PROPERTY_TYPE_LABELS[value as keyof typeof PROPERTY_TYPE_LABELS] ?? String(value);
  const text = String(value).replaceAll("_", " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export default async function AdminLeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = (await getSession())!;

  const lead = await prisma.lead.findFirst({
    where: { id, ...(session.role === "AGENTE" ? { agentId: session.agentId } : {}) },
    include: { neighborhood: true, property: true, development: true, valuationRequest: true, appointment: true },
  });
  if (!lead) notFound();

  const agents = await prisma.agent.findMany({ where: { isActive: true }, select: { id: true, name: true }, orderBy: { name: "asc" } });
  const fields = Object.entries((lead.filtersJson ?? {}) as Record<string, unknown>).filter(([, v]) => v !== "" && v != null);
  const hello = greeting(lead);
  const templates = [
    { label: "Saludar", text: hello },
    { label: "Coordinar visita", text: `${hello} ¿Qué día y horario te queda bien para una visita?` },
    { label: "Pedir más datos", text: `${hello} Para buscarte algo a medida, ¿me contás zona, presupuesto y para cuándo lo necesitás?` },
  ];
  const appointment = lead.appointment;

  return (
    <div>
      <Link href="/admin/leads" className="mb-3 inline-flex min-h-10 items-center text-sm text-ink-soft">← Consultas</Link>
      <PageHeader title={lead.contactName} subtitle={`${LEAD_TYPE_LABELS[lead.type]} · ${LEAD_SOURCE_LABELS[lead.source] ?? lead.source} · ${timeAgo(lead.createdAt)}`}>
        <StatusPill status={lead.status} />
      </PageHeader>

      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="flex flex-col gap-5">
          {lead.contactPhone && (
            <Panel title="Escribirle por WhatsApp">
              <p className="mb-3 text-sm">{lead.contactPhone}. El mensaje se abre armado y lo podés editar antes de mandarlo.</p>
              <div className="flex flex-wrap gap-2">
                {templates.map((t) => (
                  <a key={t.label} href={whatsappLink(lead.contactPhone!, t.text)} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "whatsapp", size: "sm", className: "min-h-10" })}>
                    {t.label}
                  </a>
                ))}
                <a href={`tel:${lead.contactPhone}`} className={buttonVariants({ variant: "outline", size: "sm", className: "min-h-10" })}>Llamar</a>
              </div>
            </Panel>
          )}

          <Panel title="Lo que pidió">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-3 text-sm sm:grid-cols-2">
              {lead.contactEmail && (
                <Item label="Email"><a className="text-brand underline" href={`mailto:${lead.contactEmail}`}>{lead.contactEmail}</a></Item>
              )}
              {lead.neighborhood && <Item label="Zona">{lead.neighborhood.name}</Item>}
              {lead.property && (
                <Item label="Propiedad"><Link className="text-brand underline" href={`/propiedades/${lead.property.slug}`}>{lead.property.title}</Link></Item>
              )}
              {lead.development && <Item label="Emprendimiento">{lead.development.name}</Item>}
              {fields.map(([key, value]) => (
                <Item key={key} label={LEAD_FIELD_LABELS[key] ?? key}>{readable(key, value)}</Item>
              ))}
            </dl>
            {lead.message && <p className="mt-4 rounded-control bg-bg-alt p-3 text-sm text-ink">{lead.message}</p>}
            {lead.valuationRequest && (
              <p className="mt-4 rounded-control bg-brand-tint p-3 text-sm text-brand-dark">
                {lead.valuationRequest.hasEnoughComparables
                  ? `La web le mostró un rango de USD ${lead.valuationRequest.estimatedMin} a USD ${lead.valuationRequest.estimatedMax}.`
                  : "Sin comparables suficientes: necesita tasación presencial."}
              </p>
            )}
            {appointment?.preferredDate && (
              <p className="mt-4 text-sm text-ink">
                Visita: <strong className="font-medium">{formatDayTime(appointment.preferredDate)}</strong>
              </p>
            )}
          </Panel>
        </div>

        <Panel title="Seguimiento" className="h-fit">
          <LeadDetailForm
            key={appointment?.preferredDate?.toISOString() ?? "sin-visita"}
            leadId={lead.id}
            status={lead.status}
            agentId={lead.agentId}
            internalNotes={lead.internalNotes ?? ""}
            agentOptions={agents.map((a) => ({ value: a.id, label: a.name }))}
            visit={appointment?.preferredDate ? { when: toLocalInput(appointment.preferredDate), confirmed: appointment.confirmed } : null}
          />
        </Panel>
      </div>
    </div>
  );
}

function Item({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}
