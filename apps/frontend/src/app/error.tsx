"use client";

import React, { useEffect } from "react";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Button } from "@/components/ui/Button";
import { AlertTriangle, RotateCcw, Home, BookOpen } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log unhandled runtime error for diagnostics
    console.error("Archival System Disruption:", error);
  }, [error]);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center bg-paper p-4"
      role="alert"
      aria-live="assertive"
    >
      <div className="w-full max-w-xl text-center">
        {/* Archival Error Card */}
        <div className="relative bg-paper-card border border-paper-line rounded-lg p-8 sm:p-12 shadow-tactile">
          {/* Archival Postal Stamp Graphic */}
          <div className="absolute -top-4 -right-3 z-20 w-24 h-24 rounded-full border-2 border-dashed border-oxblood text-oxblood font-mono text-[9px] font-bold uppercase tracking-wider flex items-center justify-center text-center p-2 mix-blend-multiply bg-paper/95 pointer-events-none transform rotate-12 shadow-sm">
            <span>System Fault</span>
          </div>

          <div className="flex flex-col items-center">
            {/* Warning Icon Badge */}
            <div className="w-14 h-14 rounded-full bg-oxblood/10 border border-oxblood/20 flex items-center justify-center text-oxblood mb-4 shadow-sm">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <Eyebrow className="mb-3 justify-center text-oxblood">
              Circulation Ledger Interruption
            </Eyebrow>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink mb-3 leading-snug">
              An unexpected disruption occurred.
            </h1>

            <p className="text-sm sm:text-base text-ink-soft max-w-md leading-relaxed mb-6">
              Our archival registry encountered an unexpected error while preparing this page.
              Circulation data remains safe and intact.
            </p>

            {process.env.NODE_ENV === "development" && error?.message && (
              <div className="mb-6 max-w-md p-3 bg-oxblood/5 border border-oxblood/20 rounded font-mono text-xs text-oxblood text-left break-words overflow-auto max-h-32">
                {error.message}
              </div>
            )}

            {error?.digest && (
              <div className="mb-6 px-3 py-1.5 bg-paper rounded border border-paper-line inline-block font-mono text-xs text-ink-muted">
                Reference Code: {error.digest}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 w-full sm:w-auto">
              <Button onClick={() => reset()} variant="primary" size="md">
                <RotateCcw className="w-4 h-4" />
                <span>Try Again</span>
              </Button>
              <Button href="/" variant="ghost" size="md">
                <Home className="w-4 h-4" />
                <span>Return to Home</span>
              </Button>
              <Button href="/books" variant="ghost" size="md">
                <BookOpen className="w-4 h-4" />
                <span>Browse Books</span>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
