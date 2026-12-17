import { prisma } from "@/lib/prisma";
import { AgentForm } from "@/components/admin/agent-form";
import type { AgentFormInput } from "@/app/admin/(dashboard)/agents/actions";
import { requirePageSession } from "@/lib/session";

const EMPTY: AgentFormInput = {
  name: "",
  slug: "",
  title: "",
  bio: "",
  phone: "",
  whatsapp: "",
  email: "",
  officeId: "",
  role: "AGENTE",
  isActive: true,
  photoUrl: "",
  neighborhoodIds: [],
};

export default async function NewAgentPage() {
  await requirePageSession("ADMINISTRADOR");
  const [offices, zones] = await Promise.all([
    prisma.office.findMany({ orderBy: { name: "asc" } }),
    prisma.neighborhood.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="max-w-2xl rounded-card border border-line bg-white p-6">
      <h1 className="mb-6 text-2xl">Nuevo agente</h1>
      <AgentForm initial={EMPTY} officeOptions={offices.map((o) => ({ value: o.id, label: o.name }))} zoneOptions={zones.map((z) => ({ value: z.id, label: z.name }))} />
    </div>
  );
}
