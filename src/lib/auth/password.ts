import "server-only";
import * as argon2 from "argon2";

export function hashPassword(password: string): Promise<string> {
  return argon2.hash(password);
}
