"use client";

import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useDisputeDetail } from "@/hooks";
import { useAuthStore } from "@/lib/stores/authStore";
import { ShieldAlert, ArrowLeft, Loader2, AlertCircle, Calendar, MessageSquare, Info, CheckCircle2, XCircle, BookOpen } from "lucide-react";
import { StampBadge } from "@/components/admin/AdminLedger";

const REASON_LABELS: Record<string, string> = {
  book_not_received: "Missing Book",
  condition_mismatch: "Damaged Book",
  fraudulent_listing: "Fraudulent Listing",
  points_not_credited: "Points Not Credited",
  other: "Other",
};

const STATUS_LABELS: Record<string, string> = {
  open: "Open",
  under_review: "Under Review",
  resolved_in_favor_of_initiator: "Resolved (In Favor of Initiator)",
  resolved_in_favor_of_accused: "Resolved (In Favor of Accused)",
  dismissed: "Dismissed",
};

export default function DisputeDetailPage() {
  const { disputeId } = useParams() as { disputeId: string };
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();

  const {
    data,
    isLoading: queryLoading,
    isError,
    error: queryError,
  } = useDisputeDetail(disputeId);

  const dispute = data?.dispute ?? null;
  const isLoading = authLoading || queryLoading;
  const error = isError
    ? (queryError as any)?.response?.data?.message || (queryError as any)?.message || "Failed to load dispute details."
    : "";

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace(`/login?redirect=/disputes/${disputeId}`);
    }
  }, [disputeId, authLoading, isAuthenticated, router]);

  if (authLoading || isLoading) {
    return (
      <div className="h-[60vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-ink-muted" />
      </div>
    );
  }

  if (error || !dispute) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-4 text-center">
        <AlertCircle className="w-12 h-12 text-oxblood mx-auto mb-4" />
        <h2 className="font-display text-2xl font-bold text-ink mb-2">Dispute Not Found</h2>
        <p className="font-body text-ink-soft mb-6">{error || "This record does not exist or you don't have access to it."}</p>
        <Link href="/disputes" className="inline-block px-6 py-2 bg-paper-dark border border-paper-line rounded font-mono uppercase text-sm text-ink hover:bg-paper-line transition-colors">
          Return to My Disputes
        </Link>
      </div>
    );
  }

  // Determine user's role in this dispute
  const initiatorId = typeof dispute.initiatorId === "object" ? dispute.initiatorId._id : dispute.initiatorId;
  const isInitiator = initiatorId === user?._id;
  const roleText = isInitiator ? "Initiator (You filed this)" : "Counterpart (Filed against you)";

  const isOpen = dispute.status === "open" || dispute.status === "under_review";
  const isResolved = dispute.status.startsWith("resolved");
  const isDismissed = dispute.status === "dismissed";

  const displayReason = REASON_LABELS[dispute.reason] || dispute.reason;
  const displayStatus = STATUS_LABELS[dispute.status] || dispute.status;
  const book = typeof dispute.bookId === "object" ? dispute.bookId : null;

  return (
    <div className="max-w-3xl mx-auto py-8 px-4 sm:px-6">
      <button 
        onClick={() => router.push('/disputes')}
        className="flex items-center gap-2 text-ink-soft hover:text-ink font-mono text-xs uppercase font-bold tracking-wider mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to List
      </button>

      <div className="bg-paper-card border border-paper-line rounded-xl shadow-sm overflow-hidden">
        {/* Header */}
        <div className="p-6 sm:p-8 border-b border-paper-line bg-paper-dark relative">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <ShieldAlert className="w-32 h-32 text-ink" />
          </div>
          
          <div className="flex items-center gap-3 mb-4">
            <span className="font-mono text-sm font-bold text-ink bg-paper px-3 py-1.5 rounded border border-paper-line shadow-sm">
              CASE #{dispute._id.slice(-8).toUpperCase()}
            </span>
            <StampBadge
              status={displayStatus}
            />
          </div>
          <h1 className="font-display text-3xl font-bold text-ink relative z-10">{displayReason}</h1>
          <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 font-mono text-xs text-ink-soft relative z-10">
            <div className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" />
              Opened: {new Date(dispute.createdAt).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1.5">
              <Info className="w-4 h-4" />
              Role: <span className="font-bold text-ink">{roleText}</span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-8">
          
          {/* Admin Resolution Banner */}
          {!isOpen && (
            <div className={`p-5 rounded-lg border ${isResolved ? "bg-green-50 border-green-200 text-green-900" : "bg-paper-dark border-paper-line text-ink"}`}>
              <h3 className="font-body font-bold text-lg mb-2 flex items-center gap-2">
                {isResolved ? <CheckCircle2 className="w-5 h-5 text-green-600" /> : <XCircle className="w-5 h-5" />}
                Case {displayStatus}
              </h3>
              <p className="font-body text-sm leading-relaxed whitespace-pre-wrap">
                {dispute.resolution || dispute.aiAssessmentNotes || "No specific admin notes were provided for this resolution."}
              </p>
              <div className="mt-4 pt-4 border-t border-black/10 font-mono text-xs uppercase tracking-wider opacity-70">
                Closed on {dispute.resolvedAt ? new Date(dispute.resolvedAt).toLocaleDateString() : new Date(dispute.updatedAt).toLocaleDateString()}
              </div>
            </div>
          )}

          {/* Details Section */}
          <section>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-ink-soft mb-3 border-b border-paper-line pb-2">
              Item & Transaction Information
            </h3>
            <div className="bg-paper p-4 rounded border border-paper-line space-y-3">
              {book && (
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-ink-soft" />
                  <span className="font-body text-sm text-ink-soft">Book:</span>
                  <Link 
                    href={`/books/${book._id}`} 
                    className="font-body text-sm font-bold text-oxblood hover:underline"
                  >
                    {book.title}
                  </Link>
                  {book.condition && (
                    <span className="text-xs font-mono text-ink-muted bg-paper-dark px-2 py-0.5 rounded">
                      ({book.condition})
                    </span>
                  )}
                </div>
              )}
              <div>
                <span className="font-body text-sm text-ink-soft">Transaction / Exchange Reference: </span>
                <span className="font-mono text-sm text-ink font-bold">{dispute.transactionId || "N/A"}</span>
              </div>
              <div>
                <Link 
                  href="/exchanges" 
                  className="text-oxblood hover:underline font-body text-sm font-bold inline-block"
                >
                  View My Exchanges &rarr;
                </Link>
              </div>
            </div>
          </section>

          {/* Description Section */}
          <section>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-ink-soft mb-3 border-b border-paper-line pb-2 flex items-center gap-2">
              <MessageSquare className="w-4 h-4" />
              Report Description
            </h3>
            <div className="bg-paper p-5 rounded border border-paper-line shadow-inner">
              <p className="font-body text-[15px] leading-relaxed text-ink whitespace-pre-wrap">
                {dispute.description}
              </p>
            </div>
          </section>

          {/* Info Note for Open Status */}
          {isOpen && (
            <div className="flex items-start gap-3 p-4 bg-paper-dark rounded border border-paper-line text-sm text-ink-soft font-body">
              <Info className="w-5 h-5 shrink-0 text-ink mt-0.5" />
              <p>
                This case is currently under review by our administration team. You will be notified once a decision has been made or if additional information is required. Turnaround time is typically 24-48 hours.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
