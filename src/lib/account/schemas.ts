import { z } from "zod";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/passwordPolicy";
import { DATE_FORMATS, NUMBER_FORMATS, THEMES } from "@/lib/preferences";

export const profileSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9._-]{3,32}$/, "Use 3 to 32 letters, numbers, dots, dashes, or underscores"),
  displayName: z
    .string()
    .trim()
    .min(1, "Display name is required")
    .max(40, "At most 40 characters"),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password").max(128),
    newPassword: z
      .string()
      .min(MIN_PASSWORD_LENGTH, `At least ${MIN_PASSWORD_LENGTH} characters`)
      .max(128, "Password must be at most 128 characters"),
    confirmPassword: z.string(),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const preferencesSchema = z.object({
  language: z.literal("en", { message: "Only English is available so far" }),
  theme: z.enum(THEMES),
  dateFormat: z.enum(DATE_FORMATS),
  numberFormat: z.enum(NUMBER_FORMATS),
});

export const twoFactorCodeSchema = z
  .string()
  .transform((value) => value.replace(/\s/g, ""))
  .pipe(z.string().regex(/^\d{6}$/, "Enter the 6-digit code from your app"));

export const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(MIN_PASSWORD_LENGTH, `At least ${MIN_PASSWORD_LENGTH} characters`)
      .max(128, "Password must be at most 128 characters"),
    confirmPassword: z.string(),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });
