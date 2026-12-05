import { z } from "zod";
import type { Validation } from "@/i18n/validation";
import {
  STOCK_MESSAGE_MAX_LENGTH,
  STOCK_MESSAGE_TITLE_MAX_LENGTH,
  characterCount,
  normalizeLineBreaks,
} from "./limits";

export const createStockMessageSchema = (v: Validation) =>
  z.object({
    title: z
      .string()
      .trim()
      .min(1, v("fieldRequired", { field: v("fields.title") }))
      .refine((title) => characterCount(title) <= STOCK_MESSAGE_TITLE_MAX_LENGTH, {
        message: v("atMost", { max: STOCK_MESSAGE_TITLE_MAX_LENGTH }),
      }),
    body: z
      .string()
      .transform(normalizeLineBreaks)
      .pipe(
        z
          .string()
          .trim()
          .min(1, v("fieldRequired", { field: v("fields.message") }))
          .refine((body) => characterCount(body) <= STOCK_MESSAGE_MAX_LENGTH, {
            message: v("atMost", { max: STOCK_MESSAGE_MAX_LENGTH }),
          }),
      ),
  });
