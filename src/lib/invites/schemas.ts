import { z } from "zod";
import { MIN_PASSWORD_LENGTH } from "@/lib/auth/passwordPolicy";
import { EXPIRY_DAY_OPTIONS } from "./expiry";

export const inviteSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address")),
  displayName: z
    .string()
    .trim()
    .min(1, "Display name is required")
    .max(40, "At most 40 characters"),
  rank: z.enum(["R5", "R4"], { message: "Choose a rank" }),
  isSiteAdmin: z.boolean(),
  manages: z.array(z.enum(["main", "farm"])).min(1, "Choose at least one alliance"),
  expiryDays: z.coerce
    .number()
    .refine(
      (days) => (EXPIRY_DAY_OPTIONS as readonly number[]).includes(days),
      "Choose how long the link lasts",
    ),
});

export const acceptInviteSchema = z
  .object({
    displayName: z
      .string()
      .trim()
      .min(1, "Display name is required")
      .max(40, "At most 40 characters"),
    password: z
      .string()
      .min(MIN_PASSWORD_LENGTH, `At least ${MIN_PASSWORD_LENGTH} characters`)
      .max(128, "Password must be at most 128 characters"),
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });
