import { z } from "zod";
import type { Validation } from "@/i18n/validation";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/passwordPolicy";

type FieldName = "displayName" | "allianceName" | "tag" | "smtpHost" | "fromName";

const requiredText = (v: Validation, field: FieldName, max: number) => {
  const label = v(`fields.${field}`);
  return z
    .string()
    .trim()
    .min(1, v("fieldRequired", { field: label }))
    .max(max, v("fieldTooLong", { field: label, max }));
};

const optionalText = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : value));

export const createDatabaseSchema = (v: Validation) =>
  z.object({
    publicUrl: z
      .string()
      .trim()
      .pipe(z.url({ protocol: /^https?$/, message: v("publicUrl") }))
      .transform((value) => new URL(value).origin),
  });

export const createAdminSchema = (v: Validation) =>
  z
    .object({
      username: z
        .string()
        .trim()
        .toLowerCase()
        .regex(/^[a-z0-9._-]{3,32}$/, v("usernameFormat")),
      displayName: requiredText(v, "displayName", 40),
      email: z
        .string()
        .trim()
        .toLowerCase()
        .pipe(z.email(v("invalidEmail"))),
      password: z
        .string()
        .max(128, v("passwordTooLong", { max: 128 }))
        .refine((value) => value === "" || value.length >= MIN_PASSWORD_LENGTH, {
          message: v("atLeast", { min: MIN_PASSWORD_LENGTH }),
        }),
      confirmPassword: z.string(),
      rank: z.enum(["R5", "R4"], { message: v("chooseYourRank") }),
    })
    .refine((value) => value.password === value.confirmPassword, {
      path: ["confirmPassword"],
      message: v("passwordsDoNotMatch"),
    });

export const createAllianceSchema = (v: Validation) =>
  z.object({
    name: requiredText(v, "allianceName", 40),
    tag: requiredText(v, "tag", 5),
    serverNumber: z.coerce
      .number({ message: v("enterStateNumber") })
      .int(v("wholeNumber"))
      .min(1, v("enterStateNumber"))
      .max(99999, v("validStateNumber")),
  });

export const createEmailSchema = (v: Validation) =>
  z.object({
    host: requiredText(v, "smtpHost", 253),
    port: z.coerce
      .number({ message: v("enterPort") })
      .int(v("wholeNumber"))
      .min(1, v("portRange"))
      .max(65535, v("portRange")),
    username: optionalText,
    password: z.string().max(256),
    fromName: requiredText(v, "fromName", 60),
    fromAddress: z
      .string()
      .trim()
      .pipe(z.email(v("invalidEmail"))),
  });

export type EmailInput = z.infer<ReturnType<typeof createEmailSchema>>;

export function firstFieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    result[field] ??= issue.message;
  }
  return result;
}
