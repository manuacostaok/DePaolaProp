import Link from "next/link";
import type { Lead, Neighborhood } from "@prisma/client";
import { buttonVariants } from "@/components/ui/button";
import { StatusPill } from "@/components/admin/ui";
import { MarkContacted } from "@/components/admin/mark-contacted";
import { LEAD_TYPE_LABELS } from "@/lib/labels";
import { timeAgo } from "@/lib/dates";
import { whatsappLink } from "@/lib/phone";

type LeadWithContext = Lead & { neighborhood: Neighborhood | null; property: { title: string } | null };

const ABOUT: Record<Lead["type"], string> = {
  COMPRAR: "sobre tu búsqueda para comprar",
  ALQUILAR: "sobre tu búsqueda de alquiler",
  VENDER: "porque querés vender tu propiedad",
  TASAR: "por la tasación que pediste",
  INVERTIR: "sobre tu consulta de inversión",
};

export function greeting(lead: { contactName: string; type: Lead["type"]; property?: { title: string } | null }) {
  const about = lead.property ? `por "${lead.property.title}"` : ABOUT[lead.type];
  return `Hola ${lead.contactName.split(" ")[0]}, te escribo de De Paola Propiedades ${about}.`;
}

export function LeadCard({ lead }: { lead: LeadWithContext }) {
  return (
    <li className="py-3.5">
      <div className="flex items-start justify-between gap-3">
        <Link href={`/admin/leads/${lead.id}`} className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-medium text-ink">{lead.contactName}</span>
          <span className="block text-[13px] text-ink-soft">
            {LEAD_TYPE_LABELS[lead.type]}
            {lead.neighborhood ? ` · ${lead.neighborhood.name}` : ""} · {timeAgo(lead.createdAt)}
          </span>
          {lead.property && <span className="block truncate text-[13px] text-ink-soft">{lead.property.title}</span>}
        </Link>
        <StatusPill status={lead.status} />
      </div>
      <div className="mt-2.5 flex flex-wrap gap-2">
        {lead.contactPhone ? (
          <a
            href={whatsappLink(lead.contactPhone, greeting(lead))}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "whatsapp", size: "sm", className: "min-h-10" })}
          >
            WhatsApp
          </a>
        ) : lead.contactEmail ? (
          <a href={`mailto:${lead.contactEmail}`} className={buttonVariants({ size: "sm", className: "min-h-10" })}>
            Escribir email
          </a>
        ) : null}
        {lead.status === "NUEVO" && <MarkContacted leadId={lead.id} />}
      </div>
    </li>
  );
}
