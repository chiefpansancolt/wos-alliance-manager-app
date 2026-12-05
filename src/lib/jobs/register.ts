import cron from "node-cron";
import { removeStaleRecords } from "./cleanup";

const CLEANUP_SCHEDULE = "17 * * * *";

declare global {
  var scheduledJobsRegistered: boolean | undefined;
}

async function runCleanup() {
  try {
    const { sessions, invites, resetLinks } = await removeStaleRecords();
    console.info(
      `[jobs] cleanup removed ${sessions} session(s), ${invites} invite(s), ${resetLinks} reset link(s)`,
    );
  } catch (error) {
    console.error("[jobs] cleanup failed", error);
  }
}

/**
 * Starts the in-process jobs. They run inside the server process, so each server runs its own copy.
 * The guard stops a second registration when the dev server reloads this module.
 */
export function registerJobs() {
  if (globalThis.scheduledJobsRegistered) return;
  globalThis.scheduledJobsRegistered = true;

  cron.schedule(CLEANUP_SCHEDULE, runCleanup);
  void runCleanup();
}
