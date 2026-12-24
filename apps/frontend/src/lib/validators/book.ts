import { z } from "zod";

export const bookListingSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200, "Title cannot exceed 200 characters"),
  author: z.string().trim().min(1, "Author is required").max(120, "Author cannot exceed 120 characters"),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(2000, "Description cannot exceed 2000 characters"),
  condition: z.enum(["New", "Like New", "Good", "Fair", "Poor"], {
    message: "Please select a valid book condition",
  }),
  genre: z.array(z.string()).min(1, "Select at least one genre").max(5, "Maximum 5 genres allowed"),
  images: z.array(z.string().url()).min(1, "Please upload at least one book cover image").max(5, "Maximum 5 book images allowed"),
  publishedYear: z
    .number()
    .int()
    .min(1000, "Invalid year")
    .max(new Date().getFullYear() + 1, "Published year cannot be in the future")
    .optional(),
  language: z.string().default("English"),
  location: z.object({
    city: z.string().trim().min(1, "City is required"),
    country: z.string().trim().min(1, "Country is required"),
  }),
  tags: z.array(z.string()).max(10).optional(),
});

export type BookListingFormData = z.infer<typeof bookListingSchema>;

export const bookValuationPreviewSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  author: z.string().trim().min(1, "Author is required"),
  condition: z.enum(["New", "Like New", "Good", "Fair", "Poor"]),
  description: z.string().optional(),
  genre: z.array(z.string()).optional(),
  publishedYear: z.number().int().optional(),
});

export type BookValuationPreviewData = z.infer<typeof bookValuationPreviewSchema>;
