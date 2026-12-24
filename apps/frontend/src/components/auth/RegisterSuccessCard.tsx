"use client";

import React from "react";
import Link from "next/link";
import { Mail } from "lucide-react";

interface RegisterSuccessCardProps {
  email: string;
  redirect?: string | null;
}

export function RegisterSuccessCard({
  email,
  redirect,
}: RegisterSuccessCardProps) {
  return (
    <div className="bg-paper-card border border-paper-line rounded-lg p-8 shadow-card text-center">
      <div className="w-16 h-16 bg-moss/10 text-moss rounded-full flex items-center justify-center mx-auto mb-6">
        <Mail className="w-8 h-8" aria-hidden="true" />
      </div>
      <h1 className="font-display text-section-h2 text-ink mb-3">
        Check your email
      </h1>
      <p className="text-body text-ink-soft mb-8">
        We've sent a verification link to{" "}
        <span className="font-semibold text-ink">{email}</span>. Please verify
        your email address to log in and start using BooksExchange.
      </p>
      <Link
        href={
          redirect
            ? `/login?redirect=${encodeURIComponent(redirect)}`
            : "/login"
        }
        className="btn btn-primary w-full justify-center"
      >
        Go to Login
      </Link>
    </div>
  );
}
