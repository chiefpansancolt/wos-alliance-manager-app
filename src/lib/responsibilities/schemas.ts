import { z } from "zod";

export const responsibilitySchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(60, "At most 60 characters"),
  description: z.string().trim().max(500, "At most 500 characters"),
});
