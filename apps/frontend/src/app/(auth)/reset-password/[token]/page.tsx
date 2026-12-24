"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { resetPassword } from "@/lib/api/auth";

export default function ResetPasswordPage() {
  const router = useRouter();
  const params = useParams();
  const token = params.token as string;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isExpiredToken, setIsExpiredToken] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const errors: Record<string, string> = {};
    if (!password) errors.password = "Password is required";
    else if (password.length < 8) errors.password = "Must be at least 8 characters";
    else if (password.length > 128) errors.password = "Must be at most 128 characters";

    if (!confirmPassword) errors.confirmPassword = "Please confirm your password";
    else if (password !== confirmPassword) errors.confirmPassword = "Passwords do not match";

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const clearFieldError = (field: string) => {
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setIsLoading(true);
    try {
      await resetPassword(token, password);
      setIsSuccess(true);
      // Auto-redirect to login after 3 seconds
      setTimeout(() => router.push("/login"), 3000);
    } catch (err: any) {
      const msg = err.message || "Failed to reset password.";
      if (msg.toLowerCase().includes("invalid") || msg.toLowerCase().includes("expired")) {
        setIsExpiredToken(true);
      }
      setError(msg);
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
          <h1 className="font-display text-subhead-h3 text-ink mb-2">Password Reset!</h1>
          <p className="text-body-sm text-ink-soft leading-relaxed">
            Your password has been reset successfully. You&apos;ll be redirected to the sign-in page shortly.
          </p>
          <div className="mt-8">
            <Button href="/login" variant="primary" size="sm">
              Sign In Now
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // ── Expired / Invalid Token State ──────────────────────────────────────────
  if (isExpiredToken) {
    return (
      <div>
        <div className="bg-paper-card border border-paper-line rounded-lg p-8 shadow-card text-center">
          <div className="flex justify-center mb-5">
            <div className="w-14 h-14 rounded-full bg-oxblood/8 border border-oxblood/20 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7 text-oxblood" />
            </div>
          </div>
          <h1 className="font-display text-subhead-h3 text-ink mb-2">Link Expired</h1>
          <p className="text-body-sm text-ink-soft leading-relaxed">
            This password reset link is invalid or has expired. Please request a new one.
          </p>
          <div className="mt-8">
            <Button href="/forgot-password" variant="primary" size="sm">
              Request New Link
              <ArrowRight className="w-4 h-4" />
            </Button>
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
          <p className="eyebrow mb-3">Almost There</p>
          <h1 className="font-display text-section-h2 text-ink">Reset Password</h1>
          <p className="text-body-sm text-ink-soft mt-2">
            Choose a new password for your account. Must be at least 8 characters.
          </p>
        </div>

        {/* Error Banner */}
        {error && !isExpiredToken && (
          <div className="mb-6 p-3 rounded-md bg-oxblood/8 border border-oxblood/20 text-oxblood text-body-sm">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {/* New Password */}
          <div>
            <label htmlFor="reset-password" className="block text-body-sm font-semibold text-ink mb-1.5">
              New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none" />
              <input
                id="reset-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => { setPassword(e.target.value); clearFieldError("password"); }}
                placeholder="Min. 8 characters"
                className={`form-input pl-10 pr-10 ${fieldErrors.password ? "form-input-error" : ""}`}
                autoComplete="new-password"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition-colors"
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="text-oxblood text-xs mt-1">{fieldErrors.password}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label htmlFor="reset-confirm-password" className="block text-body-sm font-semibold text-ink mb-1.5">
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none" />
              <input
                id="reset-confirm-password"
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => { setConfirmPassword(e.target.value); clearFieldError("confirmPassword"); }}
                placeholder="Repeat new password"
                className={`form-input pl-10 ${fieldErrors.confirmPassword ? "form-input-error" : ""}`}
                autoComplete="new-password"
                disabled={isLoading}
              />
            </div>
            {fieldErrors.confirmPassword && (
              <p className="text-oxblood text-xs mt-1">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          {/* Submit */}
          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            className="w-full"
          >
            Reset Password
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>
      </div>

      {/* Back to login */}
      <p className="text-center text-body-sm text-ink-soft mt-6">
        Remembered your password?{" "}
        <Link
          href="/login"
          className="text-oxblood hover:text-oxblood-dark font-semibold transition-colors"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
