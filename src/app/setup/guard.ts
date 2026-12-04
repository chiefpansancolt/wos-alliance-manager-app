import "server-only";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";
import { getSetupProgress } from "@/lib/setup/state";
import { isReachable, stepPath, type SetupStepKey } from "@/lib/setup/steps";

export async function requireSetupStep(page: SetupStepKey) {
  const progress = await getSetupProgress();
  if (progress === "complete") redirect("/");
  if (!isReachable(page, progress)) redirect(stepPath(progress));

  return { progress, user: await getCurrentUser() };
}

export async function requireAdminSetupStep(page: SetupStepKey) {
  const { progress, user } = await requireSetupStep(page);
  if (!user?.isSiteAdmin) redirect(stepPath("admin"));

  return { progress, user };
}
