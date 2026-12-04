"use client";

import { useActionState, useState } from "react";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button } from "@/app/_shared/ui/Button";
import { Panel } from "@/app/_shared/ui/Panel";
import { saveDiscordLink } from "./actions";

export function DiscordSection({ canEdit, url }: { canEdit: boolean; url: string }) {
  const [state, formAction] = useActionState(saveDiscordLink, initialFormState);
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);

  async function copy(event: React.MouseEvent<HTMLButtonElement>) {
    const input = event.currentTarget.form?.elements.namedItem("discordInviteUrl");
    const value = input instanceof HTMLInputElement ? input.value : url;
    try {
      await navigator.clipboard.writeText(value);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
    setTimeout(() => setCopied(null), 2500);
  }

  return (
    <Panel as="section" className="flex flex-col gap-4 p-5">
      <div>
        <h2 className="text-lg font-semibold">Discord invite link</h2>
        <p className="text-sm text-muted">
          Store the invite link for your alliance Discord so any leader can copy it and share it.
        </p>
      </div>
      <form action={formAction} noValidate className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start gap-2">
          <Field
            name="discordInviteUrl"
            type="url"
            label="Invite link"
            placeholder="https://discord.gg/yourcode"
            initialValue={url}
            readOnly={!canEdit}
            state={state}
            className="min-w-60"
          />
          <div className="flex gap-2 self-end">
            <Button onClick={copy}>{copied === "yes" ? "Copied" : "Copy"}</Button>
            {canEdit && <SubmitButton>Save</SubmitButton>}
          </div>
        </div>
        {copied === "failed" && <Alert severity="error">Could not copy. Copy it by hand.</Alert>}
        {state.saved && <Alert severity="success">Discord link saved.</Alert>}
        {!canEdit && (
          <p className="text-sm text-muted">Only the site admin can change this link.</p>
        )}
      </form>
    </Panel>
  );
}
