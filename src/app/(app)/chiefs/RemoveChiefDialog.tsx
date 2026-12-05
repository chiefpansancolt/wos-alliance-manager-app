"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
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
  const t = useTranslations("chiefs.remove");
  const common = useTranslations("common");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const names = new Intl.ListFormat(locale, { type: "conjunction" }).format(farmNames);
  const description = [
    t("body"),
    farmNames.length > 0 ? t("farmNote", { names }) : null,
    t("irreversible"),
  ]
    .filter((part) => part !== null)
    .join(" ");

  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>
        {t("button")}
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} labelledBy="remove-chief-title">
        <form action={removeChief} className="flex flex-col gap-4 p-6">
          <input type="hidden" name="id" value={chiefId} />
          <h2 id="remove-chief-title" className="text-xl font-semibold">
            {t("title", { name })}
          </h2>
          <p className="text-sm text-muted">{description}</p>
          <div className="flex justify-end gap-2">
            <Button onClick={() => setOpen(false)}>{common("cancel")}</Button>
            <SubmitButton variant="danger">{t("button")}</SubmitButton>
          </div>
        </form>
      </Dialog>
    </>
  );
}
