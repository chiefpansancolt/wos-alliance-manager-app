"use server";

import { revalidatePath } from "next/cache";
import type { FormState } from "@/app/_shared/forms/formState";
import { requireSiteAdmin } from "@/lib/auth/guards";
import { saveSmtpFromForm, testSmtpFromForm, type TestEmailResult } from "@/lib/email/settings";

export async function testEmailSettings(formData: FormData): Promise<TestEmailResult> {
  const admin = await requireSiteAdmin();
  return testSmtpFromForm(formData, admin.email);
}

export async function saveEmailSettings(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireSiteAdmin();
  const result = await saveSmtpFromForm(formData);
  if (!result.ok) return { fieldErrors: result.fieldErrors, values: result.values };
  revalidatePath("/admin/leadership");
  return { saved: true };
}
