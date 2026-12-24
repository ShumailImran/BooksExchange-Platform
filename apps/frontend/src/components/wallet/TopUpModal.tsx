"use client";

import React, { useState, useEffect } from "react";
import { X, CreditCard, Loader2, Coins, Sparkles } from "lucide-react";
import { purchasePoints } from "@/lib/api/users";

interface TopUpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PACKAGES = [
  {
    points: 50,
    price: "$5.00",
    label: "Starter Pack",
    desc: "Perfect for acquiring 1-2 standard books",
  },
  {
    points: 100,
    price: "$10.00",
    label: "Reader Pack",
    desc: "Great for regular readers & active exchanges",
  },
  {
    points: 150,
    price: "$15.00",
    label: "Collector Pack",
    desc: "Stock up your balance for multiple books",
  },
];

export function TopUpModal({ isOpen, onClose }: TopUpModalProps) {
  const [isLoadingId, setIsLoadingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Close modal on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handlePurchase = async (points: number) => {
    setIsLoadingId(points);
    setError(null);
    try {
      const { checkoutUrl } = await purchasePoints(points);
      window.location.href = checkoutUrl;
    } catch (err: any) {
      setError(err.message || "Failed to initiate checkout. Please try again.");
      setIsLoadingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6">
      {/* High-contrast dark backdrop */}
      <div 
        className="fixed inset-0 bg-ink/75 backdrop-blur-md transition-opacity animate-in fade-in duration-200" 
        onClick={onClose}
        aria-hidden="true"
      />
      
      {/* Modal Container: Bottom sheet on mobile, centered dialog on desktop */}
      <div 
        role="dialog"
        aria-modal="true"
        aria-labelledby="topup-modal-title"
        className="relative bg-[#FAF7F0] border-t-2 sm:border-2 border-brass/40 rounded-t-2xl sm:rounded-2xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5),0_0_0_1px_rgba(38,42,34,0.12)] max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in slide-in-from-bottom sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200"
      >
        {/* Mobile Drag Indicator Handle */}
        <div className="w-12 h-1 bg-ink/20 rounded-full mx-auto mt-2.5 mb-1 sm:hidden" />

        {/* Top Decorative Accent Stripe (hidden on mobile drag top) */}
        <div className="hidden sm:block h-1.5 w-full bg-gradient-to-r from-brass via-oxblood to-brass" />

        <div className="p-5 sm:p-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-4 sm:mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-brass/15 border border-brass/30 flex items-center justify-center text-brass-dark shadow-sm shrink-0">
                <Coins className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 id="topup-modal-title" className="font-display font-bold text-xl sm:text-2xl text-ink">
                    Top Up Points
                  </h2>
                  <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-brass font-bold bg-brass/10 border border-brass/20 px-2 py-0.5 rounded-full">
                    <Sparkles className="w-3 h-3" /> Instant Credit
                  </span>
                </div>
                <p className="font-body text-ink-soft text-xs sm:text-sm mt-0.5">
                  Recharge your balance to swap books immediately.
                </p>
              </div>
            </div>

            <button 
              onClick={onClose}
              aria-label="Close dialog"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-paper-dark/30 hover:bg-oxblood/10 border border-paper-line/80 hover:border-oxblood/30 flex items-center justify-center text-ink-muted hover:text-oxblood transition-all shrink-0"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>

          {/* Error Notice */}
          {error && (
            <div className="mb-4 bg-oxblood/10 border border-oxblood/30 text-oxblood text-xs sm:text-sm p-3 rounded-lg font-body flex items-center gap-2">
              <span className="font-bold">Error:</span> {error}
            </div>
          )}

          {/* Mobile View: Compact, Sleek Row Cards (<sm) */}
          <div className="flex flex-col gap-2.5 sm:hidden">
            {PACKAGES.map((pkg) => {
              const isPurchasingThis = isLoadingId === pkg.points;
              return (
                <div 
                  key={pkg.points}
                  onClick={() => !isLoadingId && handlePurchase(pkg.points)}
                  className="flex items-center justify-between p-3.5 bg-white/95 rounded-xl border border-paper-line/80 active:border-brass active:bg-brass/5 transition-all shadow-xs cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-brass/10 border border-brass/25 flex flex-col items-center justify-center text-ink shrink-0">
                      <span className="font-display font-bold text-sm leading-none">{pkg.points}</span>
                      <span className="font-mono text-[8px] font-bold text-brass uppercase">PTS</span>
                    </div>
                    <div className="text-left">
                      <div className="flex items-center gap-1.5">
                        <span className="font-display font-bold text-ink text-sm">{pkg.label}</span>
                      </div>
                      <p className="font-body text-[11px] text-ink-muted leading-tight">{pkg.desc}</p>
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePurchase(pkg.points);
                    }}
                    disabled={isLoadingId !== null}
                    className="px-3.5 py-2 rounded-lg bg-oxblood text-paper font-mono text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm active:scale-95 disabled:opacity-50 shrink-0 ml-2"
                  >
                    {isPurchasingThis ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <>
                        <CreditCard className="w-3 h-3" />
                        {pkg.price}
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Desktop View: 3-Column Card Grid (>=sm) */}
          <div className="hidden sm:grid sm:grid-cols-3 gap-4">
            {PACKAGES.map((pkg) => {
              const isPurchasingThis = isLoadingId === pkg.points;
              return (
                <div 
                  key={pkg.points}
                  className="group relative bg-white/90 hover:bg-white border-2 border-paper-line/80 hover:border-brass rounded-xl p-5 flex flex-col justify-between text-center transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
                >
                  <div>
                    {/* Badge Label */}
                    <div className="font-mono text-[11px] font-bold tracking-wider text-ink-soft uppercase bg-paper-dark/40 group-hover:bg-brass/15 group-hover:text-brass-dark px-2.5 py-1 rounded-full w-fit mx-auto mb-3 transition-colors">
                      {pkg.label}
                    </div>

                    {/* Points Value */}
                    <div className="my-2 flex items-baseline justify-center gap-1">
                      <span className="font-display font-black text-4xl text-ink group-hover:text-brass-dark transition-colors tracking-tight">
                        {pkg.points}
                      </span>
                      <span className="font-mono text-xs font-bold text-brass uppercase tracking-widest">
                        PTS
                      </span>
                    </div>

                    {/* Price */}
                    <p className="font-mono text-base font-bold text-ink mb-1.5">
                      {pkg.price} <span className="text-xs font-normal text-ink-muted">USD</span>
                    </p>

                    {/* Description */}
                    <p className="font-body text-ink-soft text-xs leading-relaxed mb-5">
                      {pkg.desc}
                    </p>
                  </div>

                  {/* Buy Button */}
                  <button
                    onClick={() => handlePurchase(pkg.points)}
                    disabled={isLoadingId !== null}
                    className="w-full py-2.5 px-3 rounded-lg font-mono text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 bg-oxblood text-paper hover:bg-oxblood-dark active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed shadow-sm transition-all"
                  >
                    {isPurchasingThis ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Redirecting...
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-3.5 h-3.5" />
                        Purchase
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
