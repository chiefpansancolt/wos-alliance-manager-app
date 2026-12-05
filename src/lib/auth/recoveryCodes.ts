import { createHash, randomBytes } from "node:crypto";

const CODE_COUNT = 10;

/** Lowercases and drops spaces and dashes, so "ABCD-1234 ef" matches "abcd1234ef". */
export function normalizeRecoveryCode(input: string): string {
  return input.toLowerCase().replace(/[\s-]/g, "");
}

export function hashRecoveryCode(input: string): string {
  return createHash("sha256").update(normalizeRecoveryCode(input)).digest("hex");
}

/** Ten codes of 80 random bits, shown as four groups of five hex characters. The database keeps only hashes. */
export function generateRecoveryCodes(): { codes: string[]; hashes: string[] } {
  const codes = Array.from({ length: CODE_COUNT }, () => {
    const hex = randomBytes(10).toString("hex");
    return hex.match(/.{5}/g)!.join("-");
  });
  return { codes, hashes: codes.map(hashRecoveryCode) };
}

/** A recovery code is 20 hex characters, or 12 for a code made before they were lengthened. A TOTP code is 6 digits. */
export function looksLikeRecoveryCode(input: string): boolean {
  return /^(?:[0-9a-f]{20}|[0-9a-f]{12})$/.test(normalizeRecoveryCode(input));
}
