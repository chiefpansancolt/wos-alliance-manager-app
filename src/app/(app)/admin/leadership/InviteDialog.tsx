"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { useFormStatus } from "react-dom";
import { Field, SelectField } from "@/app/_shared/forms/Field";
import { initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button, TextLink } from "@/app/_shared/ui/Button";
import { Choice, ChoiceGroup } from "@/app/_shared/ui/Choice";
import { Dialog } from "@/app/_shared/ui/Dialog";
import { CloseIcon } from "@/app/_shared/ui/icons";
import { EXPIRY_DAY_OPTIONS } from "@/lib/invites/expiry";
import { createInvite, type InviteState } from "./actions";
import { CopyLinkButton } from "./CopyLinkButton";

export interface InviteOptions {
  alliances: { kind: "main" | "farm"; name: string }[];
  defaultExpiryDays: number;
  rankHolder: string | null;
  emailReady: boolean;
}

function IntentButton({
  intent,
  disabled,
  children,
}: {
  intent: "email" | "link";
  disabled?: boolean;
  children: React.ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <Button
      type="submit"
      name="intent"
      value={intent}
      variant={intent === "email" ? "primary" : "outline"}
      disabled={pending || disabled}
    >
      {children}
    </Button>
  );
}

function CloseButton({ onClose }: { onClose: () => void }) {
  const common = useTranslations("common");
  return (
    <button
      type="button"
      aria-label={common("close")}
      onClick={onClose}
      className="flex size-11 cursor-pointer items-center justify-center rounded-md border border-line hover:bg-subtle focus-visible:outline-2 focus-visible:outline-primary"
    >
      <CloseIcon className="size-4" />
    </button>
  );
}

function InviteForm({ options, onClose }: { options: InviteOptions; onClose: () => void }) {
  const common = useTranslations("common");
  const t = useTranslations("leadership.inviteDialog");
  const labels = useTranslations("labels.scope");
  const leadership = useTranslations("leadership");
  const [state, formAction] = useActionState<InviteState, FormData>(createInvite, initialFormState);
  const r5Taken = options.rankHolder !== null;
  const selectedRank = state.values?.rank ?? "R4";
  const echoedManages = state.values?.manages?.split(",");

  if (state.link) {
    return (
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between">
          <h2 id="invite-title" className="text-xl font-semibold">
            {t("created")}
          </h2>
          <CloseButton onClose={onClose} />
        </div>
        {state.notice && (
          <Alert severity={state.notice.kind === "success" ? "success" : "error"}>
            {state.notice.text}
          </Alert>
        )}
        <div className="rounded-md border border-dashed border-muted px-3 py-2.5 text-[13px] break-all text-muted">
          {state.link}
        </div>
        <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-3.5">
          <CopyLinkButton link={state.link} label={t("copyLink")} variant="outline" />
          <Button variant="primary" onClick={onClose}>
            {common("done")}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <h2 id="invite-title" className="text-xl font-semibold">
          {t("title")}
        </h2>
        <CloseButton onClose={onClose} />
      </div>
      <Field
        name="email"
        type="email"
        label={t("email")}
        placeholder={t("emailPlaceholder")}
        state={state}
        required
      />
      <Field
        name="displayName"
        label={t("displayName")}
        placeholder={t("displayNamePlaceholder")}
        state={state}
        required
      />
      <ChoiceGroup legend={t("rank")} row error={state.fieldErrors?.rank}>
        <Choice
          type="radio"
          name="rank"
          value="R5"
          label={r5Taken ? t("r5Taken") : "R5"}
          disabled={r5Taken}
          defaultChecked={selectedRank === "R5" && !r5Taken}
        />
        <Choice
          type="radio"
          name="rank"
          value="R4"
          label="R4"
          defaultChecked={selectedRank !== "R5" || r5Taken}
        />
      </ChoiceGroup>
      {options.rankHolder !== null && (
        <p className="-mt-2 text-xs text-muted">
          {t("r5TakenNote", { holder: options.rankHolder })}
        </p>
      )}
      <Choice
        type="checkbox"
        name="isSiteAdmin"
        defaultChecked={state.values?.isSiteAdmin === "on"}
        className="items-start"
        label={
          <span>
            <strong>{t("siteAdmin")}</strong>
            <br />
            <span className="text-xs text-muted">{t("siteAdminBody")}</span>
          </span>
        }
      />
      <ChoiceGroup legend={t("manages")} row error={state.fieldErrors?.manages}>
        {options.alliances.map((alliance) => (
          <Choice
            key={alliance.kind}
            type="checkbox"
            name="manages"
            value={alliance.kind}
            label={labels(alliance.kind)}
            defaultChecked={echoedManages ? echoedManages.includes(alliance.kind) : true}
          />
        ))}
      </ChoiceGroup>
      <SelectField
        name="expiryDays"
        label={t("linkExpires")}
        initialValue={String(options.defaultExpiryDays)}
        state={state}
      >
        {EXPIRY_DAY_OPTIONS.map((days) => (
          <option key={days} value={days}>
            {leadership("days", { count: days, amount: String(days) })}
          </option>
        ))}
      </SelectField>
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <div className="flex flex-wrap gap-2">
        <IntentButton intent="email" disabled={!options.emailReady}>
          {t("sendByEmail")}
        </IntentButton>
        <IntentButton intent="link">{t("linkOnly")}</IntentButton>
      </div>
      <p className="text-xs text-muted">
        {options.emailReady
          ? t("emailReadyNote")
          : t.rich("emailNotReady", {
              link: (chunks) => <TextLink href="/admin/email">{chunks}</TextLink>,
            })}{" "}
        {t("oneUse")}
      </p>
    </form>
  );
}

export function InviteDialog({
  open,
  options,
  onClose,
}: {
  open: boolean;
  options: InviteOptions;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} labelledBy="invite-title" size="lg">
      <InviteForm options={options} onClose={onClose} />
    </Dialog>
  );
}
