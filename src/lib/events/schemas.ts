import { z } from "zod";
import type { Validation } from "@/i18n/validation";
import { EVENT_SCOPES, PARTICIPATION_LEVELS } from "./labels";
import { formatTimeOfDay, parseTimeOfDay } from "./time";

const MAX_VOTES = 1_000_000;

interface SlotInput {
  id?: string;
  minutes: number;
  votes: number | null;
}

export const createEventNameSchema = (v: Validation) =>
  z
    .string()
    .trim()
    .min(1, v("fieldRequired", { field: v("fields.eventName") }))
    .max(60, v("atMost", { max: 60 }));

export const createEventScopeSchema = (v: Validation) =>
  z.enum(EVENT_SCOPES, { message: v("chooseEventScope") });

interface RawSlotRow {
  id: string;
  time: string;
  votes: string;
}

type SlotParseResult = { slots: SlotInput[]; error?: never } | { slots?: never; error: string };

/** Rows with no time and no votes are blank and ignored. Slot ids come only from existing slots. */
export function parseSlotRows(rows: RawSlotRow[], v: Validation): SlotParseResult {
  const slots: SlotInput[] = [];
  const seen = new Set<number>();

  for (const [index, row] of rows.entries()) {
    const time = row.time.trim();
    const votes = row.votes.trim();
    if (time === "" && votes === "") continue;

    const number = index + 1;
    const minutes = parseTimeOfDay(time);
    if (minutes === null) {
      return { error: v("slotTime", { number }) };
    }
    if (seen.has(minutes)) {
      return { error: v("slotDuplicate", { number, time: formatTimeOfDay(minutes) }) };
    }
    seen.add(minutes);

    let voteCount: number | null = null;
    if (votes !== "") {
      voteCount = Number(votes);
      if (!/^\d+$/.test(votes) || voteCount > MAX_VOTES) {
        return { error: v("slotVotes", { number }) };
      }
    }
    slots.push({ id: row.id || undefined, minutes, votes: voteCount });
  }

  if (slots.length === 0) return { error: v("needSlot") };
  return { slots };
}

export const participationSchema = z.enum(PARTICIPATION_LEVELS);
