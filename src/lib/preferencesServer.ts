import "server-only";
import { cookies } from "next/headers";
import { LOCALE_COOKIE, type Locale } from "@/i18n/locales";
import {
  PREFERENCES_COOKIE,
  parsePreferences,
  serializePreferences,
  type Preferences,
} from "./preferences";

export async function readPreferences(): Promise<Preferences> {
  return parsePreferences((await cookies()).get(PREFERENCES_COOKIE)?.value);
}

export async function writePreferencesCookie(preferences: Preferences): Promise<void> {
  (await cookies()).set(PREFERENCES_COOKIE, serializePreferences(preferences), {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
}

export async function writeLocaleCookie(locale: Locale): Promise<void> {
  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 365,
  });
}
