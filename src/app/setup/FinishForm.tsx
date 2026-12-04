"use client";

import { FormFooter, SubmitButton } from "@/app/_shared/forms/FormFooter";
import { finishSetup } from "./actions";

export function FinishForm({ children }: { children: React.ReactNode }) {
  return (
    <form action={finishSetup} className="flex flex-col gap-5">
      {children}
      <FormFooter backHref="/setup/email">
        <SubmitButton>Finish setup</SubmitButton>
      </FormFooter>
    </form>
  );
}
