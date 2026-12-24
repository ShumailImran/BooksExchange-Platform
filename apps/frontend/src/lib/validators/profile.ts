import { z } from "zod";

export const profileUpdateSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must not exceed 30 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores"),
  bio: z.string().max(300, "Bio cannot exceed 300 characters").optional(),
  avatarUrl: z.string().url("Please provide a valid image URL").optional().or(z.literal("")),
  location: z
    .object({
      cityName: z.string().trim().optional(),
    })
    .optional(),
});

export type ProfileUpdateFormData = z.infer<typeof profileUpdateSchema>;
