export const SUPPORTED_LOCALES = [
  "en",
  "ar",
  "es",
  "es-419",
  "fr",
  "de",
  "it",
  "pt-BR",
  "pt-PT",
  "ru",
  "zh-CN",
  "zh-TW",
  "ja",
  "ko",
  "tr",
  "vi",
  "th",
  "id",
  "ms",
] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

/** Each language is named in itself, so a person can find theirs without reading the current one. */
export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: "English",
  ar: "العربية",
  es: "Español (España)",
  "es-419": "Español (Latinoamérica)",
  fr: "Français",
  de: "Deutsch",
  it: "Italiano",
  "pt-BR": "Português (Brasil)",
  "pt-PT": "Português (Portugal)",
  ru: "Русский",
  "zh-CN": "简体中文",
  "zh-TW": "繁體中文",
  ja: "日本語",
  ko: "한국어",
  tr: "Türkçe",
  vi: "Tiếng Việt",
  th: "ไทย",
  id: "Bahasa Indonesia",
  ms: "Bahasa Melayu",
};

/** A regional catalog that only holds its differences reads over this language before English. */
export const BASE_LOCALE: Partial<Record<Locale, Locale>> = { "es-419": "es" };

export const LOCALE_COOKIE = "wos_locale";

export function isSupportedLocale(value: unknown): value is Locale {
  return SUPPORTED_LOCALES.some((locale) => locale === value);
}

export function localeOf(value: string): Locale {
  return isSupportedLocale(value) ? value : DEFAULT_LOCALE;
}

export function directionOf(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

/** Picks the best supported language from an Accept-Language header, for visitors with no saved choice. */
export function matchAcceptLanguage(header: string | null): Locale {
  const wanted = (header ?? "")
    .split(",")
    .map((part) => part.split(";")[0].trim().toLowerCase())
    .filter(Boolean);
  for (const tag of wanted) {
    const exact = SUPPORTED_LOCALES.find((locale) => locale.toLowerCase() === tag);
    if (exact) return exact;
    const base = tag.split("-")[0];
    if (base === "pt") return "pt-BR";
    if (base === "zh") return tag.includes("tw") || tag.includes("hant") ? "zh-TW" : "zh-CN";
    if (base === "es") return tag === "es" || tag === "es-es" ? "es" : "es-419";
    const sameBase = SUPPORTED_LOCALES.find((locale) => locale === base);
    if (sameBase) return sameBase;
  }
  return DEFAULT_LOCALE;
}
