import { z } from "zod";

export const disputeSchema = z.object({
  exchangeId: z.string().min(1, "Exchange reference is required"),
  reason: z.enum([
    "condition_mismatch",
    "book_not_received",
    "wrong_book",
    "book_counterfeit",
    "other",
  ], {
    message: "Please select a valid dispute reason",
  }),
  description: z
    .string()
    .trim()
    .min(20, "Please provide a detailed description of the issue (at least 20 characters)")
    .max(1500, "Description cannot exceed 1500 characters"),
  evidenceImages: z.array(z.string().url()).max(5, "Maximum 5 evidence images allowed").optional(),
});

export type DisputeFormData = z.infer<typeof disputeSchema>;
