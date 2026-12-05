import "server-only";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import type { AllianceKind, Prisma } from "@/generated/prisma/client";
import type { Viewing } from "@/lib/viewing";
import { ROSTER_PAGE_SIZE, type RosterFilters } from "./rosterQuery";

function allianceScope(filters: RosterFilters, viewing: Viewing): AllianceKind[] | null {
  const selected = filters.alliance.length > 0 ? filters.alliance : null;
  if (viewing === "both") return selected;
  return !selected || selected.includes(viewing) ? [viewing] : [];
}

function rosterWhere(filters: RosterFilters, viewing: Viewing): Prisma.ChiefWhereInput {
  const alliances = allianceScope(filters, viewing);
  return {
    ...(alliances && { alliance: { in: alliances } }),
    ...(filters.accountType.length > 0 && { accountType: { in: filters.accountType } }),
    ...(filters.rLevel.length > 0 && { rLevel: { in: filters.rLevel } }),
    ...(filters.status.length > 0 && { status: { in: filters.status } }),
    ...(filters.region.length > 0 && { region: { in: filters.region } }),
    furnaceLevel: { gte: filters.furnaceFrom, lte: filters.furnaceTo },
    power: {
      gte: filters.powerMin === undefined ? undefined : BigInt(filters.powerMin),
      lte: filters.powerMax === undefined ? undefined : BigInt(filters.powerMax),
    },
    ...(filters.q && {
      OR: [
        { name: { contains: filters.q, mode: "insensitive" } },
        { gameId: { contains: filters.q } },
      ],
    }),
  };
}

function rosterOrderBy({ sort, dir }: RosterFilters): Prisma.ChiefOrderByWithRelationInput[] {
  const primary: Prisma.ChiefOrderByWithRelationInput = { [sort]: dir };
  if (sort === "name") return [primary, { id: "asc" }];
  if (sort === "rLevel") return [primary, { power: "desc" }, { name: "asc" }, { id: "asc" }];
  return [primary, { name: "asc" }, { id: "asc" }];
}

export async function listRoster(filters: RosterFilters, viewing: Viewing) {
  const where = rosterWhere(filters, viewing);
  const scope: Prisma.ChiefWhereInput = viewing === "both" ? {} : { alliance: viewing };

  const [total, totalChiefs, mainAccounts, farmAccounts, activeChiefs] = await Promise.all([
    prisma.chief.count({ where }),
    prisma.chief.count({ where: scope }),
    prisma.chief.count({ where: { ...scope, accountType: "main" } }),
    prisma.chief.count({ where: { ...scope, accountType: "farm" } }),
    prisma.chief.count({ where: { ...scope, status: "active" } }),
  ]);

  const pageCount = Math.max(1, Math.ceil(total / ROSTER_PAGE_SIZE));
  const page = Math.min(filters.page, pageCount);
  const chiefs = await prisma.chief.findMany({
    where,
    orderBy: rosterOrderBy(filters),
    skip: (page - 1) * ROSTER_PAGE_SIZE,
    take: ROSTER_PAGE_SIZE,
    include: { mainChief: { select: { id: true, name: true } } },
  });

  return {
    rows: chiefs.map((chief) => ({ ...chief, power: Number(chief.power) })),
    total,
    page,
    pageCount,
    stats: { totalChiefs, mainAccounts, farmAccounts, activeChiefs },
  };
}

export async function getChief(id: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const chief = await prisma.chief.findUnique({
    where: { id },
    include: {
      mainChief: { select: { id: true, name: true } },
      farmAccounts: { select: { id: true, name: true, alliance: true }, orderBy: { name: "asc" } },
    },
  });
  return chief && { ...chief, power: Number(chief.power) };
}

export function listChiefNotes(chiefId: string) {
  return prisma.chiefNote.findMany({
    where: { chiefId },
    orderBy: { createdAt: "desc" },
    include: { author: { select: { displayName: true, rank: true } } },
  });
}

export function listMainChiefs(excludeId?: string) {
  return prisma.chief.findMany({
    where: { accountType: "main", ...(excludeId && { id: { not: excludeId } }) },
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
}

export async function listAllianceKinds(): Promise<AllianceKind[]> {
  const alliances = await prisma.alliance.findMany({ select: { kind: true } });
  return alliances.map((alliance) => alliance.kind);
}
