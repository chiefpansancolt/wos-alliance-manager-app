"use client";

import Stack from "@mui/material/Stack";
import { FormFooter, SubmitButton } from "@/app/_shared/forms/FormFooter";
import { finishSetup } from "./actions";

export function FinishForm({ children }: { children: React.ReactNode }) {
  return (
    <form action={finishSetup}>
      <Stack spacing={2.5}>
        {children}
        <FormFooter backHref="/setup/email">
          <SubmitButton>Finish setup</SubmitButton>
        </FormFooter>
      </Stack>
    </form>
  );
}
