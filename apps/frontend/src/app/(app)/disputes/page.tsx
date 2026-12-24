"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";
import { useDisputes } from "@/hooks";
import { ShieldAlert, AlertTriangle, ArrowRight } from "lucide-react";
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
  resolved_in_favor_of_initiator: "Resolved",
  resolved_in_favor_of_accused: "Resolved",
  dismissed: "Dismissed",
};

export default function DisputesPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { data, isLoading: queryLoading } = useDisputes({
    enabled: isAuthenticated && !authLoading,
  });
  const disputes = data?.disputes ?? [];
  const isLoading = authLoading || queryLoading;

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?redirect=/disputes");
    }
  }, [authLoading, isAuthenticated, router]);

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-ink">My Disputes</h1>
          <p className="font-body text-ink-soft mt-1">Track the status of your reported issues and resolutions.</p>
        </div>
        <Link
          href="/disputes/new"
          className="inline-flex items-center gap-2 bg-oxblood text-paper px-5 py-2.5 rounded hover:bg-oxblood/90 transition-colors font-mono uppercase tracking-wider text-sm font-bold shadow-sm"
        >
          <ShieldAlert className="w-4 h-4" />
          File a Dispute
        </Link>
      </div>

      {authLoading || isLoading ? (
        <div className="h-64 flex items-center justify-center">
          <p className="font-mono text-ink-muted animate-pulse">Loading records...</p>
        </div>
      ) : disputes.length === 0 ? (
        <div className="bg-paper-card border border-paper-line rounded-lg p-12 text-center shadow-sm">
          <AlertTriangle className="w-12 h-12 text-ink-muted mx-auto mb-4 opacity-50" />
          <h3 className="font-body font-bold text-lg text-ink mb-2">No Disputes Found</h3>
          <p className="font-body text-ink-soft mb-6 max-w-md mx-auto">
            You haven't filed or been involved in any disputes. If you experience an issue with an exchange, you can open a case here.
          </p>
          <Link
            href="/disputes/new"
            className="inline-block border border-ink text-ink hover:bg-ink hover:text-paper px-6 py-2 rounded transition-colors font-mono uppercase tracking-wide text-xs font-bold"
          >
            File New Case
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {disputes.map((dispute) => {
            const displayReason = REASON_LABELS[dispute.reason] || dispute.reason;
            const displayStatus = STATUS_LABELS[dispute.status] || dispute.status;
            const shortId = dispute._id ? dispute._id.slice(-6).toUpperCase() : "";

            return (
              <Link key={dispute._id} href={`/disputes/${dispute._id}`}>
                <div className="bg-paper-card border border-paper-line rounded-lg p-5 hover:border-ink/30 hover:shadow-md transition-all group flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-mono text-xs font-bold text-ink bg-paper-dark px-2 py-1 rounded">
                        CASE #{shortId}
                      </span>
                      <StampBadge
                        status={displayStatus}
                      />
                    </div>
                    <h3 className="font-body font-bold text-ink text-lg">{displayReason}</h3>
                    <p className="font-body text-sm text-ink-soft mt-1 line-clamp-1 max-w-xl">
                      {dispute.description}
                    </p>
                    <p className="font-mono text-[10px] text-ink-muted mt-3 uppercase tracking-wider">
                      Filed on {new Date(dispute.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="shrink-0 text-oxblood opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 font-mono text-xs uppercase font-bold tracking-wide">
                    View Details <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
