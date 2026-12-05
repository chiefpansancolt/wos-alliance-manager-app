"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button } from "@/app/_shared/ui/Button";
import { Dialog } from "@/app/_shared/ui/Dialog";
import { CloseIcon } from "@/app/_shared/ui/icons";
import { createEvent } from "./actions";
import { EventFormBody } from "./EventFormBody";

const BLANK = { name: "", scope: "both", slots: [1, 2, 3].map(() => ({ time: "", votes: "" })) };

function NewEventForm({
  hasFarmAlliance,
  onClose,
}: {
  hasFarmAlliance: boolean;
  onClose: () => void;
}) {
  const t = useTranslations("events.new");
  const common = useTranslations("common");
  const [state, formAction] = useActionState(createEvent, initialFormState);
  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <h2 id="new-event-title" className="text-xl font-semibold">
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
      <EventFormBody state={state} initial={BLANK} hasFarmAlliance={hasFarmAlliance} />
      <p className="text-xs text-muted">{t("afterSaving")}</p>
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <div className="flex justify-end gap-2 border-t border-line pt-3.5">
        <Button onClick={onClose}>{common("cancel")}</Button>
        <SubmitButton>{t("create")}</SubmitButton>
      </div>
    </form>
  );
}

export function NewEventButton({ hasFarmAlliance }: { hasFarmAlliance: boolean }) {
  const t = useTranslations("events.new");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>
        {t("button")}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} labelledBy="new-event-title" size="xl">
        <NewEventForm hasFarmAlliance={hasFarmAlliance} onClose={() => setOpen(false)} />
      </Dialog>
    </>
  );
}
