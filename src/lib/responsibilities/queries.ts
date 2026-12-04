import "server-only";
import { prisma } from "@/lib/prisma";
import { LEADER_LEVELS, compareLeaders } from "./leaders";

const LEADER_WHERE = { rLevel: { in: [...LEADER_LEVELS] } };

export async function listLeaders() {
  const leaders = await prisma.chief.findMany({
    where: LEADER_WHERE,
    select: { id: true, name: true, rLevel: true },
  });
  return leaders.sort(compareLeaders);
}

export async function listResponsibilities() {
  const rows = await prisma.responsibility.findMany({
    orderBy: { name: "asc" },
    include: {
      assignments: { include: { chief: { select: { id: true, name: true, rLevel: true } } } },
    },
  });
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    leaders: row.assignments.map((assignment) => assignment.chief).sort(compareLeaders),
  }));
}

export function leaderIds(ids: string[]) {
  return prisma.chief.findMany({
    where: { ...LEADER_WHERE, id: { in: ids } },
    select: { id: true },
  });
}

export async function listResponsibilitiesForChief(chiefId: string) {
  const rows = await prisma.responsibility.findMany({
    orderBy: { name: "asc" },
    include: { assignments: { where: { chiefId }, select: { chiefId: true } } },
  });
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    assigned: row.assignments.length > 0,
  }));
}
