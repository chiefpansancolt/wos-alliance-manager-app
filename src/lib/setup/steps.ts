export const SETUP_STEPS = [
  { key: "database", label: "Database", path: "/setup" },
  { key: "admin", label: "Admin account", path: "/setup/admin" },
  { key: "alliances", label: "Alliances", path: "/setup/alliances" },
  { key: "email", label: "Email", path: "/setup/email" },
  { key: "finish", label: "Finish", path: "/setup/finish" },
] as const;

export type SetupStepKey = (typeof SETUP_STEPS)[number]["key"];
export type SetupProgress = SetupStepKey | "complete";

export function stepIndex(step: SetupProgress): number {
  return step === "complete" ? SETUP_STEPS.length : SETUP_STEPS.findIndex((s) => s.key === step);
}

export function stepPath(step: SetupStepKey): string {
  return SETUP_STEPS[stepIndex(step)].path;
}

export function nextStep(step: SetupStepKey): SetupProgress {
  return SETUP_STEPS[stepIndex(step) + 1]?.key ?? "complete";
}

export function isReachable(requested: SetupStepKey, progress: SetupProgress): boolean {
  return stepIndex(requested) <= stepIndex(progress);
}
