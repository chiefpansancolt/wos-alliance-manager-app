"use client";

import { useActionState, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { didSucceed, initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button } from "@/app/_shared/ui/Button";
import { Dialog } from "@/app/_shared/ui/Dialog";
import { CloseIcon } from "@/app/_shared/ui/icons";
import { updateEvent } from "../actions";
import { EventFormBody, type EventFormValues } from "../EventFormBody";

function EditEventForm({
  eventId,
  initial,
  hasFarmAlliance,
  onClose,
}: {
  eventId: string;
  initial: EventFormValues;
  hasFarmAlliance: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("events.edit");
  const common = useTranslations("common");
  const [state, formAction] = useActionState(updateEvent, initialFormState);
  useEffect(() => {
    if (didSucceed(state)) onClose();
  }, [state, onClose]);

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 p-5">
      <input type="hidden" name="id" value={eventId} />
      <div className="flex items-center justify-between">
        <h2 id="edit-event-title" className="text-xl font-semibold">
          {t("title")}
        </h2>
        <button
          type="button"
          aria-label={common("close")}
          onClick={onClose}
          className="flex size-11 cursor-pointer items-center justify-center rounded-md border border-line hover:bg-subtle focus-visible:outline-2 focus-visible:outline-primary"
        >
          <CloseIcon className="size-4" />
        </button>
      </div>
      <EventFormBody state={state} initial={initial} hasFarmAlliance={hasFarmAlliance} />
      <p className="text-xs text-muted">{t("note")}</p>
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <div className="flex justify-end gap-2 border-t border-line pt-3.5">
        <Button onClick={onClose}>{common("cancel")}</Button>
        <SubmitButton>{t("save")}</SubmitButton>
      </div>
    </form>
  );
}

export function EditEventButton({
  eventId,
  initial,
  hasFarmAlliance,
}: {
  eventId: string;
  initial: EventFormValues;
  hasFarmAlliance: boolean;
}) {
  const t = useTranslations("events.edit");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>{t("button")}</Button>
      <Dialog open={open} onClose={() => setOpen(false)} labelledBy="edit-event-title" size="xl">
        <EditEventForm
          eventId={eventId}
          initial={initial}
          hasFarmAlliance={hasFarmAlliance}
          onClose={() => setOpen(false)}
        />
      </Dialog>
    </>
  );
}
