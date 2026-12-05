"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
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
  const t = useTranslations("account.twoFactor");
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
      <p className="text-sm text-muted">{t("codesIntro")}</p>
      <ul
        dir="ltr"
        className="m-0 grid list-none grid-cols-1 gap-2 rounded-md border border-line bg-subtle p-4 font-mono text-sm sm:grid-cols-2"
      >
        {codes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-2">
        <Button onClick={copy}>{copied ? t("copied") : t("copyCodes")}</Button>
        <Button onClick={download}>{t("download")}</Button>
      </div>
      <div className="flex justify-end border-t border-line pt-3.5">
        <Button variant="primary" onClick={onDone}>
          {t("savedCodes")}
        </Button>
      </div>
    </div>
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

function groupKey(secret: string): string {
  return secret.replace(/(.{4})/g, "$1 ").trim();
}

function SetupForm({ setup, onClose }: { setup: TwoFactorSetup; onClose: () => void }) {
  const t = useTranslations("account.twoFactor");
  const common = useTranslations("common");
  const [state, formAction] = useActionState<TwoFactorState, FormData>(
    confirmTwoFactor,
    initialFormState,
  );

  if (state.recoveryCodes) {
    return (
      <div className="flex flex-col gap-4 p-5">
        <h2 id="two-factor-title" className="text-xl font-semibold">
          {t("isOn")}
        </h2>
        <RecoveryCodes codes={state.recoveryCodes} onDone={onClose} />
      </div>
    );
  }

  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <h2 id="two-factor-title" className="text-xl font-semibold">
          {t("setupTitle")}
        </h2>
        <CloseButton onClose={onClose} />
      </div>
      {setup.error ? (
        <Alert severity="error">{setup.error}</Alert>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <strong className="text-sm">{t("step1")}</strong>
            <div className="flex flex-wrap items-center gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- a data URL made on the server */}
              <img
                src={setup.qrDataUrl}
                alt={t("qrAlt")}
                width={148}
                height={148}
                className="rounded-md border border-line bg-white"
              />
              <div className="min-w-48 flex-1 text-[13px] text-muted">
                {t("cannotScan")}
                <div
                  dir="ltr"
                  className="mt-1.5 font-mono text-[15px] font-semibold tracking-wide break-all text-fg"
                >
                  {groupKey(setup.secret ?? "")}
                </div>
              </div>
            </div>
          </div>
          <Field
            name="code"
            label={t("step2")}
            placeholder="000000"
            numeric
            autoComplete="one-time-code"
            state={state}
          />
          <p className="text-xs text-muted">{t("afterThis")}</p>
          {state.error && <Alert severity="error">{state.error}</Alert>}
          <div className="flex justify-end gap-2 border-t border-line pt-3.5">
            <Button onClick={onClose}>{common("cancel")}</Button>
            <SubmitButton>{t("verify")}</SubmitButton>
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
  const t = useTranslations("account.twoFactor");
  const common = useTranslations("common");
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
          {t("newCodesTitle")}
        </h2>
        <RecoveryCodes codes={state.recoveryCodes} onDone={onClose} />
      </div>
    );
  }

  const regenerate = mode === "regenerate";
  return (
    <form action={formAction} noValidate className="flex flex-col gap-4 p-6">
      <h2 id="two-factor-title" className="text-xl font-semibold">
        {regenerate ? t("regenerateTitle") : t("disableTitle")}
      </h2>
      <p className="text-sm text-muted">{regenerate ? t("regenerateBody") : t("disableBody")}</p>
      <Field
        name="password"
        type="password"
        label={t("password")}
        autoComplete="current-password"
        state={state}
        required
      />
      {state.error && <Alert severity="error">{state.error}</Alert>}
      <div className="flex justify-end gap-2 border-t border-line pt-3.5">
        <Button onClick={onClose}>{common("cancel")}</Button>
        <SubmitButton variant={regenerate ? "primary" : "danger"}>
          {regenerate ? t("makeCodes") : t("turnOff")}
        </SubmitButton>
      </div>
    </form>
  );
}

export function TwoFactorPanel({ enabled, codesLeft }: { enabled: boolean; codesLeft: number }) {
  const t = useTranslations("account.twoFactor");
  const [setup, setSetup] = useState<TwoFactorSetup | null>(null);
  const [confirming, setConfirming] = useState<"regenerate" | "disable" | null>(null);
  const [isStarting, startSetup] = useTransition();

  return (
    <Panel as="section" className="flex flex-col gap-3 p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{t("title")}</h2>
        <Chip
          className={
            enabled
              ? "border-primary bg-primary text-on-primary"
              : "border-dashed border-muted bg-surface text-muted"
          }
        >
          {enabled ? t("enabled") : t("notEnabled")}
        </Chip>
      </div>
      <p className="text-sm leading-relaxed text-muted">{t("intro")}</p>
      {enabled ? (
        <>
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setConfirming("regenerate")}>{t("newCodes")}</Button>
            <Button variant="danger" onClick={() => setConfirming("disable")}>
              {t("turnOff")}
            </Button>
          </div>
          <p className="border-t border-line pt-3 text-[13px] text-muted">
            {t("codesLeft", { count: codesLeft, amount: String(codesLeft) })}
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
              {t("setUp")}
            </Button>
          </div>
          <p className="border-t border-line pt-3 text-[13px] text-muted">{t("codesAfter")}</p>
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
