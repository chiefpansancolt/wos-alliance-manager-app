import type { DateFormat } from "./preferences";

const pad = (value: number) => String(value).padStart(2, "0");

/** Times are always 24-hour UTC. Only the order of the date parts follows the person's setting. */
export function formatUtcTimestamp(date: Date, format: DateFormat = "iso"): string {
  const year = date.getUTCFullYear();
  const month = pad(date.getUTCMonth() + 1);
  const day = pad(date.getUTCDate());
  const time = `${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())}`;

  const dateText =
    format === "us"
      ? `${month}/${day}/${year}`
      : format === "eu"
        ? `${day}/${month}/${year}`
        : `${year}-${month}-${day}`;
  return `${dateText} ${time} UTC`;
}
