"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Alert } from "@/app/_shared/ui/Alert";
import { Button } from "@/app/_shared/ui/Button";
import type { TestEmailResult } from "@/lib/email/settings";
import { Field } from "./Field";
import type { FormState } from "./formState";

export interface SmtpDefaults {
  host: string;
  port: string;
  username: string;
  fromName: string;
  fromAddress: string;
  hasPassword: boolean;
}

/** The mail server fields and the test button. Place it inside a form. */
export function SmtpFields({
  state,
  initial,
  testAction,
}: {
  state: FormState;
  initial: SmtpDefaults | null;
  testAction: (formData: FormData) => Promise<TestEmailResult>;
}) {
  const t = useTranslations("smtp");
  const [testResult, setTestResult] = useState<TestEmailResult | null>(null);
  const [isTesting, startTest] = useTransition();

  function sendTest(event: React.MouseEvent<HTMLButtonElement>) {
    const formData = new FormData(event.currentTarget.form!);
    startTest(async () => setTestResult(await testAction(formData)));
  }

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row">
        <Field
          name="host"
          label={t("host")}
          placeholder={t("hostPlaceholder")}
          initialValue={initial?.host}
          state={state}
        />
        <Field
          name="port"
          numeric
          label={t("port")}
          placeholder={t("portPlaceholder")}
          initialValue={initial?.port}
          state={state}
          className="sm:max-w-36"
        />
      </div>
      <div className="flex flex-col gap-4 sm:flex-row">
        <Field
          name="username"
          label={t("username")}
          placeholder={t("usernamePlaceholder")}
          autoComplete="off"
          initialValue={initial?.username}
          state={state}
        />
        <Field
          name="password"
          type="password"
          label={t("password")}
          autoComplete="new-password"
          state={state}
          helperText={initial?.hasPassword ? t("keepPassword") : undefined}
        />
      </div>
      <div className="flex flex-col gap-4 sm:flex-row">
        <Field
          name="fromName"
          label={t("fromName")}
          placeholder={t("fromNamePlaceholder")}
          initialValue={initial?.fromName}
          state={state}
        />
        <Field
          name="fromAddress"
          type="email"
          label={t("fromAddress")}
          placeholder={t("fromAddressPlaceholder")}
          initialValue={initial?.fromAddress}
          state={state}
        />
      </div>
      <div>
        <Button onClick={sendTest} disabled={isTesting}>
          {isTesting ? t("sending") : t("sendTest")}
        </Button>
      </div>
      {testResult && <Alert severity={testResult.status}>{testResult.message}</Alert>}
    </>
  );
}
