import { z } from "zod";
import type { Validation } from "@/i18n/validation";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/passwordPolicy";
import { EXPIRY_DAY_OPTIONS } from "./expiry";

const createDisplayName = (v: Validation) =>
  z
    .string()
    .trim()
    .min(1, v("fieldRequired", { field: v("fields.displayName") }))
    .max(40, v("atMost", { max: 40 }));

export const createInviteSchema = (v: Validation) =>
  z.object({
    email: z
      .string()
      .trim()
      .toLowerCase()
      .refine((email) => email === "" || z.email().safeParse(email).success, v("invalidEmail"))
      .transform((email) => email || null),
    displayName: createDisplayName(v),
    rank: z.enum(["R5", "R4"], { message: v("chooseRank") }),
    isSiteAdmin: z.boolean(),
    manages: z.array(z.enum(["main", "farm"])).min(1, v("chooseAlliances")),
    expiryDays: z.coerce
      .number()
      .refine(
        (days) => (EXPIRY_DAY_OPTIONS as readonly number[]).includes(days),
        v("chooseExpiry"),
      ),
  });

export const createInviteeEmailSchema = (v: Validation) =>
  z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email(v("invalidEmail")));

export const createAcceptInviteSchema = (v: Validation) =>
  z
    .object({
      displayName: createDisplayName(v),
      password: z
        .string()
        .min(MIN_PASSWORD_LENGTH, v("atLeast", { min: MIN_PASSWORD_LENGTH }))
        .max(128, v("passwordTooLong", { max: 128 })),
      confirmPassword: z.string(),
    })
    .refine((value) => value.password === value.confirmPassword, {
      path: ["confirmPassword"],
      message: v("passwordsDoNotMatch"),
    });
