import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { PageHeader, Panel } from "@/components/admin/ui";
import { buttonVariants } from "@/components/ui/button";
import { PropertyForm } from "@/components/admin/property-form";
import type { PropertyFormInput } from "@/app/admin/(dashboard)/properties/actions";
import { requirePageSession } from "@/lib/session";
import { MatchingLeads } from "@/components/admin/matching-leads";

export default async function EditPropertyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ creada?: string }>;
}) {
  const session = await requirePageSession();
  const { id } = await params;
  const { creada } = await searchParams;

  const [property, neighborhoods, agents, offices] = await Promise.all([
    prisma.property.findUnique({
      where: { id },
      include: { location: { include: { neighborhood: true } }, images: { orderBy: { order: "asc" } }, features: true },
    }),
    prisma.neighborhood.findMany({ orderBy: { name: "asc" } }),
    prisma.agent.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.office.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!property) notFound();

  const initial: PropertyFormInput = {
    title: property.title,
    slug: property.slug,
    description: property.description,
    operationType: property.operationType,
    propertyType: property.propertyType,
    condition: property.condition ?? "",
    status: property.status,
    price: property.price?.toString() ?? "",
    currency: property.currency ?? "",
    coveredArea: property.coveredArea?.toString() ?? "",
    totalArea: property.totalArea?.toString() ?? "",
    rooms: property.rooms?.toString() ?? "",
    bedrooms: property.bedrooms?.toString() ?? "",
    bathrooms: property.bathrooms?.toString() ?? "",
    hasGarage: property.hasGarage,
    isFeatured: property.isFeatured,
    isSample: property.isSample,
    needsReview: property.needsReview,
    neighborhoodId: property.location.neighborhoodId,
    address: property.location.address ?? "",
    agentId: property.agentId,
    officeId: property.officeId ?? "",
    imageUrls: property.images.map((img) => img.url).join("\n"),
    featureLabels: property.features.map((f) => f.label).join(", "),
  };

  return (
    <div className="max-w-3xl">
      <Link href="/admin/properties" className="mb-3 inline-flex min-h-10 items-center text-sm text-ink-soft">← Propiedades</Link>
      <PageHeader title="Editar propiedad" subtitle={property.title}>
        <Link href={`/propiedades/${property.slug}`} className={buttonVariants({ variant: "outline", size: "sm", className: "min-h-10" })}>Ver en la web</Link>
        <Link href={`/admin/properties/${property.id}/compartir`} className={buttonVariants({ size: "sm", className: "min-h-10" })}>Compartir</Link>
      </PageHeader>
      {creada && (
        <p role="status" className="mb-4 rounded-card border border-success/40 bg-success/10 px-4 py-3 text-sm text-ink">
          Publicada. Tocá <strong>Compartir</strong> para sacar el texto de Instagram y el cartel con QR.
        </p>
      )}
      {property.status === "ACTIVA" && (
        <MatchingLeads
          agentId={session.role === "AGENTE" ? session.agentId : undefined}
          open={Boolean(creada)}
          property={{
            id: property.id,
            title: property.title,
            slug: property.slug,
            operationType: property.operationType,
            propertyType: property.propertyType,
            neighborhoodId: property.location.neighborhoodId,
            zoneName: property.location.neighborhood.name,
            rooms: property.rooms,
            price: property.price?.toNumber() ?? null,
            currency: property.currency,
          }}
        />
      )}
      <Panel>
      <PropertyForm
        propertyId={property.id}
        initial={initial}
        neighborhoodOptions={neighborhoods.map((n) => ({ value: n.id, label: n.name }))}
        agentOptions={agents.map((a) => ({ value: a.id, label: a.name }))}
        officeOptions={offices.map((o) => ({ value: o.id, label: o.name }))}
      />
      </Panel>
    </div>
  );
}
