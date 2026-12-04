import { z } from "zod";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/passwordPolicy";

const requiredText = (label: string, max: number) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required`)
    .max(max, `${label} must be at most ${max} characters`);

const optionalText = z
  .string()
  .trim()
  .transform((value) => (value === "" ? undefined : value));

export const databaseSchema = z.object({
  publicUrl: z
    .string()
    .trim()
    .pipe(
      z.url({ protocol: /^https?$/, message: "Enter a full address starting with http or https" }),
    )
    .transform((value) => new URL(value).origin),
});

export const adminSchema = z
  .object({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9._-]{3,32}$/, "Use 3 to 32 letters, numbers, dots, dashes, or underscores"),
    displayName: requiredText("Display name", 40),
    email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
    password: z
      .string()
      .max(128, "Password must be at most 128 characters")
      .refine((value) => value === "" || value.length >= MIN_PASSWORD_LENGTH, {
        message: `At least ${MIN_PASSWORD_LENGTH} characters`,
      }),
    confirmPassword: z.string(),
    rank: z.enum(["R5", "R4"], { message: "Choose your rank" }),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

const allianceFields = {
  name: requiredText("Alliance name", 40),
  tag: requiredText("Tag", 5),
  serverNumber: z.coerce
    .number({ message: "Enter a state number" })
    .int("Enter a whole number")
    .min(1, "Enter a state number")
    .max(99999, "Enter a valid state number"),
};

export const allianceSchema = z.object(allianceFields);

export const emailSchema = z.object({
  host: requiredText("SMTP host", 253),
  port: z.coerce
    .number({ message: "Enter a port" })
    .int("Enter a whole number")
    .min(1, "Enter a port between 1 and 65535")
    .max(65535, "Enter a port between 1 and 65535"),
  username: optionalText,
  password: z.string().max(256),
  fromName: requiredText("From name", 60),
  fromAddress: z.string().trim().pipe(z.email("Enter a valid email address")),
});

export type EmailInput = z.infer<typeof emailSchema>;

export function firstFieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    result[field] ??= issue.message;
  }
  return result;
}
