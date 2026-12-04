"use client";

import { useState } from "react";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { Button } from "@/app/_shared/ui/Button";
import { Dialog } from "@/app/_shared/ui/Dialog";
import { deleteEvent } from "../actions";

export function DeleteEventButton({ eventId, name }: { eventId: string; name: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        Delete event
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} labelledBy="delete-event-title">
        <form action={deleteEvent} className="flex flex-col gap-4 p-6">
          <input type="hidden" name="id" value={eventId} />
          <h2 id="delete-event-title" className="text-xl font-semibold">
            Delete {name}?
          </h2>
          <p className="text-sm text-muted">
            This permanently deletes the event, its time slots and every chief assignment. This
            cannot be undone.
          </p>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <SubmitButton variant="danger">Delete event</SubmitButton>
          </div>
        </form>
      </Dialog>
    </>
  );
}
