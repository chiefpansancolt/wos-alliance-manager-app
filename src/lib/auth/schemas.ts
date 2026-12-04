import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().trim().toLowerCase().min(1, "Enter your username or email"),
  password: z.string().min(1, "Enter your password").max(128, "Enter your password"),
});
