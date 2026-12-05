/** Common time zones, ordered by their standard offset from UTC. A chief's region is one of these. */
export const TIME_ZONES = [
  "Pacific/Honolulu",
  "America/Anchorage",
  "America/Los_Angeles",
  "America/Phoenix",
  "America/Denver",
  "America/Chicago",
  "America/Mexico_City",
  "America/New_York",
  "America/Bogota",
  "America/Lima",
  "America/Caracas",
  "America/Halifax",
  "America/Santiago",
  "America/St_Johns",
  "America/Sao_Paulo",
  "America/Argentina/Buenos_Aires",
  "Atlantic/Azores",
  "Etc/UTC",
  "Europe/London",
  "Europe/Lisbon",
  "Africa/Casablanca",
  "Africa/Lagos",
  "Europe/Paris",
  "Europe/Athens",
  "Africa/Cairo",
  "Africa/Johannesburg",
  "Europe/Istanbul",
  "Europe/Moscow",
  "Asia/Riyadh",
  "Asia/Tehran",
  "Asia/Dubai",
  "Asia/Karachi",
  "Asia/Kolkata",
  "Asia/Dhaka",
  "Asia/Bangkok",
  "Asia/Jakarta",
  "Asia/Shanghai",
  "Asia/Singapore",
  "Asia/Manila",
  "Asia/Taipei",
  "Asia/Hong_Kong",
  "Australia/Perth",
  "Asia/Seoul",
  "Asia/Tokyo",
  "Australia/Adelaide",
  "Australia/Brisbane",
  "Australia/Sydney",
  "Pacific/Auckland",
] as const;

export type TimeZoneId = (typeof TIME_ZONES)[number];

export const DEFAULT_TIME_ZONE: TimeZoneId = "America/New_York";

function partOf(parts: Intl.DateTimeFormatPart[]) {
  return parts.find((part) => part.type === "timeZoneName")?.value ?? "";
}

function offsetText(zone: string, now: Date): string {
  const parts = new Intl.DateTimeFormat("en", { timeZone: zone, timeZoneName: "longOffset" });
  const offset = partOf(parts.formatToParts(now)).replace("GMT", "UTC");
  return offset === "" ? "UTC" : offset;
}

function cityOf(zone: string): string {
  return (zone.split("/").pop() ?? zone).replaceAll("_", " ");
}

/**
 * The name shown in lists, such as "(UTC-05:00) Eastern Time (New York)". The offset follows
 * daylight saving, and the zone name comes from the viewer's language.
 */
export function timeZoneLabel(zone: string, locale: string, now: Date = new Date()): string {
  const offset = offsetText(zone, now);
  if (zone === "Etc/UTC") return `(UTC) ${nameOf(zone, locale, "long", now)}`;
  return `(${offset}) ${nameOf(zone, locale, "longGeneric", now)} (${cityOf(zone)})`;
}

function nameOf(zone: string, locale: string, style: "long" | "longGeneric", now: Date): string {
  const format = new Intl.DateTimeFormat(locale, { timeZone: zone, timeZoneName: style });
  return partOf(format.formatToParts(now));
}
