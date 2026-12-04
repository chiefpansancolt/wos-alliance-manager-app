export const THEMES = ["system", "light", "dark"] as const;
export const DATE_FORMATS = ["iso", "us", "eu"] as const;
export const NUMBER_FORMATS = ["comma", "dot", "space"] as const;

export type Theme = (typeof THEMES)[number];
export type DateFormat = (typeof DATE_FORMATS)[number];
export type NumberFormat = (typeof NUMBER_FORMATS)[number];

export interface Preferences {
  theme: Theme;
  dateFormat: DateFormat;
  numberFormat: NumberFormat;
}

export const DEFAULT_PREFERENCES: Preferences = {
  theme: "system",
  dateFormat: "iso",
  numberFormat: "comma",
};

export const THEME_LABELS: Record<Theme, string> = {
  system: "Match my device",
  light: "Light",
  dark: "Dark",
};

export const DATE_FORMAT_LABELS: Record<DateFormat, string> = {
  iso: "YYYY-MM-DD (2026-12-04)",
  us: "MM/DD/YYYY (12/04/2026)",
  eu: "DD/MM/YYYY (04/12/2026)",
};

export const NUMBER_FORMAT_LABELS: Record<NumberFormat, string> = {
  comma: "1,234.56",
  dot: "1.234,56",
  space: "1 234,56",
};

/** The preferences cookie lets pages format dates and numbers without a database read. */
export const PREFERENCES_COOKIE = "wos_prefs";

export function serializePreferences(preferences: Preferences): string {
  return [preferences.theme, preferences.dateFormat, preferences.numberFormat].join(".");
}

function pick<T extends string>(value: string | undefined, allowed: readonly T[], fallback: T): T {
  return allowed.find((option) => option === value) ?? fallback;
}

export function parsePreferences(value: string | undefined): Preferences {
  const [theme, dateFormat, numberFormat] = (value ?? "").split(".");
  return {
    theme: pick(theme, THEMES, DEFAULT_PREFERENCES.theme),
    dateFormat: pick(dateFormat, DATE_FORMATS, DEFAULT_PREFERENCES.dateFormat),
    numberFormat: pick(numberFormat, NUMBER_FORMATS, DEFAULT_PREFERENCES.numberFormat),
  };
}

export function decimalSeparator(format: NumberFormat): "." | "," {
  return format === "comma" ? "." : ",";
}
