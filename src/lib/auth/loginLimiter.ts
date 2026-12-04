import "server-only";
import { RateLimiterMemory } from "rate-limiter-flexible";

const MAX_FAILURES = 10;
const WINDOW_SECONDS = 15 * 60;

const limiter = new RateLimiterMemory({ points: MAX_FAILURES, duration: WINDOW_SECONDS });

export async function isLockedOut(identifier: string): Promise<boolean> {
  const state = await limiter.get(identifier);
  return state !== null && state.remainingPoints <= 0;
}

export async function recordFailedSignIn(identifier: string): Promise<void> {
  await limiter.consume(identifier).catch(() => undefined);
}

export async function clearFailedSignIns(identifier: string): Promise<void> {
  await limiter.delete(identifier);
}
