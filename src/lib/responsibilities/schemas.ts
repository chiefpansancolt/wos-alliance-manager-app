import { z } from "zod";
import type { Validation } from "@/i18n/validation";

export const createResponsibilitySchema = (v: Validation) =>
  z.object({
    name: z
      .string()
      .trim()
      .min(1, v("fieldRequired", { field: v("fields.name") }))
      .max(60, v("atMost", { max: 60 })),
    description: z
      .string()
      .trim()
      .max(500, v("atMost", { max: 500 })),
  });
