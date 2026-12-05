"use server";

import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth/guards";
import { PREFERENCE_COOKIE_OPTIONS } from "@/lib/cookieOptions";
import { parseViewing, VIEWING_COOKIE } from "@/lib/viewing";

export async function setViewing(value: string): Promise<void> {
  await requireUser();
  (await cookies()).set(VIEWING_COOKIE, parseViewing(value), PREFERENCE_COOKIE_OPTIONS);
}
