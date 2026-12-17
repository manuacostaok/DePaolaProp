import { prisma } from "@/lib/prisma";
import { ManualLeadForm } from "@/components/admin/manual-lead-form";
import { PageHeader, Panel } from "@/components/admin/ui";
import { requirePageSession } from "@/lib/session";

export default async function NewLeadPage() {
  await requirePageSession();
  const neighborhoods = await prisma.neighborhood.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });
  return (
    <div className="max-w-2xl">
      <PageHeader title="Cargar consulta" subtitle="Para lo que llega por teléfono, Instagram o en la oficina." />
      <Panel>
        <ManualLeadForm neighborhoodOptions={neighborhoods.map((n) => ({ value: n.id, label: n.name }))} />
      </Panel>
    </div>
  );
}
