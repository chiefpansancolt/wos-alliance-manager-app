import { z } from "zod";
import type { Validation } from "@/i18n/validation";

export const createLoginSchema = (v: Validation) =>
  z.object({
    identifier: z.string().trim().toLowerCase().min(1, v("enterIdentifier")),
    password: z.string().min(1, v("enterPassword")).max(128, v("enterPassword")),
  });
