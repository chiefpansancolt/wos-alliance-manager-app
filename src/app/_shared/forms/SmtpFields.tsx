"use client";

import { useState, useTransition } from "react";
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
          label="SMTP host"
          placeholder="smtp.example.com"
          initialValue={initial?.host}
          state={state}
        />
        <Field
          name="port"
          numeric
          label="Port"
          placeholder="587"
          initialValue={initial?.port}
          state={state}
          className="sm:max-w-36"
        />
      </div>
      <div className="flex flex-col gap-4 sm:flex-row">
        <Field
          name="username"
          label="Username"
          placeholder="you@example.com"
          autoComplete="off"
          initialValue={initial?.username}
          state={state}
        />
        <Field
          name="password"
          type="password"
          label="Password"
          autoComplete="new-password"
          state={state}
          helperText={initial?.hasPassword ? "Leave blank to keep the saved password." : undefined}
        />
      </div>
      <div className="flex flex-col gap-4 sm:flex-row">
        <Field
          name="fromName"
          label="From name"
          placeholder="Alliance Leader"
          initialValue={initial?.fromName}
          state={state}
        />
        <Field
          name="fromAddress"
          type="email"
          label="From address"
          placeholder="you@example.com"
          initialValue={initial?.fromAddress}
          state={state}
        />
      </div>
      <div>
        <Button onClick={sendTest} disabled={isTesting}>
          {isTesting ? "Sending..." : "Send test email"}
        </Button>
      </div>
      {testResult && <Alert severity={testResult.status}>{testResult.message}</Alert>}
    </>
  );
}
