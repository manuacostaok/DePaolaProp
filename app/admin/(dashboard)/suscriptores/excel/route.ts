import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { csvResponse } from "@/lib/csv-export";

export async function GET() {
  if ((await getSession())?.role !== "ADMINISTRADOR") return new Response("No autorizado", { status: 401 });
  const subscribers = await prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: "desc" } });
  return csvResponse(
    "suscriptores.csv",
    ["Email", "Interés", "Alta"],
    subscribers.map((s) => [s.email, s.segment, s.createdAt.toISOString().slice(0, 10)]),
  );
}
