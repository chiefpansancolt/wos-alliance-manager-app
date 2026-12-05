import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import english from "./messages/en.json";
import {
  BASE_LOCALE,
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isSupportedLocale,
  matchAcceptLanguage,
  type Locale,
} from "./locales";
import { mergeOverEnglish } from "./merge";

async function resolveLocale(): Promise<Locale> {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isSupportedLocale(saved)) return saved;
  return matchAcceptLanguage((await headers()).get("accept-language"));
}

async function loadCatalog(locale: Locale) {
  return import(`./messages/${locale}.json`).then(
    (module) => module.default,
    () => ({}),
  );
}

export default getRequestConfig(async () => {
  const locale = await resolveLocale();
  if (locale === DEFAULT_LOCALE) return { locale, messages: english };
  const base = BASE_LOCALE[locale];
  const withBase = base ? mergeOverEnglish(english, await loadCatalog(base)) : english;
  return { locale, messages: mergeOverEnglish(withBase, await loadCatalog(locale)) };
});
