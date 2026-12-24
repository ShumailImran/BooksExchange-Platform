"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAdminDisputes, resolveDispute } from "@/lib/api/admin";
import { AdminPanel, StampBadge } from "@/components/admin/AdminLedger";
import { Scale, Loader2, CheckCircle2 } from "lucide-react";

export default function AdminDisputesPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<string>("all");
  const [selectedDispute, setSelectedDispute] = useState<any | null>(null);
  const [resolutionText, setResolutionText] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["adminDisputesList", filter],
    queryFn: () => getAdminDisputes(filter === "all" ? undefined : filter),
  });

  const disputes = data?.disputes || [];

  const resolveMutation = useMutation({
    mutationFn: ({ id, status, resolution }: { id: string; status: string; resolution: string }) =>
      resolveDispute(id, status, resolution),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminDisputesList"] });
      queryClient.invalidateQueries({ queryKey: ["adminOverviewStats"] });
      setSelectedDispute(null);
      setResolutionText("");
    },
  });

  return (
    <div className="space-y-6">
      <AdminPanel
        title="Exchange Disputes"
        subtitle="Condition mismatches, unconfirmed handoffs, and frozen point adjudications"
        actions={
          <div className="flex gap-2">
            {[
              { label: "All Disputes", val: "all" },
              { label: "Open Only", val: "open" },
              { label: "Resolved", val: "resolved_in_favor_of_initiator" },
            ].map((f) => (
              <button
                key={f.val}
                onClick={() => setFilter(f.val)}
                className={`font-mono text-xs font-semibold px-3 py-1 rounded-full border transition-colors ${
                  filter === f.val
                    ? "bg-ink text-paper border-ink"
                    : "bg-paper text-ink-soft border-paper-line hover:border-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
      >
        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center text-ink-muted">
            <Loader2 className="w-8 h-8 animate-spin text-oxblood mb-2" />
            <span className="font-mono text-xs">Loading dispute records...</span>
          </div>
        ) : disputes.length === 0 ? (
          <div className="p-12 text-center text-ink-soft">
            <CheckCircle2 className="w-10 h-10 text-moss mx-auto mb-2 opacity-80" />
            <h4 className="font-display font-bold text-lg text-ink">No Active Disputes</h4>
            <p className="font-mono text-xs mt-1">All exchange handoffs and condition reports are in order.</p>
          </div>
        ) : (
          <div className="divide-y divide-paper-line">
            {/* Header */}
            <div className="hidden sm:grid grid-cols-[110px_1fr_140px_110px_110px] gap-4 px-5 py-2.5 font-mono text-[10.5px] uppercase tracking-wider text-ink-muted bg-paper/30">
              <div>Dispute ID</div>
              <div>Book & Reason</div>
              <div>Parties</div>
              <div>Status</div>
              <div className="text-right">Action</div>
            </div>

            {/* Rows */}
            {disputes.map((d: any) => {
              const id = `EX-${String(d._id).slice(-5).toUpperCase()}`;
              return (
                <div
                  key={d._id}
                  className="flex flex-col sm:grid sm:grid-cols-[110px_1fr_140px_110px_110px] gap-2 sm:gap-4 px-5 py-4 items-start sm:items-center hover:bg-paper/40 transition-colors"
                >
                  <div className="font-mono text-xs text-ink-soft font-bold">
                    {id}
                  </div>
                  <div className="min-w-0">
                    <div className="font-body text-xs font-bold text-ink">
                      {d.bookId?.title || "Book Listing"}
                    </div>
                    <div className="font-body text-xs text-ink-soft mt-0.5 truncate max-w-md">
                      &quot;{d.description}&quot;
                    </div>
                  </div>
                  <div className="font-body text-xs text-ink-soft">
                    <div className="font-medium text-ink">{d.initiatorId?.username}</div>
                    <div className="text-[11px] text-ink-muted">vs {d.accusedId?.username}</div>
                  </div>
                  <div>
                    <StampBadge status={d.status} />
                  </div>
                  <div className="flex justify-end w-full sm:w-auto">
                    <button
                      onClick={() => {
                        setSelectedDispute(d);
                        setResolutionText(d.resolution || "");
                      }}
                      className="px-3 py-1 rounded bg-ink hover:bg-oxblood text-paper font-body text-xs font-semibold transition-colors"
                    >
                      Review
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </AdminPanel>

      {/* Review Modal */}
      {selectedDispute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-paper-card border border-paper-line rounded-lg max-w-lg w-full p-6 shadow-tactile space-y-4">
            <div className="flex justify-between items-start border-b border-paper-line pb-3">
              <div>
                <span className="font-mono text-[10px] uppercase text-oxblood font-bold">
                  Dispute Case EX-{String(selectedDispute._id).slice(-5).toUpperCase()}
                </span>
                <h3 className="font-display font-bold text-xl text-ink">
                  {selectedDispute.bookId?.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedDispute(null)}
                className="font-mono text-sm text-ink-muted hover:text-ink"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs font-body">
              <p><strong>Reason:</strong> {selectedDispute.reason}</p>
              <p><strong>Claim:</strong> {selectedDispute.description}</p>
              <p><strong>Initiator:</strong> {selectedDispute.initiatorId?.username} ({selectedDispute.initiatorId?.email})</p>
              <p><strong>Accused:</strong> {selectedDispute.accusedId?.username} ({selectedDispute.accusedId?.email})</p>
            </div>

            <div>
              <label className="block font-mono text-[11px] uppercase tracking-wider text-ink-soft font-bold mb-1">
                Resolution Statement
              </label>
              <textarea
                value={resolutionText}
                onChange={(e) => setResolutionText(e.target.value)}
                placeholder="State the decision and action taken for points..."
                className="w-full bg-paper border border-paper-line rounded p-2.5 text-xs font-body text-ink focus:outline-none focus:border-oxblood"
                rows={3}
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-paper-line">
              <button
                onClick={() =>
                  resolveMutation.mutate({
                    id: selectedDispute._id,
                    status: "resolved_in_favor_of_initiator",
                    resolution: resolutionText || "Refunded points to initiator.",
                  })
                }
                disabled={resolveMutation.isPending}
                className="px-3.5 py-1.5 rounded bg-moss hover:bg-moss/90 text-paper font-body text-xs font-semibold disabled:opacity-50"
              >
                Favor Initiator
              </button>
              <button
                onClick={() =>
                  resolveMutation.mutate({
                    id: selectedDispute._id,
                    status: "resolved_in_favor_of_accused",
                    resolution: resolutionText || "Released points to seller/accused.",
                  })
                }
                disabled={resolveMutation.isPending}
                className="px-3.5 py-1.5 rounded bg-brass hover:bg-brass/90 text-paper font-body text-xs font-semibold disabled:opacity-50"
              >
                Favor Counterpart
              </button>
              <button
                onClick={() =>
                  resolveMutation.mutate({
                    id: selectedDispute._id,
                    status: "dismissed",
                    resolution: resolutionText || "Dismissed due to lack of evidence.",
                  })
                }
                disabled={resolveMutation.isPending}
                className="px-3 py-1.5 rounded border border-paper-line text-ink-soft hover:border-ink font-body text-xs font-semibold disabled:opacity-50"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
