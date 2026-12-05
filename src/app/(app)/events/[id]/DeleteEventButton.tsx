"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { Button } from "@/app/_shared/ui/Button";
import { Dialog } from "@/app/_shared/ui/Dialog";
import { deleteEvent } from "../actions";

export function DeleteEventButton({ eventId, name }: { eventId: string; name: string }) {
  const t = useTranslations("events.delete");
  const common = useTranslations("common");
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        {t("button")}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} labelledBy="delete-event-title">
        <form action={deleteEvent} className="flex flex-col gap-4 p-6">
          <input type="hidden" name="id" value={eventId} />
          <h2 id="delete-event-title" className="text-xl font-semibold">
            {t("title", { name })}
          </h2>
          <p className="text-sm text-muted">{t("body")}</p>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setOpen(false)}>{common("cancel")}</Button>
            <SubmitButton variant="danger">{t("button")}</SubmitButton>
          </div>
        </form>
      </Dialog>
    </>
  );
}
