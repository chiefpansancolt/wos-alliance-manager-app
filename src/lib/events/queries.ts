import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";
import type { Viewing } from "@/lib/viewing";
import { REGULAR_PARTICIPATION, type EventScopeValue, type EventStatusValue } from "./labels";
import { rankSlots } from "./slots";

/** Chiefs an event applies to: everyone for a both-alliance event, otherwise one alliance. */
export function chiefsInScope(scope: EventScopeValue): Prisma.ChiefWhereInput {
  return scope === "both" ? {} : { alliance: scope };
}

function scopesVisibleTo(viewing: Viewing): EventScopeValue[] | null {
  return viewing === "both" ? null : [viewing, "both"];
}

export async function listEvents(status: EventStatusValue | null, viewing: Viewing) {
  const scopes = scopesVisibleTo(viewing);
  const events = await prisma.event.findMany({
    where: { ...(status && { status }), ...(scopes && { scope: { in: scopes } }) },
    orderBy: [{ createdAt: "desc" }, { id: "asc" }],
    include: { slots: { orderBy: { position: "asc" } } },
  });
  const eventIds = events.map((event) => event.id);

  const [chiefCounts, assigned, regular] = await Promise.all([
    prisma.chief.groupBy({ by: ["alliance"], _count: { _all: true } }),
    prisma.eventAssignment.groupBy({
      by: ["eventId"],
      where: { eventId: { in: eventIds }, slotId: { not: null } },
      _count: { _all: true },
    }),
    prisma.eventAssignment.groupBy({
      by: ["eventId"],
      where: { eventId: { in: eventIds }, participation: { in: REGULAR_PARTICIPATION } },
      _count: { _all: true },
    }),
  ]);

  const chiefsByAlliance = { main: 0, farm: 0 };
  for (const row of chiefCounts) chiefsByAlliance[row.alliance] = row._count._all;
  const eligibleFor = (scope: EventScopeValue) =>
    scope === "both" ? chiefsByAlliance.main + chiefsByAlliance.farm : chiefsByAlliance[scope];
  const countFor = (rows: typeof assigned, eventId: string) =>
    rows.find((row) => row.eventId === eventId)?._count._all ?? 0;

  return events.map((event) => ({
    id: event.id,
    name: event.name,
    scope: event.scope,
    status: event.status,
    slots: rankSlots(event.slots),
    assigned: countFor(assigned, event.id),
    eligible: eligibleFor(event.scope),
    regular: countFor(regular, event.id),
  }));
}

async function getEvent(id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  return prisma.event.findUnique({
    where: { id },
    include: { slots: { orderBy: { position: "asc" } } },
  });
}

/** An event with every chief it applies to and what each chief is linked to. */
export async function getEventWithChiefs(id: string) {
  const event = await getEvent(id);
  if (!event) return null;

  const [chiefs, assignments] = await Promise.all([
    prisma.chief.findMany({
      where: chiefsInScope(event.scope),
      orderBy: [{ name: "asc" }, { id: "asc" }],
      select: { id: true, name: true, alliance: true },
    }),
    prisma.eventAssignment.findMany({ where: { eventId: event.id } }),
  ]);
  const byChief = new Map(assignments.map((assignment) => [assignment.chiefId, assignment]));

  return {
    event,
    chiefs: chiefs.map((chief) => ({
      ...chief,
      slotId: byChief.get(chief.id)?.slotId ?? null,
      participation: byChief.get(chief.id)?.participation ?? null,
    })),
  };
}

export function listChiefEvents(chiefId: string) {
  return prisma.eventAssignment.findMany({
    where: { chiefId },
    orderBy: { event: { createdAt: "desc" } },
    include: { event: { select: { id: true, name: true, scope: true } }, slot: true },
  });
}
