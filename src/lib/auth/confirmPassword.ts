import "server-only";
import { clearFailedSignIns, isLockedOut, recordFailedSignIn } from "./loginLimiter";
import { verifyPassword } from "./password";

export type PasswordCheck = "ok" | "wrong" | "locked";

/** Re-checks a signed-in person's password for sensitive changes, with the same lockout as sign-in. */
export async function confirmPassword(
  user: { id: string; passwordHash: string },
  password: string,
): Promise<PasswordCheck> {
  const key = `confirm:${user.id}`;
  if (await isLockedOut(key)) return "locked";
  if (!(await verifyPassword(user.passwordHash, password))) {
    await recordFailedSignIn(key);
    return "wrong";
  }
  await clearFailedSignIns(key);
  return "ok";
}
