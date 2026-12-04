"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { Field } from "@/app/_shared/forms/Field";
import { SubmitButton } from "@/app/_shared/forms/FormFooter";
import { didSucceed, initialFormState } from "@/app/_shared/forms/formState";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button } from "@/app/_shared/ui/Button";
import { Chip } from "@/app/_shared/ui/Chip";
import { Dialog } from "@/app/_shared/ui/Dialog";
import { CloseIcon } from "@/app/_shared/ui/icons";
import { Panel } from "@/app/_shared/ui/Panel";
import {
  beginTwoFactor,
  confirmTwoFactor,
  disableTwoFactor,
  regenerateRecoveryCodes,
  type TwoFactorSetup,
  type TwoFactorState,
} from "./actions";

function RecoveryCodes({ codes, onDone }: { codes: string[]; onDone: () => void }) {
  const [copied, setCopied] = useState(false);
  const text = codes.join("\n");

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([`${text}\n`], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "alliance-tracker-recovery-codes.txt";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">
        Each code works once if you lose your authenticator app. Save them somewhere safe. They are
        not shown again.
      </p>
      <ul className="m-0 grid list-none grid-cols-2 gap-2 rounded-md border border-line bg-subtle p-4 font-mono text-sm">
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button onClick={copy}>{copied ? "Copied" : "Copy codes"}</Button>
        <Button onClick={download}>Download</Button>
      </div>
      <div className="flex justify-end border-t border-line pt-3.5">
        <Button variant="primary" onClick={onDone}>
          I have saved my codes
        </Button>
      </div>
    </div>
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

function groupKey(secret: string): string {
  return secret.replace(/(.{4})/g, "$1 ").trim();
}

function SetupForm({ setup, onClose }: { setup: TwoFactorSetup; onClose: () => void }) {
  const [state, formAction] = useActionState<TwoFactorState, FormData>(
    confirmTwoFactor,
    initialFormState,
  );

  if (state.recoveryCodes) {
    return (
      <div className="flex flex-col gap-4 p-5">
        <h2 id="two-factor-title" className="text-xl font-semibold">
          Two-factor authentication is on
        </h2>
        <RecoveryCodes codes={state.recoveryCodes} onDone={onClose} />
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 id="two-factor-title" className="text-xl font-semibold">
          Set up two-factor authentication
        </h2>
        <CloseButton onClose={onClose} />
      </div>
      {setup.error ? (
        <Alert severity="error">{setup.error}</Alert>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <strong className="text-sm">1. Scan with your authenticator app</strong>
            <div className="flex flex-wrap items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- a data URL made on the server */}
              <img
                src={setup.qrDataUrl}
                alt="QR code for your authenticator app"
                width={148}
                height={148}
                className="rounded-md border border-line bg-white"
              />
              <div className="min-w-48 flex-1 text-[13px] text-muted">
                Cannot scan? Enter this key instead:
                <div className="mt-1.5 font-mono text-[15px] font-semibold tracking-wide break-all text-fg">
                  {groupKey(setup.secret ?? "")}
                </div>
              </div>
            </div>
          </div>
          <Field
            name="code"
            label="2. Enter the 6-digit code from the app"
            placeholder="000000"
            numeric
            autoComplete="one-time-code"
            state={state}
          />
          <p className="text-xs text-muted">
            After this you will get one-time recovery codes. Save them somewhere safe.
          </p>
          {state.error && <Alert severity="error">{state.error}</Alert>}
          <div className="flex justify-end gap-2 border-t border-line pt-3.5">
            <Button onClick={onClose}>Cancel</Button>
            <SubmitButton>Verify and enable</SubmitButton>
          </div>
        </>
      )}
    </form>
  );
}

function PasswordConfirmForm({
  mode,
  onClose,
}: {
  mode: "regenerate" | "disable";
  onClose: () => void;
}) {
  const [state, formAction] = useActionState<TwoFactorState, FormData>(
    mode === "regenerate" ? regenerateRecoveryCodes : disableTwoFactor,
    initialFormState,
  );
  useEffect(() => {
    if (mode === "disable" && didSucceed(state)) onClose();
  }, [mode, state, onClose]);

  if (state.recoveryCodes) {
    return (
      <div className="flex flex-col gap-4 p-5">
        <h2 id="two-factor-title" className="text-xl font-semibold">
          New recovery codes
        </h2>
        <RecoveryCodes codes={state.recoveryCodes} onDone={onClose} />
      </div>
    );
  }

  const regenerate = mode === "regenerate";
  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 p-6">
      <h2 id="two-factor-title" className="text-xl font-semibold">
        {regenerate ? "Make new recovery codes" : "Turn off two-factor authentication"}
      </h2>
      <p className="text-sm text-muted">
        {regenerate
          ? "Your old recovery codes stop working. Enter your password to continue."
          : "You will only need your password to sign in. Enter your password to continue."}
      </p>
      <Field
        name="password"
        type="password"
        label="Password"
        autoComplete="current-password"
        state={state}
        required
      />
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <div className="flex justify-end gap-2 border-t border-line pt-3.5">
        <Button onClick={onClose}>Cancel</Button>
        <SubmitButton variant={regenerate ? "primary" : "danger"}>
          {regenerate ? "Make new codes" : "Turn off"}
        </SubmitButton>
      </div>
    </form>
  );
}

export function TwoFactorPanel({ enabled, codesLeft }: { enabled: boolean; codesLeft: number }) {
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null);
  const [confirming, setConfirming] = useState<"regenerate" | "disable" | null>(null);
  const [isStarting, startSetup] = useTransition();

  return (
    <Panel as="section" className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">Two-factor authentication</h2>
        <Chip
          className={
            enabled
              ? "border-primary bg-primary text-on-primary"
              : "border-dashed border-muted bg-surface text-muted"
          }
        >
          {enabled ? "Enabled" : "Not enabled"}
        </Chip>
      </div>
      <p className="text-sm leading-relaxed text-muted">
        Ask for a code from an authenticator app each time you sign in, on top of your password.
      </p>
      {enabled ? (
        <>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setConfirming("regenerate")}>Make new recovery codes</Button>
            <Button variant="danger" onClick={() => setConfirming("disable")}>
              Turn off
            </Button>
          </div>
          <p className="border-t border-line pt-3 text-[13px] text-muted">
            {codesLeft} recovery code{codesLeft === 1 ? "" : "s"} left.
          </p>
        </>
      ) : (
        <>
          <div>
            <Button
              variant="primary"
              disabled={isStarting}
              onClick={() => startSetup(async () => setSetup(await beginTwoFactor()))}
            >
              Set up authenticator app
            </Button>
          </div>
          <p className="border-t border-line pt-3 text-[13px] text-muted">
            Recovery codes appear after you turn two-factor on.
          </p>
        </>
      )}
      <Dialog
        open={setup !== null}
        onClose={() => setSetup(null)}
        labelledBy="two-factor-title"
        size="lg"
      >
        {setup && <SetupForm setup={setup} onClose={() => setSetup(null)} />}
      </Dialog>
      <Dialog
        open={confirming !== null}
        onClose={() => setConfirming(null)}
        labelledBy="two-factor-title"
      >
        {confirming && (
          <PasswordConfirmForm mode={confirming} onClose={() => setConfirming(null)} />
        )}
      </Dialog>
    </Panel>
  );
}
