import "server-only";
import { generateSecret, generateURI, verify } from "otplib";

const ISSUER = "Alliance Tracker";
const TOLERANCE_SECONDS = 30;

export function createTotpSecret(): string {
  return generateSecret();
}

export function totpKeyUri(secret: string, accountLabel: string): string {
  return generateURI({ issuer: ISSUER, label: accountLabel, secret });
}

/** Returns the matched time step, or null. Pass the last used step so a code works only once. */
export async function verifyTotpToken(
  secret: string,
  token: string,
  lastStep: number | null,
): Promise<number | null> {
  const result = await verify({
    secret,
    token,
    epochTolerance: TOLERANCE_SECONDS,
    ...(lastStep !== null && { afterTimeStep: lastStep }),
  });
  return result.valid && "timeStep" in result ? result.timeStep : null;
}
