import { z } from "zod";

const CONDITION_ENUM = ["New", "Like New", "Good", "Fair", "Poor"] as const;
const STATUS_ENUM = ["Available", "Requested", "In-Transit", "Exchanged"] as const;

// ── Create Book ────────────────────────────────────────────────────────────────
export const createBookSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200, "Title must be at most 200 characters"),
  author: z
    .string()
    .min(1, "Author is required")
    .max(200, "Author must be at most 200 characters"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(5000, "Description must be at most 5000 characters"),
  condition: z.enum(CONDITION_ENUM, {
    error: `Condition is required and must be one of: ${CONDITION_ENUM.join(", ")}`,
  }),
  location: z.object({
    city: z.string().min(1, "City is required").max(100, "City must be at most 100 characters"),
    country: z.string().min(1, "Country is required").max(100, "Country must be at most 100 characters"),
  }),
  genre: z.array(z.string().max(50)).max(10).optional(),
  images: z
    .array(z.string().url("Invalid image URL"))
    .min(1, "At least one photo of the book is required")
    .max(5, "A maximum of 5 photos can be uploaded"),
  publishedYear: z
    .number()
    .int()
    .min(1000, "Invalid year")
    .max(new Date().getFullYear() + 1, "Year cannot be in the future")
    .optional(),
  language: z.string().max(50).default("English"),
  tags: z.array(z.string().max(50)).max(20).optional(),
  isbn: z.string().max(30).optional(),
});

// ── Update Book ────────────────────────────────────────────────────────────────
export const updateBookSchema = createBookSchema
  .partial()
  .extend({
    location: z
      .object({
        city: z.string().min(1).max(100).optional(),
        country: z.string().min(1).max(100).optional(),
      })
      .optional(),
    images: z.array(z.string().min(1)).max(5, "A maximum of 5 photos can be uploaded").optional(),
  });

// ── Get Books Query ────────────────────────────────────────────────────────────
export const getBooksQuerySchema = z.object({
  search: z.string().max(200).optional(),
  genre: z
    .union([z.string().max(50), z.array(z.string().max(50))])
    .optional(),
  condition: z.enum(CONDITION_ENUM).optional(),
  status: z.union([z.enum(STATUS_ENUM), z.literal("All")]).optional().default("Available"),
  location: z.string().max(100).optional(),
  maxPoints: z.coerce.number().int().min(1).max(1000).optional(),
  sort: z.enum(["recent", "points", "title"]).optional().default("recent"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

// ── Valuation Preview ──────────────────────────────────────────────────────────
export const valuationPreviewSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(200),
  author: z
    .string()
    .min(1, "Author is required")
    .max(200),
  condition: z.enum(CONDITION_ENUM, {
    error: "Condition is required",
  }),
  description: z.string().max(5000).optional().default(""),
  genre: z.array(z.string().max(50)).optional(),
  publishedYear: z
    .number()
    .int()
    .min(1000, "Invalid year")
    .max(new Date().getFullYear() + 1, "Year cannot be in the future")
    .optional(),
});