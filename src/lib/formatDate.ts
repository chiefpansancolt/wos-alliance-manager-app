const UTC_TIMESTAMP = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: "UTC",
});

/** Times are always 24-hour UTC, whatever the viewer's settings are. */
export function formatUtcTimestamp(date: Date): string {
  return `${UTC_TIMESTAMP.format(date)} UTC`;
}
