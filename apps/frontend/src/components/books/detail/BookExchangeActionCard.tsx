import React from "react";
import Link from "next/link";
import { Coins, CheckCircle2, Clock, Send, Heart, MapPin } from "lucide-react";

interface BookExchangeActionCardProps {
  bookId: string;
  pointValue: number;
  status: string;
  isAvailable: boolean;
  isOwner: boolean;
  isWishlisted: boolean;
  isExchanging: boolean;
  onRequestExchange: () => void;
  onToggleWishlist: () => void;
  ownerNode: React.ReactNode;
}

export function BookExchangeActionCard({
  bookId,
  pointValue,
  status,
  isAvailable,
  isOwner,
  isWishlisted,
  isExchanging,
  onRequestExchange,
  onToggleWishlist,
  ownerNode,
}: BookExchangeActionCardProps) {
  return (
    <div className="bg-paper-card border-2 border-paper-line rounded-lg p-6 shadow-md space-y-6">
      {/* Valuation & Listing Status Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-dashed border-paper-line">
        <div>
          <span className="font-mono text-xs text-ink-muted uppercase tracking-wider block mb-1">
            Exchange Valuation
          </span>
          <div className="inline-flex items-center gap-2">
            <Coins className="w-6 h-6 text-brass" aria-hidden="true" />
            <span className="font-display font-bold text-3xl text-brass">
              {pointValue} <span className="text-lg font-mono text-ink">Points</span>
            </span>
          </div>
        </div>

        <div>
          <span className="font-mono text-xs text-ink-muted uppercase tracking-wider block mb-1">
            Listing Status
          </span>
          {isAvailable ? (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-moss bg-moss/10 border border-moss/30 px-3 py-1.5 rounded-full">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              Available for Swap
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-oxblood bg-oxblood/10 border border-oxblood/30 px-3 py-1.5 rounded-full">
              <Clock className="w-4 h-4" aria-hidden="true" />
              {status}
            </span>
          )}
        </div>
      </div>

      {/* Embedded Book Owner Card */}
      {ownerNode}

      {/* CTA Trigger Actions */}
      <div className="space-y-3 pt-2">
        {!isOwner && (
          <>
            {isAvailable ? (
              <button
                onClick={onRequestExchange}
                disabled={isExchanging}
                className="w-full btn btn-primary text-base font-bold py-3.5 shadow-md flex items-center justify-center gap-2"
                aria-label={`Request Book Exchange for ${pointValue} Points`}
              >
                <Send className="w-5 h-5" aria-hidden="true" />
                {isExchanging ? "Processing Request..." : `Request Book Exchange (${pointValue} Pts)`}
              </button>
            ) : (
              <button
                disabled
                className="w-full font-body font-semibold text-sm bg-paper-dark text-ink-muted border border-paper-line py-3.5 rounded-md cursor-not-allowed text-center"
              >
                This book is currently {status.toLowerCase()}
              </button>
            )}

            <button
              onClick={onToggleWishlist}
              className="w-full btn btn-ghost text-xs font-mono uppercase tracking-wider py-2.5 flex items-center justify-center gap-2"
              aria-label={isWishlisted ? "Remove book from wishlist" : "Save book to wishlist"}
              aria-pressed={isWishlisted}
            >
              <Heart
                className={`w-4 h-4 transition-colors ${isWishlisted ? "fill-oxblood text-oxblood" : ""}`}
                aria-hidden="true"
              />
              {isWishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
            </button>
          </>
        )}

        <Link
          href={`/books/${bookId}/timeline`}
          className="w-full btn btn-ghost text-xs font-mono uppercase tracking-wider py-2.5 flex items-center justify-center gap-2"
        >
          <MapPin className="w-4 h-4" aria-hidden="true" />
          View Travel Timeline
        </Link>
      </div>
    </div>
  );
}
