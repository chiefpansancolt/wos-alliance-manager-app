"use client";

import { useActionState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { didSucceed, initialFormState } from "@/app/_shared/forms/formState";
import { Button } from "@/app/_shared/ui/Button";
import { Dialog } from "@/app/_shared/ui/Dialog";
import { deleteResponsibility } from "./actions";

function DeleteForm({ id, name, onClose }: { id: string; name: string; onClose: () => void }) {
  const t = useTranslations("responsibilities.delete");
  const common = useTranslations("common");
  const [state, formAction] = useActionState(deleteResponsibility, initialFormState);
  useEffect(() => {
    if (didSucceed(state)) onClose();
  }, [state, onClose]);

  return (
    <form action={formAction} className="flex flex-col gap-4 p-6">
      <input type="hidden" name="id" value={id} />
      <h2 id="delete-responsibility-title" className="text-xl font-semibold">
        {t("title", { name })}
      </h2>
      <p className="text-sm leading-relaxed text-muted">{t("body")}</p>
      <div className="flex justify-end gap-2 border-t border-line pt-3.5">
        <Button onClick={onClose}>{common("cancel")}</Button>
        <SubmitButton variant="danger">{common("delete")}</SubmitButton>
      </div>
    </form>
  );
}

export function DeleteResponsibilityDialog({
  target,
  onClose,
}: {
  target: { id: string; name: string } | null;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={target !== null}
      onClose={onClose}
      labelledBy="delete-responsibility-title"
      role="alertdialog"
    >
      {target && <DeleteForm key={target.id} id={target.id} name={target.name} onClose={onClose} />}
    </Dialog>
  );
}
