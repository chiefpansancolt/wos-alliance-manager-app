import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import english from "./messages/en.json";
import { BASE_LOCALE, SUPPORTED_LOCALES, type Locale } from "./locales";
import { mergeOverEnglish } from "./merge";

type Tree = { [key: string]: string | Tree };

function leaves(tree: Tree, path: string[] = []): [string, string][] {
  return Object.entries(tree).flatMap(([key, value]) =>
    typeof value === "string"
      ? [[[...path, key].join("."), value] as [string, string]]
      : leaves(value, [...path, key]),
  );
}

async function catalogOf(locale: Locale): Promise<Tree> {
  const own = (await import(`./messages/${locale}.json`)).default as Tree;
  const baseLocale = BASE_LOCALE[locale];
  if (!baseLocale) return own;
  const base = (await import(`./messages/${baseLocale}.json`)).default as Tree;
  return mergeOverEnglish(base, own);
}

const NUMERIC_NAMES = new Set([
  "count",
  "hours",
  "alliances",
  "from",
  "to",
  "total",
  "number",
  "min",
  "max",
  "votes",
]);

function sampleValues(text: string) {
  const values: Record<string, unknown> = {
    strong: (chunks: unknown) => String(chunks),
    link: (chunks: unknown) => String(chunks),
  };
  for (const [, name] of text.matchAll(/\{(\w+)[,}]/g)) {
    values[name] = NUMERIC_NAMES.has(name) ? 2 : "x";
  }
  return values;
}

const englishLeaves = leaves(english);

describe.each(SUPPORTED_LOCALES.filter((locale) => locale !== "en"))("catalog %s", (locale) => {
  it("has the same keys as English", async () => {
    const own = await catalogOf(locale);
    expect(
      leaves(own)
        .map(([key]) => key)
        .sort(),
    ).toEqual(englishLeaves.map(([key]) => key).sort());
  });

  it("formats every message", async () => {
    const messages = (await catalogOf(locale)) as typeof english;
    const t = createTranslator({
      locale,
      messages,
      onError: (error) => {
        throw error;
      },
    });
    for (const [key, text] of englishLeaves) {
      const format = () =>
        (t.rich as (key: string, values: Record<string, unknown>) => unknown)(
          key,
          sampleValues(text),
        );
      expect(format, `${locale}: ${key}`).not.toThrow();
    }
  });
});
