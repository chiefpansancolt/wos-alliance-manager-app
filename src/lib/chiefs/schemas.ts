import { z } from "zod";
import type { Validation } from "@/i18n/validation";
import {
  ACCOUNT_TYPES,
  CHIEF_STATUSES,
  MAX_FURNACE_LEVEL,
  MIN_FURNACE_LEVEL,
  R_LEVELS,
  parsePower,
} from "./labels";
import { TIME_ZONES } from "@/lib/timeZones";

const MAX_POWER = 1_000_000_000_000;

const createPowerSchema = (v: Validation) =>
  z
    .string()
    .trim()
    .min(1, v("enterPower"))
    .transform((value, ctx) => {
      const parsed = parsePower(value);
      if (parsed === null || parsed > MAX_POWER) {
        ctx.addIssue({ code: "custom", message: v("powerFormat") });
        return z.NEVER;
      }
      return parsed;
    });

export const createChiefSchema = (v: Validation) =>
  z
    .object({
      name: z
        .string()
        .trim()
        .min(1, v("fieldRequired", { field: v("fields.chiefName") }))
        .max(40, v("atMost", { max: 40 })),
      gameId: z
        .string()
        .trim()
        .regex(/^\d{1,12}$/, v("gameIdFormat")),
      rLevel: z.enum(R_LEVELS, { message: v("chooseRLevel") }),
      furnaceLevel: z.coerce
        .number({ message: v("chooseFurnaceLevel") })
        .int()
        .min(MIN_FURNACE_LEVEL, v("chooseFurnaceLevel"))
        .max(MAX_FURNACE_LEVEL, v("chooseFurnaceLevel")),
      power: createPowerSchema(v),
      region: z.enum(TIME_ZONES, { message: v("chooseRegion") }),
      alliance: z.enum(["main", "farm"], { message: v("chooseAlliance") }),
      accountType: z.enum(ACCOUNT_TYPES, { message: v("chooseAccountType") }),
      mainChiefId: z
        .string()
        .trim()
        .optional()
        .transform((value) => (value ? value : undefined))
        .pipe(z.uuid(v("chooseMainChief")).optional()),
      status: z.enum(CHIEF_STATUSES, { message: v("chooseStatus") }),
    })
    .refine((chief) => chief.accountType === "main" || chief.mainChiefId !== undefined, {
      path: ["mainChiefId"],
      message: v("chooseMainForFarm"),
    });

export const createNoteTextSchema = (v: Validation) =>
  z
    .string()
    .trim()
    .min(1, v("writeNoteFirst"))
    .max(2000, v("noteTooLong", { max: 2000 }));
