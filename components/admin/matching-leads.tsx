import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { matchReasons, SEEKER_TYPES, type MatchProperty } from "@/lib/matching";
import { buttonVariants } from "@/components/ui/button";
import { LEAD_TYPE_LABELS } from "@/lib/labels";
import { SITE_URL } from "@/lib/site-url";
import { timeAgo } from "@/lib/dates";
import { whatsappLink } from "@/lib/phone";

interface Props {
  property: MatchProperty & { title: string; slug: string; zoneName: string };
  /** Un agente solo ve sus consultas; el administrador, todas. */
  agentId?: string;
  open?: boolean;
}

export async function MatchingLeads({ property, agentId, open }: Props) {
  const leads = await prisma.lead.findMany({
    where: {
      type: { in: [...SEEKER_TYPES[property.operationType]] },
      status: { not: "CERRADO" },
      ...(agentId ? { agentId } : {}),
    },
    orderBy: { createdAt: "desc" },
    take: 300,
    include: {
      property: { select: { id: true, operationType: true, propertyType: true, location: { select: { neighborhoodId: true } } } },
    },
  });

  const matches = leads
    .map((lead) => {
      const asked = lead.property && { ...lead.property, neighborhoodId: lead.property.location.neighborhoodId };
      const reasons = matchReasons({ neighborhoodId: lead.neighborhoodId, filtersJson: lead.filtersJson, property: asked }, property);
      return reasons && { lead, reasons };
    })
    .filter((m) => m !== null)
    .sort((a, b) => b.reasons.length - a.reasons.length)
    .slice(0, 10);

  if (matches.length === 0) return null;

  const url = `${SITE_URL}/propiedades/${property.slug}`;
  const message = (name: string) =>
    `Hola ${name.split(" ")[0]}, te escribo de De Paola Propiedades. Tenemos algo que puede interesarte: "${property.title}", en ${property.zoneName}. Mirala acá: ${url}`;

  return (
    <details open={open} className="mb-5 rounded-card border border-brand/30 bg-brand-tint/40">
      <summary className="flex min-h-12 cursor-pointer items-center px-4 text-[15px] font-medium text-brand-dark sm:px-5">
        {matches.length === 1 ? "1 persona busca algo así" : `${matches.length} personas buscan algo así`}
      </summary>
      <ul className="divide-y divide-line border-t border-line bg-white px-4 sm:px-5">
        {matches.map(({ lead, reasons }) => (
          <li key={lead.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
            <Link href={`/admin/leads/${lead.id}`} className="min-w-0 flex-1 basis-56">
              <span className="block truncate text-[15px] font-medium text-ink">{lead.contactName}</span>
              <span className="block text-[13px] text-ink-soft">
                {LEAD_TYPE_LABELS[lead.type]} · {timeAgo(lead.createdAt)} · {reasons.join(" · ")}
              </span>
            </Link>
            {lead.contactPhone ? (
              <a
                href={whatsappLink(lead.contactPhone, message(lead.contactName))}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: "whatsapp", size: "sm", className: "min-h-11" })}
              >
                Avisar por WhatsApp
              </a>
            ) : lead.contactEmail ? (
              <a
                href={`mailto:${lead.contactEmail}?subject=${encodeURIComponent(property.title)}&body=${encodeURIComponent(message(lead.contactName))}`}
                className={buttonVariants({ size: "sm", className: "min-h-11" })}
              >
                Avisar por email
              </a>
            ) : null}
          </li>
        ))}
      </ul>
    </details>
  );
}
