"use client";

import { useState } from "react";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { Button } from "@/app/_shared/ui/Button";
import { Dialog } from "@/app/_shared/ui/Dialog";
import { removeChief } from "./actions";

export function RemoveChiefDialog({
  chiefId,
  name,
  farmNames,
}: {
  chiefId: string;
  name: string;
  farmNames: string[];
}) {
  const [open, setOpen] = useState(false);
  const farmNote =
    farmNames.length > 0
      ? ` Linked farm accounts (${farmNames.join(", ")}) are kept but unlinked from this main.`
      : "";

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Remove chief
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} labelledBy="remove-chief-title">
        <form action={removeChief} className="flex flex-col gap-4 p-6">
          <input type="hidden" name="id" value={chiefId} />
          <h2 id="remove-chief-title" className="text-xl font-semibold">
            Remove {name}?
          </h2>
          <p className="text-sm text-muted">
            This permanently deletes the chief, their event assignments and their notes.{farmNote}{" "}
            This cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <SubmitButton variant="danger">Remove chief</SubmitButton>
          </div>
        </form>
      </Dialog>
    </>
  );
}
