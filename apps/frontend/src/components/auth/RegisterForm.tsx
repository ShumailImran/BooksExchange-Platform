"use client";

import React, { useState } from "react";
import Link from "next/link";
import { User, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/lib/stores/authStore";
import { registerSchema } from "@/lib/validators/auth";

interface RegisterFormProps {
  onSuccess: (email: string) => void;
  redirect?: string | null;
}

export function RegisterForm({ onSuccess, redirect }: RegisterFormProps) {
  const register = useAuthStore((s) => s.register);

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const parseResult = registerSchema.safeParse({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password,
      confirmPassword,
    });

    if (!parseResult.success) {
      const errors: Record<string, string> = {};
      for (const issue of parseResult.error.issues) {
        const field = issue.path[0] as string;
        if (field && !errors[field]) {
          errors[field] = issue.message;
        }
      }
      setFieldErrors(errors);
      return false;
    }

    setFieldErrors({});
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setIsLoading(true);
    const cleanedEmail = email.trim().toLowerCase();
    try {
      await register({
        username: username.trim(),
        email: cleanedEmail,
        password,
      });
      onSuccess(cleanedEmail);
    } catch (err: any) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  return (
    <div>
      <div className="bg-paper-card border border-paper-line rounded-lg p-8 shadow-card">
        <div className="mb-8">
          <p className="eyebrow mb-3">Join the Community</p>
          <h1 className="font-display text-section-h2 text-ink">Create Account</h1>
          <p className="text-body-sm text-ink-soft mt-2">
            Start your reading journey — earn 50 bonus points on sign-up.
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 p-3 rounded-md bg-oxblood/8 border border-oxblood/20 text-oxblood text-body-sm"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Username Field */}
          <div>
            <label
              htmlFor="register-username"
              className="block text-body-sm font-semibold text-ink mb-1.5"
            >
              Username
            </label>
            <div className="relative">
              <User
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="register-username"
                name="username"
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  clearFieldError("username");
                }}
                placeholder="book_lover"
                className={`form-input pl-10 ${
                  fieldErrors.username ? "form-input-error" : ""
                }`}
                autoComplete="username"
                disabled={isLoading}
                aria-invalid={Boolean(fieldErrors.username)}
                aria-describedby={
                  fieldErrors.username ? "register-username-error" : undefined
                }
              />
            </div>
            {fieldErrors.username && (
              <p
                id="register-username-error"
                role="alert"
                className="text-oxblood text-xs mt-1"
              >
                {fieldErrors.username}
              </p>
            )}
          </div>

          {/* Email Field */}
          <div>
            <label
              htmlFor="register-email"
              className="block text-body-sm font-semibold text-ink mb-1.5"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="register-email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError("email");
                }}
                placeholder="reader@example.com"
                className={`form-input pl-10 ${
                  fieldErrors.email ? "form-input-error" : ""
                }`}
                autoComplete="email"
                disabled={isLoading}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={
                  fieldErrors.email ? "register-email-error" : undefined
                }
              />
            </div>
            {fieldErrors.email && (
              <p
                id="register-email-error"
                role="alert"
                className="text-oxblood text-xs mt-1"
              >
                {fieldErrors.email}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <label
              htmlFor="register-password"
              className="block text-body-sm font-semibold text-ink mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="register-password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError("password");
                }}
                placeholder="Min. 8 characters"
                className={`form-input pl-10 pr-10 ${
                  fieldErrors.password ? "form-input-error" : ""
                }`}
                autoComplete="new-password"
                disabled={isLoading}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password ? "register-password-error" : undefined
                }
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition-colors p-1"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <Eye className="w-4 h-4" />
                ) : (
                  <EyeOff className="w-4 h-4" />
                )}
              </button>
            </div>
            {fieldErrors.password && (
              <p
                id="register-password-error"
                role="alert"
                className="text-oxblood text-xs mt-1"
              >
                {fieldErrors.password}
              </p>
            )}
          </div>

          {/* Confirm Password Field */}
          <div>
            <label
              htmlFor="register-confirm-password"
              className="block text-body-sm font-semibold text-ink mb-1.5"
            >
              Confirm Password
            </label>
            <div className="relative">
              <Lock
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="register-confirm-password"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearFieldError("confirmPassword");
                }}
                placeholder="Repeat password"
                className={`form-input pl-10 pr-10 ${
                  fieldErrors.confirmPassword ? "form-input-error" : ""
                }`}
                autoComplete="new-password"
                disabled={isLoading}
                aria-invalid={Boolean(fieldErrors.confirmPassword)}
                aria-describedby={
                  fieldErrors.confirmPassword
                    ? "register-confirm-password-error"
                    : undefined
                }
              />
            </div>
            {fieldErrors.confirmPassword && (
              <p
                id="register-confirm-password-error"
                role="alert"
                className="text-oxblood text-xs mt-1"
              >
                {fieldErrors.confirmPassword}
              </p>
            )}
          </div>

          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            className="w-full"
          >
            Create Account
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Button>
        </form>
      </div>

      <p className="text-center text-body-sm text-ink-soft mt-6">
        Already have an account?{" "}
        <Link
          href={
            redirect
              ? `/login?redirect=${encodeURIComponent(redirect)}`
              : "/login"
          }
          className="text-oxblood hover:text-oxblood-dark font-semibold transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
