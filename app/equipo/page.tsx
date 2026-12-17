import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { AgentCard } from "@/components/ui/agent-card";

export const metadata: Metadata = {
  title: "Nuestro equipo",
  description: "Conocé al equipo de De Paola Propiedades en Zona Norte.",
  alternates: { canonical: "/equipo" },
};

export default async function EquipoPage({
  searchParams,
}: {
  searchParams: Promise<{ zona?: string }>;
}) {
  const { zona } = await searchParams;

  const [agents, neighborhoods, teamSize] = await Promise.all([
    prisma.agent.findMany({
      where: {
        isActive: true,
        isSample: false,
        ...(zona ? { specializations: { some: { slug: zona } } } : {}),
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.neighborhood.findMany({ orderBy: { name: "asc" } }),
    prisma.agent.count({ where: { isActive: true, isSample: false } }),
  ]);

  return (
    <main className="mx-auto max-w-[1240px] px-6 py-10 sm:px-8">
      <span className="mb-3 block text-[11px] font-medium uppercase tracking-[0.12em] text-brand">Nuestro equipo</span>
      <h1 className="mb-3 text-[clamp(28px,3.4vw,40px)]">{teamSize > 1 ? "Un especialista por barrio" : "Quién te atiende"}</h1>
      <p className="mb-10 max-w-xl text-ink-soft">
        {teamSize > 1
          ? "Conocé al equipo de De Paola Propiedades y a qué zona de Zona Norte se dedica cada uno."
          : "Trato directo en De Paola Propiedades, del primer contacto al cierre."}
      </p>

      {/* Filtrar por zona solo tiene sentido con más de una persona. */}
      {teamSize > 1 && (
        <div className="mb-8 flex flex-wrap gap-2">
          <Link href="/equipo" className="rounded-full border border-line px-3 py-1 text-xs text-ink-soft hover:bg-brand-tint">
            Todas las zonas
          </Link>
          {neighborhoods.map((n) => (
            <Link key={n.id} href={`/equipo?zona=${n.slug}`} className="rounded-full border border-line px-3 py-1 text-xs text-ink-soft hover:bg-brand-tint">
              {n.name}
            </Link>
          ))}
        </div>
      )}

      {/* Con el equipo todavía chico (menos de 3 agentes activos), una
          grilla de 3-4 columnas deja la única card colgada a la izquierda
          con huecos vacíos al lado — se centra en fila en su lugar. Con 3
          o más queda la grilla pareja de siempre. */}
      {agents.length === 0 ? (
        <p className="py-16 text-center text-ink-soft">No hay agentes para esta zona todavía.</p>
      ) : agents.length >= 3 ? (
        <div className="grid gap-6 sm:grid-cols-3 lg:grid-cols-4">
          {agents.map((agent) => (
            <AgentCard
              key={agent.id}
              href={`/equipo/${agent.slug}`}
              name={agent.name}
              title={agent.title}
              photoUrl={agent.photoUrl}
              isPlaceholderPhoto={agent.isPlaceholderPhoto}
              isSample={agent.isSample}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-6">
          {agents.map((agent) => (
            <div key={agent.id} className="w-full max-w-[240px]">
              <AgentCard
                href={`/equipo/${agent.slug}`}
                name={agent.name}
                title={agent.title}
                photoUrl={agent.photoUrl}
                isPlaceholderPhoto={agent.isPlaceholderPhoto}
                isSample={agent.isSample}
              />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
