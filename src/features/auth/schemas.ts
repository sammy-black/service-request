import { z } from "zod";

export const loginSchema = z.object({
  email: z.email().max(254),
  password: z.string().min(1).max(128),
});

export const sessionTtlSchema = z.coerce.number().int().min(60).max(2_592_000);
