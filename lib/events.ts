import "server-only";
import { prisma } from "@/lib/prisma";
import { startOfToday } from "@/lib/dates";

export function getUpcomingEvents(take?: number) {
  return prisma.event.findMany({
    where: { published: true, startsAt: { gte: startOfToday() } },
    orderBy: { startsAt: "asc" },
    take,
  });
}

export function getPastEvents(take = 6) {
  return prisma.event.findMany({
    where: { published: true, startsAt: { lt: startOfToday() } },
    orderBy: { startsAt: "desc" },
    take,
  });
}
