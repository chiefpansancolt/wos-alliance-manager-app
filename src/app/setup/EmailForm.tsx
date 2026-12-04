"use client";

import { useActionState, useRef, useState, useTransition } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Stack from "@mui/material/Stack";
import { Field } from "@/app/_shared/forms/Field";
import { FormFooter, SkipButton, SubmitButton } from "@/app/_shared/forms/FormFooter";
import { initialFormState } from "@/app/_shared/forms/formState";
import { saveEmail, skipEmail, testEmail, type TestEmailResult } from "./actions";

export interface EmailDefaults {
  host: string;
  port: string;
  username: string;
  fromName: string;
  fromAddress: string;
  hasPassword: boolean;
}

export function EmailForm({ initial }: { initial: EmailDefaults | null }) {
  const [state, formAction] = useActionState(saveEmail, initialFormState);
  const [testResult, setTestResult] = useState<TestEmailResult | null>(null);
  const [isTesting, startTest] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);

  function sendTest() {
    const formData = new FormData(formRef.current!);
    startTest(async () => setTestResult(await testEmail(formData)));
  }

  return (
    <form action={formAction} ref={formRef} noValidate>
      <Stack spacing={2.5}>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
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
            sx={{ minWidth: { sm: 140 } }}
          />
        </Stack>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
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
            helperText={
              initial?.hasPassword ? "Leave blank to keep the saved password." : undefined
            }
          />
        </Stack>
        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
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
        </Stack>
        <div>
          <Button
            variant="outlined"
            color="inherit"
            size="large"
            onClick={sendTest}
            disabled={isTesting}
          >
            {isTesting ? "Sending..." : "Send test email"}
          </Button>
        </div>
        {testResult && (
          <Alert severity={testResult.status} role="status">
            {testResult.message}
          </Alert>
        )}
        {state.error && <Alert severity="error">{state.error}</Alert>}
        <FormFooter backHref="/setup/alliances">
          <SkipButton action={skipEmail}>Skip for now</SkipButton>
          <SubmitButton>Continue</SubmitButton>
        </FormFooter>
      </Stack>
    </form>
  );
}
