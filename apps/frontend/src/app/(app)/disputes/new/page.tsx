"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createDispute, DisputeReason } from "@/lib/api/disputes";
import { fetchExchanges } from "@/lib/api/exchanges";
import { useAuthStore } from "@/lib/stores/authStore";
import { IExchange } from "@booksexchange/shared";
import { ShieldAlert, AlertCircle, Loader2 } from "lucide-react";

const REASON_MAP: Record<string, DisputeReason> = {
  "Missing Book": "book_not_received",
  "Damaged Book": "condition_mismatch",
  "Fraudulent Listing": "fraudulent_listing",
  "Other": "other",
};

function NewDisputeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialExchangeId = searchParams.get("exchangeId") || "";
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();

  const [exchanges, setExchanges] = useState<IExchange[]>([]);
  const [isLoadingExchanges, setIsLoadingExchanges] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [exchangeId, setExchangeId] = useState(initialExchangeId);
  const [reasonCategory, setReasonCategory] = useState("Missing Book");
  const [description, setDescription] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      router.replace("/login?redirect=/disputes/new");
      return;
    }
    loadExchanges();
  }, [authLoading, isAuthenticated, router]);

  const loadExchanges = async () => {
    try {
      const data = await fetchExchanges();
      setExchanges(data);
      if (!initialExchangeId && data.length > 0) {
        setExchangeId(data[0]._id);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load your recent exchanges.");
    } finally {
      setIsLoadingExchanges(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!exchangeId) {
      setError("Please select the exchange this dispute relates to.");
      return;
    }
    if (!description.trim() || description.trim().length < 20) {
      setError("Please provide a detailed description (at least 20 characters) so our moderation team can help.");
      return;
    }

    const selectedExchange = exchanges.find(ex => ex._id === exchangeId);
    if (!selectedExchange) {
      setError("Selected exchange was not found.");
      return;
    }

    const bookId = typeof selectedExchange.bookId === "object" && selectedExchange.bookId 
      ? selectedExchange.bookId._id 
      : (selectedExchange.bookId as string);

    if (!bookId) {
      setError("Could not resolve book for this exchange.");
      return;
    }

    const buyerId = typeof selectedExchange.buyerId === "object" && selectedExchange.buyerId 
      ? selectedExchange.buyerId._id 
      : (selectedExchange.buyerId as string);

    const sellerId = typeof selectedExchange.sellerId === "object" && selectedExchange.sellerId 
      ? selectedExchange.sellerId._id 
      : (selectedExchange.sellerId as string);

    // Identify counterpart: accused is the other party in the transaction
    const accusedId = user?._id === buyerId ? sellerId : buyerId;

    if (!accusedId) {
      setError("Could not determine counterpart user for this dispute.");
      return;
    }

    try {
      setIsSubmitting(true);
      const res = await createDispute({
        bookId,
        accusedId,
        transactionId: selectedExchange._id,
        reason: REASON_MAP[reasonCategory] || "other",
        description: description.trim(),
      });
      router.push(`/disputes/${res.dispute._id}`);
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to file dispute.");
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 sm:px-6">
      <div className="bg-oxblood/10 border border-oxblood/30 rounded-lg p-6 mb-8 text-oxblood">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-body font-bold text-lg mb-1">Dispute Resolution Process</h2>
            <p className="font-body text-sm opacity-90">
              When you open a dispute, our administrative moderation team will step in to review the case. False or abusive disputes may result in account termination.
            </p>
          </div>
        </div>
      </div>

      <div className="bg-paper-card border border-paper-line rounded-lg shadow-sm overflow-hidden">
        <div className="p-6 border-b border-paper-line bg-paper-dark">
          <h1 className="font-display text-2xl font-bold text-ink">File a New Dispute</h1>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="p-4 bg-oxblood/10 border border-oxblood/20 rounded text-oxblood text-sm flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label className="block font-mono text-xs font-bold text-ink-soft uppercase tracking-wider mb-2">
              Select Exchange Record
            </label>
            {authLoading || isLoadingExchanges ? (
              <div className="h-11 bg-paper-dark border border-paper-line rounded flex items-center px-4 text-ink-muted text-sm font-mono animate-pulse">
                Loading your history...
              </div>
            ) : exchanges.length === 0 ? (
              <div className="p-4 bg-paper-dark border border-paper-line rounded text-sm text-ink-soft font-body">
                No active or past exchanges found. Disputes can only be opened for items involved in an exchange.
              </div>
            ) : (
              <select
                value={exchangeId}
                onChange={(e) => setExchangeId(e.target.value)}
                className="w-full bg-paper border border-paper-line rounded px-4 py-2.5 text-ink font-body focus:outline-none focus:border-ink/50"
                required
              >
                <option value="" disabled>-- Select an Exchange --</option>
                {exchanges.map(ex => {
                  const bookTitle = typeof ex.bookId === "object" && ex.bookId ? ex.bookId.title : "Unknown Book";
                  const shortId = ex._id ? ex._id.slice(-6).toUpperCase() : "";
                  return (
                    <option key={ex._id} value={ex._id}>
                      [{ex.status}] {bookTitle} (ID: #{shortId})
                    </option>
                  );
                })}
              </select>
            )}
            <p className="text-xs text-ink-muted mt-2 font-body">Select the specific exchange request you are experiencing issues with.</p>
          </div>

          <div>
            <label className="block font-mono text-xs font-bold text-ink-soft uppercase tracking-wider mb-2">
              Reason for Dispute
            </label>
            <select
              value={reasonCategory}
              onChange={(e) => setReasonCategory(e.target.value)}
              className="w-full bg-paper border border-paper-line rounded px-4 py-2.5 text-ink font-body focus:outline-none focus:border-ink/50"
              required
            >
              <option value="Missing Book">Missing Book (Never showed up at stall / not received)</option>
              <option value="Damaged Book">Damaged Book (Significantly worse condition)</option>
              <option value="Fraudulent Listing">Fraudulent Listing (Counterfeit / Wrong Item)</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block font-mono text-xs font-bold text-ink-soft uppercase tracking-wider mb-2">
              Detailed Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-paper border border-paper-line rounded px-4 py-3 text-ink font-body focus:outline-none focus:border-ink/50 min-h-[150px] resize-y"
              placeholder="Please provide as much context as possible..."
              required
            />
            <p className="text-xs text-ink-muted mt-2 font-body">At least 20 characters required.</p>
          </div>

          <div className="pt-4 border-t border-paper-line flex justify-end gap-3">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-6 py-2.5 text-ink-soft hover:text-ink font-mono uppercase text-sm font-bold tracking-wide transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isLoadingExchanges || exchanges.length === 0}
              className="px-6 py-2.5 bg-oxblood text-paper rounded hover:bg-oxblood/90 transition-colors font-mono uppercase text-sm font-bold tracking-wide flex items-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4" />}
              Submit Case
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function NewDisputePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-ink-muted" /></div>}>
      <NewDisputeContent />
    </Suspense>
  );
}
