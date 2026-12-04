"use client";

import { useRef, useState } from "react";
import { Button } from "@/app/_shared/ui/Button";
import { CloseIcon } from "@/app/_shared/ui/icons";
import { INPUT_CLASS } from "@/app/_shared/ui/inputStyles";

export interface SlotRowValue {
  id?: string;
  time: string;
  votes: string;
}

interface KeyedRow extends SlotRowValue {
  key: number;
}

const MAX_SLOTS = 12;

export function SlotEditor({ initial, error }: { initial: SlotRowValue[]; error?: string }) {
  const nextKey = useRef(initial.length);
  const [rows, setRows] = useState<KeyedRow[]>(() =>
    initial.map((row, index) => ({ ...row, key: index })),
  );

  const update = (key: number, change: Partial<SlotRowValue>) =>
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...change } : row)));

  return (
    <div className="flex flex-col gap-3">
      <div>
        <p className="text-[13px] font-semibold">Top times from the game (24h UTC)</p>
        <p className="text-xs text-muted">
          Log the times that won the in-game vote. Votes are optional.
        </p>
      </div>
      {rows.map((row, index) => (
        <div key={row.key} className="flex gap-2">
          <input type="hidden" name="slotId" value={row.id ?? ""} />
          <input
            name="slotTime"
            aria-label={`Time slot ${index + 1} time (UTC)`}
            placeholder="24h UTC, e.g. 20:00"
            value={row.time}
            onChange={(event) => update(row.key, { time: event.target.value })}
            className={`${INPUT_CLASS} flex-[2_1_0]`}
          />
          <input
            name="slotVotes"
            inputMode="numeric"
            aria-label={`Time slot ${index + 1} in-game votes`}
            placeholder="Votes"
            value={row.votes}
            onChange={(event) => update(row.key, { votes: event.target.value })}
            className={`${INPUT_CLASS} min-w-[70px] flex-[1_1_0]`}
          />
          <button
            type="button"
            aria-label={`Remove slot ${index + 1}`}
            onClick={() => setRows((current) => current.filter((r) => r.key !== row.key))}
            className="flex size-11 flex-none cursor-pointer items-center justify-center rounded-md border border-line hover:bg-subtle focus-visible:outline-2 focus-visible:outline-primary"
          >
            <CloseIcon className="size-4" />
          </button>
        </div>
      ))}
      {error && (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      )}
      <div>
        <Button
          disabled={rows.length >= MAX_SLOTS}
          onClick={() =>
            setRows((current) => [...current, { key: nextKey.current++, time: "", votes: "" }])
          }
        >
          + Add time slot
        </Button>
      </div>
    </div>
  );
}
