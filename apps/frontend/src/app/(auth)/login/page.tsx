"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/lib/stores/authStore";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const login = useAuthStore((s) => s.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const validate = () => {
    const errors: { email?: string; password?: string } = {};
    if (!email.trim()) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Invalid email format";
    if (!password) errors.password = "Password is required";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;

    setIsLoading(true);
    try {
      await login({ email: email.trim().toLowerCase(), password });
      const loggedInUser = useAuthStore.getState().user;
      if (redirect && redirect.startsWith("/") && !redirect.startsWith("//")) {
        router.push(redirect);
      } else if (loggedInUser?.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/books");
      }
    } catch (err: any) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      {/* Card */}
      <div className="bg-paper-card border border-paper-line rounded-lg p-8 shadow-card">
        {/* Header */}
        <div className="mb-8">
          <p className="eyebrow mb-3">Welcome Back</p>
          <h1 className="font-display text-section-h2 text-ink">Sign In</h1>
          <p className="text-body-sm text-ink-soft mt-2">
            Enter your credentials to access your book collection.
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
            <label htmlFor="login-email" className="block text-body-sm font-semibold text-ink mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none" />
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setFieldErrors((p) => ({ ...p, email: undefined })); }}
                placeholder="reader@example.com"
                className={`form-input pl-10 ${fieldErrors.email ? "form-input-error" : ""}`}
                autoComplete="email"
                disabled={isLoading}
              />
            </div>
            {fieldErrors.email && (
              <p className="text-oxblood text-xs mt-1">{fieldErrors.email}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="login-password" className="block text-body-sm font-semibold text-ink mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted pointer-events-none" />
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => { setPassword(e.target.value); setFieldErrors((p) => ({ ...p, password: undefined })); }}
                placeholder="••••••••"
                className={`form-input pl-10 pr-10 ${fieldErrors.password ? "form-input-error" : ""}`}
                autoComplete="current-password"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition-colors"
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p className="text-oxblood text-xs mt-1">{fieldErrors.password}</p>
            )}
          </div>

          {/* Forgot Password */}
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-body-sm text-oxblood hover:text-oxblood-dark transition-colors font-medium"
            >
              Forgot your password?
            </Link>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            variant="primary"
            isLoading={isLoading}
            className="w-full"
          >
            Sign In
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>
      </div>

      {/* Register Link */}
      <p className="text-center text-body-sm text-ink-soft mt-6">
        Don&apos;t have an account?{" "}
        <Link
          href={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : "/register"}
          className="text-oxblood hover:text-oxblood-dark font-semibold transition-colors"
        >
          Create one
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-oxblood" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
