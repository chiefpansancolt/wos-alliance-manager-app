"use server";

import { cookies } from "next/headers";
import { requireUser } from "@/lib/auth/guards";
import { parseViewing, VIEWING_COOKIE } from "@/lib/viewing";

export async function setViewing(value: string): Promise<void> {
  await requireUser();
  (await cookies()).set(VIEWING_COOKIE, parseViewing(value), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
}
