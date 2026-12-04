import { z } from "zod";
import {
  ACCOUNT_TYPES,
  CHIEF_STATUSES,
  MAX_FURNACE_LEVEL,
  MIN_FURNACE_LEVEL,
  REGIONS,
  R_LEVELS,
  parsePower,
} from "./labels";

const MAX_POWER = 1_000_000_000_000;

const power = z
  .string()
  .trim()
  .min(1, "Enter a power level")
  .transform((value, ctx) => {
    const parsed = parsePower(value);
    if (parsed === null || parsed > MAX_POWER) {
      ctx.addIssue({ code: "custom", message: "Enter a number such as 312000000 or 312M" });
      return z.NEVER;
    }
    return parsed;
  });

export const chiefSchema = z
  .object({
    name: z.string().trim().min(1, "Chief name is required").max(40, "At most 40 characters"),
    gameId: z
      .string()
      .trim()
      .regex(/^\d{1,12}$/, "Use the numeric ID from the game profile"),
    rLevel: z.enum(R_LEVELS, { message: "Choose an R level" }),
    furnaceLevel: z.coerce
      .number({ message: "Choose a furnace level" })
      .int()
      .min(MIN_FURNACE_LEVEL, "Choose a furnace level")
      .max(MAX_FURNACE_LEVEL, "Choose a furnace level"),
    power,
    region: z.enum(REGIONS, { message: "Choose a region" }),
    alliance: z.enum(["main", "farm"], { message: "Choose an alliance" }),
    accountType: z.enum(ACCOUNT_TYPES, { message: "Choose an account type" }),
    mainChiefId: z
      .string()
      .trim()
      .optional()
      .transform((value) => (value ? value : undefined))
      .pipe(z.uuid("Choose a main chief").optional()),
    status: z.enum(CHIEF_STATUSES, { message: "Choose a status" }),
  })
  .refine((chief) => chief.accountType === "main" || chief.mainChiefId !== undefined, {
    path: ["mainChiefId"],
    message: "Choose the main chief this farm account belongs to",
  });

export const noteTextSchema = z
  .string()
  .trim()
  .min(1, "Write a note first")
  .max(2000, "Notes can be at most 2000 characters");
