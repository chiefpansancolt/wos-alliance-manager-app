"use client";

import { useActionState, useState } from "react";
import { useTranslations } from "next-intl";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button } from "@/app/_shared/ui/Button";
import { Panel } from "@/app/_shared/ui/Panel";
import { saveDiscordLink } from "./actions";

export function DiscordSection({ canEdit, url }: { canEdit: boolean; url: string }) {
  const t = useTranslations("settings.discord");
  const common = useTranslations("common");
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
        <h2 className="text-lg font-semibold">{t("title")}</h2>
        <p className="text-sm text-muted">{t("body")}</p>
      </div>
      <form action={formAction} noValidate className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start gap-2">
          <Field
            name="discordInviteUrl"
            type="url"
            label={t("label")}
            placeholder={t("placeholder")}
            initialValue={url}
            readOnly={!canEdit}
            state={state}
            className="min-w-60"
          />
          <div className="flex gap-2 self-end">
            <Button onClick={copy}>{copied === "yes" ? t("copied") : t("copy")}</Button>
            {canEdit && <SubmitButton>{common("save")}</SubmitButton>}
          </div>
        </div>
        {copied === "failed" && <Alert severity="error">{t("copyFailed")}</Alert>}
        {state.saved && <Alert severity="success">{t("saved")}</Alert>}
        {!canEdit && <p className="text-sm text-muted">{t("adminOnly")}</p>}
      </form>
    </Panel>
  );
}
