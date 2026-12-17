import Link from "next/link";
import { Prisma, PropertyStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, FilterChip, PageHeader } from "@/components/admin/ui";
import { PropertyRowActions } from "@/components/admin/property-row-actions";
import { formatPrice } from "@/lib/format";

const FILTERS: { key: string; label: string; status?: PropertyStatus[] }[] = [
  { key: "publicadas", label: "Publicadas", status: ["ACTIVA", "RESERVADA"] },
  { key: "cerradas", label: "Vendidas o alquiladas", status: ["VENDIDA", "ALQUILADA"] },
  { key: "pausadas", label: "Pausadas", status: ["PAUSADA"] },
  { key: "todas", label: "Todas" },
];

export default async function AdminPropertiesPage({ searchParams }: { searchParams: Promise<{ vista?: string; q?: string }> }) {
  const session = await getSession();
  const params = await searchParams;
  const filter = FILTERS.find((f) => f.key === params.vista) ?? FILTERS[0];
  const query = params.q?.trim() ?? "";

  const where: Prisma.PropertyWhereInput = {
    ...(session?.role === "AGENTE" ? { agentId: session.agentId } : {}),
    ...(query
      ? { OR: [{ title: { contains: query, mode: "insensitive" } }, { location: { address: { contains: query, mode: "insensitive" } } }] }
      : filter.status
        ? { status: { in: filter.status } }
        : {}),
  };

  const properties = await prisma.property.findMany({
    where,
    include: {
      location: { include: { neighborhood: true } },
      images: { orderBy: { order: "asc" }, take: 1 },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHeader title="Propiedades">
        <Link href="/admin/properties/import" className={buttonVariants({ variant: "outline", size: "sm", className: "min-h-11" })}>
          Importar CSV
        </Link>
        <Link href="/admin/properties/new" className={buttonVariants({ className: "min-h-11" })}>
          + Nueva
        </Link>
      </PageHeader>

      <form action="/admin/properties" className="mb-3">
        <input
          type="search"
          name="q"
          defaultValue={query}
          aria-label="Buscar propiedad"
          placeholder="Buscar por título o calle"
          className="min-h-11 w-full rounded-control border border-line bg-white px-3.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand-tint"
        />
      </form>
      {!query && (
        <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto [scrollbar-width:none] px-4 pb-1 sm:mx-0 sm:px-0">
          {FILTERS.map((f) => (
            <FilterChip key={f.key} href={`/admin/properties?vista=${f.key}`} active={f.key === filter.key}>
              {f.label}
            </FilterChip>
          ))}
        </div>
      )}

      {properties.length === 0 ? (
        <EmptyState title="No hay propiedades acá">Cargá la primera con el botón «+ Nueva».</EmptyState>
      ) : (
        <ul className="grid gap-3">
          {properties.map((property) => (
            <li key={property.id} className="flex gap-3 rounded-card border border-line bg-white p-3 sm:gap-4">
              <Link href={`/admin/properties/${property.id}`} className="size-20 shrink-0 overflow-hidden rounded-control bg-bg-alt sm:h-24 sm:w-32">
                {property.images[0] && (
                  // eslint-disable-next-line @next/next/no-img-element -- miniatura interna del panel
                  <img src={property.images[0].url} alt="" loading="lazy" className="size-full object-cover" />
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/properties/${property.id}`} className="block text-[15px] font-medium leading-snug text-ink hover:text-brand-dark">
                  {property.title}
                </Link>
                <p className="text-[13px]">
                  {property.location.neighborhood.name} · {formatPrice(property.price ? Number(property.price) : null, property.currency)}
                </p>
                <div className="my-1 flex flex-wrap gap-1.5">
                  {!property.images[0] && <Badge variant="alert">Sin fotos</Badge>}
                  {property.isSample && <Badge variant="outline">Ejemplo</Badge>}
                  {property.needsReview && <Badge variant="outline">A revisar</Badge>}
                </div>
                <PropertyRowActions id={property.id} status={property.status} isFeatured={property.isFeatured} title={property.title} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
