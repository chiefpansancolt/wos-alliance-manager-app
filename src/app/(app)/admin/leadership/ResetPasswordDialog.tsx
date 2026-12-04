"use client";

import { useActionState } from "react";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button } from "@/app/_shared/ui/Button";
import { Dialog } from "@/app/_shared/ui/Dialog";
import { RESET_LINK_HOURS } from "@/lib/auth/resetLinkHours";
import type { LeadershipRow } from "@/lib/invites/queries";
import { sendPasswordReset } from "./actions";

function ResetForm({ row, onClose }: { row: LeadershipRow; onClose: () => void }) {
  const [state, formAction] = useActionState(sendPasswordReset, initialFormState);

  if (state.saved) {
    return (
      <div className="flex flex-col gap-4 p-6">
        <h2 id="reset-password-title" className="text-xl font-semibold">
          Reset email sent
        </h2>
        <Alert severity="success">An email with a reset link was sent to {row.email}.</Alert>
        <div className="flex justify-end border-t border-line pt-3.5">
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4 p-6">
      <input type="hidden" name="id" value={row.id} />
      <h2 id="reset-password-title" className="text-xl font-semibold">
        Reset {row.name}&apos;s password?
      </h2>
      <p className="text-sm leading-relaxed text-muted">
        This emails {row.email} a link to set a new password. The link works once and expires in{" "}
        {RESET_LINK_HOURS} hour{RESET_LINK_HOURS === 1 ? "" : "s"}. You will not see the link. Their
        current password keeps working until they use it.
      </p>
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <div className="flex justify-end gap-2 border-t border-line pt-3.5">
        <Button onClick={onClose}>Cancel</Button>
        <SubmitButton>Send reset email</SubmitButton>
      </div>
    </form>
  );
}

export function ResetPasswordDialog({
  target,
  onClose,
}: {
  target: LeadershipRow | null;
  onClose: () => void;
}) {
  return (
    <Dialog open={target !== null} onClose={onClose} labelledBy="reset-password-title">
      {target && <ResetForm key={target.key} row={target} onClose={onClose} />}
    </Dialog>
  );
}
