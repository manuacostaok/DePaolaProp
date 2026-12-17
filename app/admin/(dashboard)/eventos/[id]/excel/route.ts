import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { csvResponse } from "@/lib/csv-export";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) return new Response("No autorizado", { status: 401 });
  const { id } = await params;
  const event = await prisma.event.findUnique({ where: { id }, include: { registrations: { orderBy: { createdAt: "asc" } } } });
  if (!event) return new Response("No encontrado", { status: 404 });

  return csvResponse(
    `anotados-${event.slug}.csv`,
    ["Nombre", "Teléfono", "Email", "Acompañantes", "Comentario", "Llegó", "Ganó"],
    event.registrations.map((r) => [r.name, r.phone, r.email, r.companions, r.note, r.attended ? "Sí" : "", r.isWinner ? "Sí" : ""]),
  );
}
