"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ArrowRight, ArrowLeft, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { forgotPassword } from "@/lib/api/auth";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [fieldError, setFieldError] = useState("");

  const validate = () => {
    if (!email.trim()) {
      setFieldError("Email is required");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setFieldError("Invalid email format");
      return false;
    }
    setFieldError("");
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setIsLoading(true);
    try {
      await forgotPassword(email.trim().toLowerCase());
      setIsSuccess(true);
    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ── Success State ──────────────────────────────────────────────────────────
  if (isSuccess) {
    return (
      <div>
        <div className="bg-paper-card border border-paper-line rounded-lg p-8 shadow-card text-center">
          <div className="flex justify-center mb-5">
            <div className="w-14 h-14 rounded-full bg-moss/10 border border-moss/20 flex items-center justify-center">
              <CheckCircle className="w-7 h-7 text-moss" />
            </div>
          </div>
          <h1 className="font-display text-subhead-h3 text-ink mb-2">Check Your Email</h1>
          <p className="text-body-sm text-ink-soft leading-relaxed">
            If an account exists for <strong className="text-ink">{email}</strong>,
            we&apos;ve sent a password reset link. Check your inbox and spam folder.
          </p>
          <div className="mt-8">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-body-sm text-oxblood hover:text-oxblood-dark font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Sign In
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── Form State ─────────────────────────────────────────────────────────────
  return (
    <div>
      <div className="bg-paper-card border border-paper-line rounded-lg p-8 shadow-card">
        {/* Header */}
        <div className="mb-8">
          <p className="eyebrow mb-3">Account Recovery</p>
          <h1 className="font-display text-section-h2 text-ink">Forgot Password</h1>
          <p className="text-body-sm text-ink-soft mt-2">
            Enter the email address associated with your account and we&apos;ll send you a reset link.
          </p>
        </div>

        {/* Error Banner */}
        {error && (
          <div className="mb-6 p-3 rounded-md bg-oxblood/8 border border-oxblood/20 text-oxblood text-body-sm">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* Email */}
          <div>
            <label htmlFor="forgot-email" className="block text-body-sm font-semibold text-ink mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none" />
              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setFieldError(""); }}
                placeholder="reader@example.com"
                className={`form-input pl-10 ${fieldError ? "form-input-error" : ""}`}
                autoComplete="email"
                disabled={isLoading}
              />
            </div>
            {fieldError && (
              <p className="text-oxblood text-xs mt-1">{fieldError}</p>
            )}
          </div>

          {/* Submit */}
          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            className="w-full"
          >
            Send Reset Link
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>
      </div>

      {/* Back to login */}
      <p className="text-center text-body-sm text-ink-soft mt-6">
        <Link
          href="/login"
          className="inline-flex items-center gap-1.5 text-oxblood hover:text-oxblood-dark font-semibold transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Sign In
        </Link>
      </p>
    </div>
  );
}
