"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useNewBookStore } from "@/lib/stores/newBookStore";
import { getValuationPreview, ValuationResult } from "@/lib/api/books";
import {
  BookOpen,
  CheckCircle,
  Clock,
  Coins,
  ImageIcon,
  Loader2,
  Tag,
} from "lucide-react";

export function BookFormStep4_Review() {
  const { form } = useNewBookStore();
  const [valuation, setValuation] = useState<ValuationResult | null>(null);
  const [valuationLoading, setValuationLoading] = useState(false);

  useEffect(() => {
    if (!form.title || !form.author || !form.condition) return;

    const controller = new AbortController();
    setValuationLoading(true);

    getValuationPreview({
      title: form.title,
      author: form.author,
      condition: form.condition,
      description: form.description || undefined,
      genre: form.genre.length > 0 ? form.genre : undefined,
      publishedYear: form.publishedYear ? parseInt(form.publishedYear, 10) : undefined,
    })
      .then((result) => {
        if (!controller.signal.aborted) {
          setValuation(result);
        }
      })
      .catch(() => {
        // Silently fail — user still sees estimate on submit
      })
      .finally(() => {
        if (!controller.signal.aborted) setValuationLoading(false);
      });

    return () => controller.abort();
  }, [form.title, form.author, form.condition]);

  const coverImage = form.images[0] ?? null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display font-bold text-2xl sm:text-3xl text-ink mb-1">
          Review & Submit
        </h2>
        <p className="font-body text-sm text-ink-soft">
          Confirm all details before publishing your listing. You'll earn <strong>+10 pts</strong> for listing.
        </p>
      </div>

      {/* Summary Card */}
      <div className="border border-paper-line rounded-lg bg-paper overflow-hidden">
        {/* Cover + Identity */}
        <div className="p-5 sm:p-6 flex gap-5 border-b border-dashed border-paper-line">
          <div className="relative w-20 h-24 sm:w-24 sm:h-28 rounded-md border border-paper-line bg-paper-dark/20 flex items-center justify-center shrink-0 overflow-hidden">
            {coverImage ? (
              <Image src={coverImage} alt="Cover" fill sizes="96px" className="object-cover" />
            ) : (
              <ImageIcon className="w-6 h-6 text-ink-muted opacity-50" />
            )}
          </div>
          <div>
            <h3 className="font-display font-bold text-xl text-ink leading-tight">{form.title}</h3>
            <p className="font-body text-sm text-ink-soft mt-0.5">by {form.author}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              <span className="px-2 py-0.5 border border-paper-line rounded-full font-mono text-[10px] text-ink uppercase tracking-wider">
                {form.condition}
              </span>
              {form.language && (
                <span className="px-2 py-0.5 border border-paper-line rounded-full font-mono text-[10px] text-ink-soft uppercase tracking-wider">
                  {form.language}
                </span>
              )}
              {form.publishedYear && (
                <span className="px-2 py-0.5 border border-paper-line rounded-full font-mono text-[10px] text-ink-soft uppercase tracking-wider">
                  {form.publishedYear}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="p-5 sm:p-6 border-b border-dashed border-paper-line">
          <p className="font-mono text-[10px] uppercase tracking-wider text-ink-muted mb-2">Description</p>
          <p className="font-body text-sm text-ink-soft leading-relaxed line-clamp-4">
            {form.description || <em>No description provided</em>}
          </p>
        </div>

        {/* Genre + Tags */}
        {(form.genre.length > 0 || form.tags.length > 0) && (
          <div className="p-5 sm:p-6 border-b border-dashed border-paper-line flex flex-wrap gap-2">
            {form.genre.map((g) => (
              <span key={g} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-oxblood/8 border border-oxblood/20 font-mono text-[10.5px] text-oxblood">
                <BookOpen className="w-2.5 h-2.5" />{g}
              </span>
            ))}
            {form.tags.map((t) => (
              <span key={t} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-paper-dark/40 border border-paper-line font-mono text-[10.5px] text-ink-soft">
                <Tag className="w-2.5 h-2.5" />{t}
              </span>
            ))}
          </div>
        )}

        {/* Images Count */}
        <div className="p-5 sm:p-6 border-b border-dashed border-paper-line flex items-center gap-2 font-mono text-xs text-ink-soft">
          <ImageIcon className="w-3.5 h-3.5" />
          <span>{form.images.length > 0 ? `${form.images.length} photo(s) uploaded` : "No photos added"}</span>
        </div>

        {/* AI Point Valuation */}
        <div className="p-5 sm:p-6 bg-paper-dark/20">
          <div className="flex items-center gap-2 mb-3">
            <Coins className="w-4 h-4 text-brass" />
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
              AI Point Valuation
            </span>
          </div>

          {valuationLoading ? (
            <div className="flex items-center gap-2 text-ink-soft">
              <Loader2 className="w-4 h-4 animate-spin text-brass" />
              <span className="font-mono text-xs">Calculating suggested point value...</span>
            </div>
          ) : valuation ? (
            <div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="font-display font-bold text-3xl text-brass">{valuation.suggestedPoints}</span>
                <span className="font-mono text-sm text-ink-muted">points</span>
              </div>
              {valuation.reasoning && (
                <p className="font-body text-xs text-ink-soft leading-relaxed">{valuation.reasoning}</p>
              )}
            </div>
          ) : (
            <p className="font-mono text-xs text-ink-muted">
              Final valuation will be calculated on submission.
            </p>
          )}
        </div>
      </div>

      {/* What happens next */}
      <div className="p-4 border border-moss/30 bg-moss/[0.06] rounded-md">
        <div className="flex items-start gap-3">
          <CheckCircle className="w-4 h-4 text-moss shrink-0 mt-0.5" />
          <div className="font-body text-xs text-ink-soft space-y-1">
            <p><strong className="text-ink">On submit:</strong> Your book will be listed in the catalogue immediately.</p>
            <p>You'll receive <strong className="text-moss">+10 bonus points</strong> credited to your wallet for listing.</p>
            <p>A permanent Book Passport will be created tracking this book's reader journey.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
