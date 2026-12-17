import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/ui";
import { requirePageSession } from "@/lib/session";

export default async function AdminAgentsPage() {
  await requirePageSession("ADMINISTRADOR");
  const agents = await prisma.agent.findMany({
    include: { office: true },
    orderBy: [{ isActive: "desc" }, { name: "asc" }],
  });

  return (
    <div className="max-w-2xl">
      <PageHeader title="Equipo y accesos" subtitle="Quién aparece en la web y quién puede entrar al panel.">
        <Link href="/admin/agents/new" className={buttonVariants({ className: "min-h-11" })}>+ Nuevo</Link>
      </PageHeader>

      <ul className="grid gap-3">
        {agents.map((agent) => (
          <li key={agent.id}>
            <Link href={`/admin/agents/${agent.id}`} className="flex items-center gap-3 rounded-card border border-line bg-white p-3 transition-colors hover:border-brand">
              <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-tint font-display text-lg text-brand-dark">
                {agent.photoUrl && !agent.isPlaceholderPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element -- miniatura interna del panel
                  <img src={agent.photoUrl} alt="" className="size-full object-cover" />
                ) : (
                  agent.name.split(" ").map((p) => p[0]).slice(0, 2).join("")
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-ink">{agent.name}</span>
                <span className="block truncate text-[13px] text-ink-soft">
                  {[agent.office?.name, agent.email].filter(Boolean).join(" · ") || "Sin datos de contacto"}
                </span>
                <span className="mt-1 flex flex-wrap gap-1.5">
                  <Badge variant="outline">{agent.role === "ADMINISTRADOR" ? "Administrador" : "Agente"}</Badge>
                  {!agent.isActive && <Badge variant="alert">Inactivo</Badge>}
                  {agent.isSample && <Badge variant="outline">Ejemplo: no se ve en la web</Badge>}
                </span>
              </span>
              <span aria-hidden="true" className="text-ink-soft">›</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
