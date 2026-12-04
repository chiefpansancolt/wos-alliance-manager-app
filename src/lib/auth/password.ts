import "server-only";
import * as argon2 from "argon2";

export function hashPassword(password: string): Promise<string> {
  return argon2.hash(password);
}

export function verifyPassword(hash: string, password: string): Promise<boolean> {
  return argon2.verify(hash, password);
}

let missingUserHash: Promise<string> | undefined;

/** Spends the same time as a real check, so response time does not reveal whether a user exists. */
export async function verifyAgainstMissingUser(password: string): Promise<void> {
  missingUserHash ??= argon2.hash("no-such-user");
  await argon2.verify(await missingUserHash, password);
}
