import "server-only";
import { prisma } from "@/lib/prisma";
import { nextStep, stepIndex, type SetupProgress, type SetupStepKey } from "./steps";

export type DatabaseStatus = "unreachable" | "needs-migration" | "ready";

export async function getDatabaseStatus(): Promise<DatabaseStatus> {
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    return "unreachable";
  }
  try {
    await prisma.site.findUnique({ where: { id: "site" } });
  } catch {
    return "needs-migration";
  }
  return "ready";
}

export async function getSetupProgress(): Promise<SetupProgress> {
  const site = await prisma.site.findUnique({ where: { id: "site" } });
  return site?.setupStep ?? "database";
}

export async function advanceSetup(completed: SetupStepKey, progress: SetupStepKey): Promise<void> {
  const next = nextStep(completed);
  if (stepIndex(next) <= stepIndex(progress)) return;
  await prisma.site.update({ where: { id: "site" }, data: { setupStep: next } });
}
