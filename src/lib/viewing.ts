import "server-only";
import { cookies } from "next/headers";

export const VIEWING_COOKIE = "viewing";

export type Viewing = "both" | "main" | "farm";

export function parseViewing(value: string | undefined): Viewing {
  return value === "main" || value === "farm" ? value : "both";
}

export async function getViewing(hasFarmAlliance: boolean): Promise<Viewing> {
  if (!hasFarmAlliance) return "both";
  return parseViewing((await cookies()).get(VIEWING_COOKIE)?.value);
}
