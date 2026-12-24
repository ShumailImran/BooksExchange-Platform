"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useNewBookStore } from "@/lib/stores/newBookStore";
import { createBook } from "@/lib/api/books";
import { useAuthStore } from "@/lib/stores/authStore";
import { BookFormStepper } from "./BookFormStepper";
import { BookFormStep1_Identity } from "./BookFormStep1_Identity";
import { BookFormStep2_Details } from "./BookFormStep2_Details";
import { BookFormStep3_Images } from "./BookFormStep3_Images";
import { BookFormStep4_Review } from "./BookFormStep4_Review";
import { ArrowLeft, ArrowRight, BookOpen, Loader2, Sparkles } from "lucide-react";

// ── Per-step validation ──────────────────────────────────────────────────────

function validateStep1(form: ReturnType<typeof useNewBookStore.getState>["form"]) {
  const errors: Record<string, string> = {};
  if (!form.title.trim()) errors.title = "Title is required.";
  if (!form.author.trim()) errors.author = "Author is required.";
  if (form.publishedYear) {
    const year = parseInt(form.publishedYear, 10);
    if (isNaN(year) || year < 1000 || year > new Date().getFullYear()) {
      errors.publishedYear = "Enter a valid year (1000–present).";
    }
  }
  return errors;
}

function validateStep2(form: ReturnType<typeof useNewBookStore.getState>["form"]) {
  const errors: Record<string, string> = {};
  if (form.description.trim().length < 10)
    errors.description = "Description must be at least 10 characters.";
  if (!form.condition) errors.condition = "Please select a condition.";
  if (!form.city.trim()) errors.city = "City is required.";
  if (!form.country.trim()) errors.country = "Country is required.";
  return errors;
}

function validateStep3(form: ReturnType<typeof useNewBookStore.getState>["form"]) {
  const errors: Record<string, string> = {};
  if (!form.images || form.images.length === 0) {
    errors.images = "Please upload at least one photo of the book.";
  }
  return errors;
}

// ────────────────────────────────────────────────────────────────────────────

export function NewBookContent() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const {
    step,
    form,
    errors,
    isSubmitting,
    submitError,
    isUploading,
    nextStep,
    prevStep,
    setErrors,
    setIsSubmitting,
    setSubmitError,
    resetForm,
    getPayload,
  } = useNewBookStore();

  // Redirect unauthenticated users once auth rehydration is complete
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace("/login?redirect=/books/new");
    }
  }, [isLoading, isAuthenticated, router]);

  // Cleanup store on unmount
  useEffect(() => () => resetForm(), []);

  // ── Step navigation ──────────────────────────────────────────────────────
  const handleNext = () => {
    let stepErrors: Record<string, string> = {};
    if (step === 1) stepErrors = validateStep1(form);
    if (step === 2) stepErrors = validateStep2(form);
    if (step === 3) stepErrors = validateStep3(form);

    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors as any);
      return;
    }
    nextStep();
  };

  // ── Submission ───────────────────────────────────────────────────────────
  const handleSubmit = async () => {
    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const payload = getPayload();
      const result = await createBook(payload);
      resetForm();
      router.push(`/books/${result.book._id}?listed=1`);
    } catch (err: any) {
      setSubmitError(err?.message || "Failed to list your book. Please try again.");
      setIsSubmitting(false);
    }
  };

  const isLastStep = step === 4;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-oxblood" />
      </div>
    );
  }

  if (!isAuthenticated || !user) return null;

  return (
    <div className="min-h-screen bg-paper py-12 sm:py-16 px-4 sm:px-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 sm:mb-10">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-9 h-9 rounded-full bg-oxblood/10 border border-oxblood/20 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-oxblood" />
            </div>
            <span className="font-mono text-xs uppercase tracking-widest text-oxblood font-bold">
              List a Book
            </span>
          </div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-ink leading-tight">
            Share Your Book<br />
            <span className="text-oxblood italic">with the World</span>
          </h1>
          <p className="mt-2 font-body text-sm text-ink-soft max-w-md">
            Every book listed earns you <strong>+10 points</strong> and a permanent Book Passport tracking its journey across readers.
          </p>
        </div>

        {/* Stepper */}
        <BookFormStepper currentStep={step} />

        {/* Form Card */}
        <div className="bg-paper-card border border-paper-line rounded-lg shadow-card p-6 sm:p-8">
          {step === 1 && <BookFormStep1_Identity />}
          {step === 2 && <BookFormStep2_Details />}
          {step === 3 && <BookFormStep3_Images />}
          {step === 4 && <BookFormStep4_Review />}

          {/* Global submit error */}
          {submitError && (
            <div className="mt-5 p-3 border border-oxblood/40 bg-oxblood/5 rounded font-mono text-xs text-oxblood">
              {submitError}
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-dashed border-paper-line">
            <button
              type="button"
              onClick={prevStep}
              disabled={step === 1}
              className="inline-flex items-center gap-2 px-4 py-2 rounded font-mono text-xs uppercase tracking-wider text-ink-soft border border-paper-line hover:border-ink-soft hover:text-ink transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>

            {isLastStep ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting || isUploading}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-oxblood hover:bg-oxblood-hover text-paper font-mono text-xs uppercase tracking-wider font-bold transition-colors shadow-oxblood/30 shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    Publish Listing
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                disabled={isUploading}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded bg-oxblood hover:bg-oxblood-hover text-paper font-mono text-xs uppercase tracking-wider font-bold transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                Continue
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Step indicator text */}
        <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-widest text-ink-muted">
          Step {step} of 4
        </p>
      </div>
    </div>
  );
}
