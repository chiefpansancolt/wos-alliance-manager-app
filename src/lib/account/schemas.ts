import { z } from "zod";
import { SUPPORTED_LOCALES } from "@/i18n/locales";
import type { Validation } from "@/i18n/validation";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/passwordPolicy";
import { DATE_FORMATS, NUMBER_FORMATS, THEMES } from "@/lib/preferences";

export const createProfileSchema = (v: Validation) =>
  z.object({
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9._-]{3,32}$/, v("usernameFormat")),
    displayName: z
      .string()
      .trim()
      .min(1, v("fieldRequired", { field: v("fields.displayName") }))
      .max(40, v("atMost", { max: 40 })),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email(v("invalidEmail"))),
  });

export const preferencesSchema = z.object({
  language: z.enum(SUPPORTED_LOCALES),
  theme: z.enum(THEMES),
  dateFormat: z.enum(DATE_FORMATS),
  numberFormat: z.enum(NUMBER_FORMATS),
});

export const createTwoFactorCodeSchema = (v: Validation) =>
  z
    .string()
    .transform((value) => value.replace(/\s/g, ""))
    .pipe(z.string().regex(/^\d{6}$/, v("enterCode")));

export const createResetPasswordSchema = (v: Validation) =>
  z
    .object({
      newPassword: z
        .string()
        .min(MIN_PASSWORD_LENGTH, v("atLeast", { min: MIN_PASSWORD_LENGTH }))
        .max(128, v("passwordTooLong", { max: 128 })),
      confirmPassword: z.string(),
    })
    .refine((value) => value.newPassword === value.confirmPassword, {
      path: ["confirmPassword"],
      message: v("passwordsDoNotMatch"),
    });

export const createPasswordChangeSchema = (v: Validation) =>
  z
    .object({
      currentPassword: z.string().min(1, v("enterCurrentPassword")).max(128),
      newPassword: z
        .string()
        .min(MIN_PASSWORD_LENGTH, v("atLeast", { min: MIN_PASSWORD_LENGTH }))
        .max(128, v("passwordTooLong", { max: 128 })),
      confirmPassword: z.string(),
    })
    .refine((value) => value.newPassword === value.confirmPassword, {
      path: ["confirmPassword"],
      message: v("passwordsDoNotMatch"),
    });
