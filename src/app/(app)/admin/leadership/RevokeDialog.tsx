"use client";

import { useActionState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { didSucceed, initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button } from "@/app/_shared/ui/Button";
import { Dialog } from "@/app/_shared/ui/Dialog";
import type { LeadershipRow } from "@/lib/invites/queries";
import { revokeEntry } from "./actions";

function RevokeForm({ row, onClose }: { row: LeadershipRow; onClose: () => void }) {
  const t = useTranslations("leadership.revokeDialog");
  const common = useTranslations("common");
  const [state, formAction] = useActionState(revokeEntry, initialFormState);
  useEffect(() => {
    if (didSucceed(state)) onClose();
  }, [state, onClose]);
  const isInvite = row.kind === "invite";

  return (
    <form action={formAction} className="flex flex-col gap-4 p-6">
      <input type="hidden" name="id" value={row.id} />
      <input type="hidden" name="kind" value={row.kind} />
      <h2 id="revoke-title" className="text-xl font-semibold">
        {isInvite
          ? t("inviteTitle", { email: row.email ?? row.name })
          : t("userTitle", { name: row.name })}
      </h2>
      <p className="text-sm leading-relaxed text-muted">
        {isInvite ? t("inviteBody") : t("userBody")}
      </p>
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <div className="flex justify-end gap-2 border-t border-line pt-3.5">
        <Button onClick={onClose}>{common("cancel")}</Button>
        <SubmitButton variant="danger">
          {isInvite ? t("revokeInvite") : t("removeAccess")}
        </SubmitButton>
      </div>
    </form>
  );
}

export function RevokeDialog({
  target,
  onClose,
}: {
  target: LeadershipRow | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={target !== null} onClose={onClose} labelledBy="revoke-title" role="alertdialog">
      {target && <RevokeForm key={target.key} row={target} onClose={onClose} />}
    </Dialog>
  );
}
