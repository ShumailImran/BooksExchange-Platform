import { z } from "zod";

// ── Reusable email field ─────────────────────────────────────────────────────
// Trim + lowercase BEFORE validating, so " Foo@Bar.com " passes instead of
// failing .email() on the raw untrimmed string.
const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.string().email("Invalid email format"));

// ── Register ───────────────────────────────────────────────────────────────────
export const registerSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be at most 30 characters")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores"
    ),
  email: emailField,
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
});

// ── Login ──────────────────────────────────────────────────────────────────────
export const loginSchema = z.object({
  email: emailField,
  password: z
    .string()
    .min(1, "Password is required"),
});

// ── Forgot Password ────────────────────────────────────────────────────────────
export const forgotPasswordSchema = z.object({
  email: emailField,
});

// ── Reset Password ─────────────────────────────────────────────────────────────
export const resetPasswordSchema = z.object({
  token: z
    .string()
    .min(1, "Reset token is required"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128, "Password must be at most 128 characters"),
});