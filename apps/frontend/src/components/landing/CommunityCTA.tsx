"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { ArrowRight, BookPlus } from "lucide-react";
import { useAuthStore } from "@/lib/stores/authStore";

export interface CommunityCTAProps {
  eyebrow?: string;
  title?: string;
  description?: string;
  primaryButtonText?: string;
  primaryButtonHref?: string;
  secondaryButtonText?: string;
  secondaryButtonHref?: string;
}

export function CommunityCTA({
  eyebrow = "Begin Your Provenance Log",
  title = "Give your finished books their own permanent journey.",
  description = "Join thousands of readers swapping physical volumes. List your first title in under two minutes and receive initial exchange points automatically.",
  primaryButtonText = "Create Free Reader Account",
  primaryButtonHref = "/register",
  secondaryButtonText = "Explore Live Catalogue",
  secondaryButtonHref = "/books",
}: CommunityCTAProps) {
  const [mounted, setMounted] = useState(false);
  const { isAuthenticated, isLoading } = useAuthStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const isUserAuth = mounted && !isLoading && isAuthenticated;

  // Contextual copy and actions for authenticated readers
  const resolvedEyebrow =
    isUserAuth && eyebrow === "Begin Your Provenance Log"
      ? "Continue Your Provenance Log"
      : eyebrow;

  const resolvedDescription =
    isUserAuth &&
    description ===
      "Join thousands of readers swapping physical volumes. List your first title in under two minutes and receive initial exchange points automatically."
      ? "Ready to send your next finished volume on its journey? List a title in under two minutes to earn exchange points and discover new reads."
      : description;

  const resolvedPrimaryText =
    isUserAuth && primaryButtonText === "Create Free Reader Account"
      ? "List a Book"
      : primaryButtonText;

  const resolvedPrimaryHref =
    isUserAuth && primaryButtonHref === "/register"
      ? "/books/new"
      : primaryButtonHref;

  return (
    <section className="py-8 sm:py-14 bg-paper relative overflow-hidden">
      <div className="wrap">
        <div className="bg-ink text-paper rounded-lg p-5 sm:p-10 lg:p-12 border border-ink relative overflow-hidden shadow-2xl">
          {/* Subtle Background Postal Rings Decoration */}
          <div className="absolute -right-16 -bottom-16 w-64 h-64 rounded-full border border-paper-line/20 pointer-events-none" />
          <div className="absolute -right-8 -bottom-8 w-48 h-48 rounded-full border border-paper-line/10 pointer-events-none" />

          <div className="relative z-10 max-w-2xl">
            <Eyebrow dark className="mb-2.5 sm:mb-3.5">
              {resolvedEyebrow}
            </Eyebrow>

            <h2 className="font-display text-xl sm:text-3xl lg:text-4xl font-bold text-paper leading-tight mb-3 sm:mb-4">
              {title}
            </h2>

            <p className="text-xs sm:text-base text-paper-dark leading-relaxed mb-5 sm:mb-6 max-w-xl">
              {resolvedDescription}
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-3.5 w-full sm:w-auto">
              <Button href={resolvedPrimaryHref} variant="primary" size="md" className="w-full sm:w-auto justify-center">
                <BookPlus className="w-4 h-4" />
                <span>{resolvedPrimaryText}</span>
              </Button>
              <Button
                href={secondaryButtonHref}
                variant="ghost"
                size="md"
                className="border border-paper-line/40 text-paper hover:bg-paper hover:!text-ink w-full sm:w-auto justify-center"
              >
                <span>{secondaryButtonText}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
