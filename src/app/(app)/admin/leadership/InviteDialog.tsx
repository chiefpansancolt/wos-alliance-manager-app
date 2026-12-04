"use client";

import { useActionState } from "react";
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
  return (
    <button
      type="button"
      aria-label="Close"
      onClick={onClose}
      className="flex size-11 cursor-pointer items-center justify-center rounded-md border border-line hover:bg-subtle focus-visible:outline-2 focus-visible:outline-primary"
    >
      <CloseIcon className="size-4" />
    </button>
  );
}

function InviteForm({ options, onClose }: { options: InviteOptions; onClose: () => void }) {
  const [state, formAction] = useActionState<InviteState, FormData>(createInvite, initialFormState);
  const r5Taken = options.rankHolder !== null;
  const selectedRank = state.values?.rank ?? "R4";
  const echoedManages = state.values?.manages?.split(",");

  if (state.link) {
    return (
      <div className="flex flex-col gap-4 p-5">
        <div className="flex items-center justify-between">
          <h2 id="invite-title" className="text-xl font-semibold">
            Invite created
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
          <CopyLinkButton link={state.link} label="Copy link" variant="outline" />
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between">
        <h2 id="invite-title" className="text-xl font-semibold">
          Invite leadership
        </h2>
        <CloseButton onClose={onClose} />
      </div>
      <Field
        name="email"
        type="email"
        label="Email address"
        placeholder="name@example.com"
        state={state}
        required
      />
      <Field
        name="displayName"
        label="Display name"
        placeholder="Leader or officer name"
        state={state}
        required
      />
      <ChoiceGroup legend="Alliance rank" row error={state.fieldErrors?.rank}>
        <Choice
          type="radio"
          name="rank"
          value="R5"
          label={r5Taken ? "R5 (taken)" : "R5"}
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
      {r5Taken && (
        <p className="-mt-2 text-xs text-muted">
          Only one R5 is allowed, and {options.rankHolder} holds it. Free it up first to invite a
          new R5.
        </p>
      )}
      <Choice
        type="checkbox"
        name="isSiteAdmin"
        defaultChecked={state.values?.isSiteAdmin === "on"}
        className="items-start"
        label={
          <span>
            <strong>Site admin</strong>
            <br />
            <span className="text-xs text-muted">
              Can invite people and edit settings and email. Not tied to rank, so an R4 can be
              admin.
            </span>
          </span>
        }
      />
      <ChoiceGroup legend="Alliances they can manage" row error={state.fieldErrors?.manages}>
        {options.alliances.map((alliance) => (
          <Choice
            key={alliance.kind}
            type="checkbox"
            name="manages"
            value={alliance.kind}
            label={`${alliance.kind === "main" ? "Main" : "Farm"} alliance`}
            defaultChecked={echoedManages ? echoedManages.includes(alliance.kind) : true}
          />
        ))}
      </ChoiceGroup>
      <SelectField
        name="expiryDays"
        label="Link expires"
        initialValue={String(options.defaultExpiryDays)}
        state={state}
      >
        {EXPIRY_DAY_OPTIONS.map((days) => (
          <option key={days} value={days}>
            {days} days
          </option>
        ))}
      </SelectField>
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <div className="flex flex-wrap gap-2">
        <IntentButton intent="email" disabled={!options.emailReady}>
          Send by email
        </IntentButton>
        <IntentButton intent="link">Generate link only</IntentButton>
      </div>
      <p className="text-xs text-muted">
        {options.emailReady ? (
          "Emails go out through your own mailbox. Only leadership gets accounts."
        ) : (
          <>
            Email is not set up yet, so you can only generate a link.{" "}
            <TextLink href="/admin/email">Set up email</TextLink>.
          </>
        )}{" "}
        Each link works once, because the email address is locked to the invite.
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
