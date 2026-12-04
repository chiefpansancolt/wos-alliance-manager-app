"use client";

import { useState, useTransition } from "react";
import { INPUT_CLASS, LABEL_CLASS } from "@/app/_shared/ui/inputStyles";
import { EXPIRY_DAY_OPTIONS } from "@/lib/invites/expiry";
import { saveInviteExpiry } from "./actions";

export function ExpirySetting({ days }: { days: number }) {
  const [isSaving, startSave] = useTransition();
  const [saved, setSaved] = useState(false);

  return (
    <label className="flex max-w-xs flex-col gap-1.5">
      <span className={LABEL_CLASS}>Default link expiry</span>
      <select
        defaultValue={days}
        disabled={isSaving}
        className={INPUT_CLASS}
        onChange={(event) => {
          const next = Number(event.target.value);
          startSave(async () => {
            await saveInviteExpiry(next);
            setSaved(true);
          });
        }}
      >
        {EXPIRY_DAY_OPTIONS.map((option) => (
          <option key={option} value={option}>
            {option} days
          </option>
        ))}
      </select>
      <span role="status" className="text-xs text-muted">
        {saved ? "Saved." : "New invites start with this length."}
      </span>
    </label>
  );
}
