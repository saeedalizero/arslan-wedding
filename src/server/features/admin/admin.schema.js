import { z } from "zod";

export const adminLoginSchema = z.object({
  password: z.string().min(1).max(256),
});

export const adminWishUpdateSchema = z.object({
  is_read: z.boolean().optional(),
  is_visible: z.boolean().optional(),
}).refine(
  (value) => value.is_read !== undefined || value.is_visible !== undefined,
  { message: "At least one moderation field is required" },
);
