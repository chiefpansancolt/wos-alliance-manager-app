import { z } from "zod";
import { EVENT_SCOPES, PARTICIPATION_LEVELS } from "./labels";
import { formatTimeOfDay, parseTimeOfDay } from "./time";

const MAX_VOTES = 1_000_000;

interface SlotInput {
  id?: string;
  minutes: number;
  votes: number | null;
}

export const eventNameSchema = z
  .string()
  .trim()
  .min(1, "Event name is required")
  .max(60, "At most 60 characters");

export const eventScopeSchema = z.enum(EVENT_SCOPES, {
  message: "Choose who this event applies to",
});

interface RawSlotRow {
  id: string;
  time: string;
  votes: string;
}

type SlotParseResult = { slots: SlotInput[]; error?: never } | { slots?: never; error: string };

/** Rows with no time and no votes are blank and ignored. Slot ids come only from existing slots. */
export function parseSlotRows(rows: RawSlotRow[]): SlotParseResult {
  const slots: SlotInput[] = [];
  const seen = new Set<number>();

  for (const [index, row] of rows.entries()) {
    const time = row.time.trim();
    const votes = row.votes.trim();
    if (time === "" && votes === "") continue;

    const label = `Time slot ${index + 1}`;
    const minutes = parseTimeOfDay(time);
    if (minutes === null) {
      return { error: `${label}: use a 24-hour UTC time such as 20:00.` };
    }
    if (seen.has(minutes)) {
      return { error: `${label}: ${formatTimeOfDay(minutes)} is already listed.` };
    }
    seen.add(minutes);

    let voteCount: number | null = null;
    if (votes !== "") {
      voteCount = Number(votes);
      if (!/^\d+$/.test(votes) || voteCount > MAX_VOTES) {
        return { error: `${label}: votes must be a whole number.` };
      }
    }
    slots.push({ id: row.id || undefined, minutes, votes: voteCount });
  }

  if (slots.length === 0) return { error: "Add at least one time slot." };
  return { slots };
}

export const participationSchema = z.enum(PARTICIPATION_LEVELS);
