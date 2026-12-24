import { z } from "zod";

// Simple ObjectId format check (24 hex chars)
const objectIdRegex = /^[a-f\d]{24}$/i;

// ── Update Profile ─────────────────────────────────────────────────────────────
export const updateProfileSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").max(30).optional(),
  bio: z.string().max(500, "Bio must be at most 500 characters").optional(),
  avatarUrl: z.union([z.string().url("Invalid avatar URL"), z.literal(""), z.null()]).optional(),
});

// ── Toggle Wishlist ────────────────────────────────────────────────────────────
export const toggleWishlistSchema = z.object({
  bookId: z
    .string()
    .regex(objectIdRegex, "Invalid book ID format"),
});

// ── Purchase Points ────────────────────────────────────────────────────────────
export const purchasePointsSchema = z.object({
  points: z.coerce
    .number()
    .int("Points must be a whole number")
    .min(1, "Must purchase at least 1 point")
    .max(10000, "Cannot purchase more than 10,000 points at once"),
  amountUSD: z.coerce.number().positive().optional(),
});
