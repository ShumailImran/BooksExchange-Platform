"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAdminOverview,
  resolveModerationItem,
  updateAdminStallStatus,
  handleAdminFarmingAlert,
} from "@/lib/api/admin";
import { AdminStatCard } from "./AdminStatCard";
import { AdminPanel, StampBadge } from "./AdminLedger";
import { ArrowRight, ShieldAlert, CheckCircle, Ban, RefreshCw, X } from "lucide-react";

export function AdminDashboardContent() {
  const queryClient = useQueryClient();
  const [selectedFarmingAlert, setSelectedFarmingAlert] = useState<any | null>(null);

  const { data: overview, isLoading } = useQuery({
    queryKey: ["adminOverviewStats"],
    queryFn: getAdminOverview,
    staleTime: 20000,
  });

  const resolveMutation = useMutation({
    mutationFn: ({ type, id, action }: { type: "topic" | "post"; id: string; action: "approve" | "remove" }) =>
      resolveModerationItem(type, id, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminOverviewStats"] });
    },
  });

  const stallMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "approved" | "rejected" }) =>
      updateAdminStallStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminOverviewStats"] });
    },
  });

  const farmingMutation = useMutation({
    mutationFn: (payload: { action: "freeze" | "revert_points" | "dismiss"; user1Username?: string; user2Username?: string; pointsDeduction?: number }) =>
      handleAdminFarmingAlert(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminOverviewStats"] });
      setSelectedFarmingAlert(null);
    },
  });

  const stats = overview?.stats || {
    totalUsers: 0,
    newUsersThisWeek: 0,
    flaggedContentCount: 0,
    openDisputesCount: 0,
    overdueDisputesCount: 0,
    pendingStallsCount: 0,
  };

  const queues = overview?.queues || {
    moderation: [],
    disputes: [],
    stalls: [],
    farming: [],
  };

  return (
    <div className="space-y-8">
      {/* Stat Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <AdminStatCard
          label="Total Users"
          value={isLoading ? "..." : stats.totalUsers.toLocaleString()}
          delta={`+${stats.newUsersThisWeek} this week`}
          href="/admin/users"
        />
        <AdminStatCard
          label="Flagged Content"
          value={isLoading ? "..." : stats.flaggedContentCount}
          delta={stats.flaggedContentCount > 0 ? "Needs review" : "All clean"}
          isUrgent={stats.flaggedContentCount > 0}
          href="/admin/moderation"
        />
        <AdminStatCard
          label="Open Disputes"
          value={isLoading ? "..." : stats.openDisputesCount}
          delta={
            stats.overdueDisputesCount > 0
              ? `${stats.overdueDisputesCount} overdue`
              : "In negotiation"
          }
          isUrgent={stats.overdueDisputesCount > 0}
          href="/admin/disputes"
        />
        <AdminStatCard
          label="Pending Stalls"
          value={isLoading ? "..." : stats.pendingStallsCount}
          delta={stats.pendingStallsCount > 0 ? "Awaiting verification" : "Up to date"}
          href="/admin/exchange-points"
        />
      </div>

      {/* Moderation Queue */}
      <AdminPanel
        title="Moderation queue"
        subtitle="Forum posts flagged by automated filters or reader reports"
        actions={
          <Link
            href="/admin/moderation"
            className="font-mono text-xs font-semibold text-oxblood hover:underline inline-flex items-center gap-1"
          >
            <span>Full Queue</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        }
      >
        {queues.moderation.length === 0 ? (
          <div className="p-8 text-center text-xs font-mono text-ink-muted">
            No pending flagged items in the moderation queue.
          </div>
        ) : (
          <div className="divide-y divide-paper-line">
            <div className="hidden sm:grid grid-cols-[100px_1fr_130px_110px_150px] gap-4 px-5 py-2.5 font-mono text-[10.5px] uppercase tracking-wider text-ink-muted bg-paper/30">
              <div>Post ID</div>
              <div>Content</div>
              <div>Reported By</div>
              <div>Status</div>
              <div className="text-right">Actions</div>
            </div>

            {queues.moderation.map((item) => (
              <div
                key={item._id}
                className="flex flex-col sm:grid sm:grid-cols-[100px_1fr_130px_110px_150px] gap-2 sm:gap-4 px-5 py-3.5 items-start sm:items-center hover:bg-paper/40 transition-colors"
              >
                <div className="font-mono text-xs text-ink-soft font-bold">
                  {item.id}
                </div>
                <div className="min-w-0">
                  <div className="font-body text-xs font-bold text-ink truncate">
                    &quot;{item.author}&quot; in {item.title}
                  </div>
                  <div className="font-body text-xs text-ink-soft truncate mt-0.5 max-w-md">
                    {item.bodySnippet || item.reason}
                  </div>
                </div>
                <div className="font-body text-xs text-ink-soft font-medium">
                  {item.reportedBy}
                </div>
                <div>
                  <StampBadge status={item.status} />
                </div>
                <div className="flex items-center justify-end gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => resolveMutation.mutate({ type: item.type, id: item._id, action: "approve" })}
                    disabled={resolveMutation.isPending}
                    className="px-2.5 py-1 rounded bg-moss hover:bg-moss/90 text-paper font-body text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => resolveMutation.mutate({ type: item.type, id: item._id, action: "remove" })}
                    disabled={resolveMutation.isPending}
                    className="px-2.5 py-1 rounded border border-oxblood text-oxblood hover:bg-oxblood/10 font-body text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminPanel>

      {/* Exchange Disputes */}
      <AdminPanel
        title="Exchange disputes"
        subtitle="Condition mismatches and incomplete handoffs — points frozen until resolved"
        actions={
          <Link
            href="/admin/disputes"
            className="font-mono text-xs font-semibold text-oxblood hover:underline inline-flex items-center gap-1"
          >
            <span>All Disputes</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        }
      >
        {queues.disputes.length === 0 ? (
          <div className="p-8 text-center text-xs font-mono text-ink-muted">
            No active open exchange disputes at this time.
          </div>
        ) : (
          <div className="divide-y divide-paper-line">
            <div className="hidden sm:grid grid-cols-[100px_1fr_130px_110px_100px] gap-4 px-5 py-2.5 font-mono text-[10.5px] uppercase tracking-wider text-ink-muted bg-paper/30">
              <div>Exchange</div>
              <div>Books & Reason</div>
              <div>Filed By</div>
              <div>Status</div>
              <div className="text-right">Action</div>
            </div>

            {queues.disputes.map((d) => (
              <div
                key={d._id}
                className="flex flex-col sm:grid sm:grid-cols-[100px_1fr_130px_110px_100px] gap-2 sm:gap-4 px-5 py-3.5 items-start sm:items-center hover:bg-paper/40 transition-colors"
              >
                <div className="font-mono text-xs text-ink-soft font-bold">
                  {d.id}
                </div>
                <div className="min-w-0">
                  <div className="font-body text-xs font-bold text-ink">
                    {d.bookTitle}
                  </div>
                  <div className="font-body text-xs text-ink-soft truncate mt-0.5 max-w-md">
                    &quot;{d.description}&quot;
                  </div>
                </div>
                <div className="font-body text-xs text-ink font-semibold">
                  {d.initiator}
                </div>
                <div>
                  <StampBadge status={d.status} />
                </div>
                <div className="flex justify-end w-full sm:w-auto">
                  <Link
                    href="/admin/disputes"
                    className="px-3 py-1 rounded bg-ink hover:bg-oxblood text-paper font-body text-xs font-semibold transition-colors"
                  >
                    Review
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminPanel>

      {/* Exchange Stalls Verification */}
      <AdminPanel
        title="Exchange stall verification"
        subtitle="Physical community stalls registered by readers, awaiting map publication"
        actions={
          <Link
            href="/admin/exchange-points"
            className="font-mono text-xs font-semibold text-oxblood hover:underline inline-flex items-center gap-1"
          >
            <span>Manage Stalls</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        }
      >
        {queues.stalls.length === 0 ? (
          <div className="p-8 text-center text-xs font-mono text-ink-muted">
            All registered stalls have been verified.
          </div>
        ) : (
          <div className="divide-y divide-paper-line">
            <div className="hidden sm:grid grid-cols-[100px_1fr_130px_110px_160px] gap-4 px-5 py-2.5 font-mono text-[10.5px] uppercase tracking-wider text-ink-muted bg-paper/30">
              <div>Stall ID</div>
              <div>Location Details</div>
              <div>Submitted By</div>
              <div>Status</div>
              <div className="text-right">Actions</div>
            </div>

            {queues.stalls.map((s) => (
              <div
                key={s._id}
                className="flex flex-col sm:grid sm:grid-cols-[100px_1fr_130px_110px_160px] gap-2 sm:gap-4 px-5 py-3.5 items-start sm:items-center hover:bg-paper/40 transition-colors"
              >
                <div className="font-mono text-xs text-ink-soft font-bold">
                  {s.id}
                </div>
                <div className="min-w-0">
                  <div className="font-body text-xs font-bold text-ink">
                    {s.name}
                  </div>
                  <div className="font-body text-xs text-ink-soft truncate mt-0.5 max-w-md">
                    {[s.address, s.city].filter(Boolean).join(", ") || "Location details provided"}
                  </div>
                </div>
                <div className="font-body text-xs text-ink font-semibold">
                  {s.submittedBy}
                </div>
                <div>
                  <StampBadge status={s.status} />
                </div>
                <div className="flex items-center justify-end gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => stallMutation.mutate({ id: s._id, status: "approved" })}
                    disabled={stallMutation.isPending}
                    className="px-2.5 py-1 rounded bg-moss hover:bg-moss/90 text-paper font-body text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    Verify
                  </button>
                  <button
                    onClick={() => stallMutation.mutate({ id: s._id, status: "rejected" })}
                    disabled={stallMutation.isPending}
                    className="px-2.5 py-1 rounded border border-oxblood text-oxblood hover:bg-oxblood/10 font-body text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminPanel>

      {/* Points & Farming Alerts */}
      <div id="farming">
        <AdminPanel
          title="Points & farming alerts"
          subtitle="Accounts flagged for repeated low-effort exchanges with identical counterparts"
        >
          {queues.farming.length === 0 ? (
            <div className="p-8 text-center text-xs font-mono text-ink-muted">
              No reciprocal point farming or suspicious patterns detected.
            </div>
          ) : (
            <div className="divide-y divide-paper-line">
              <div className="hidden sm:grid grid-cols-[130px_1fr_120px_100px_120px] gap-4 px-5 py-2.5 font-mono text-[10.5px] uppercase tracking-wider text-ink-muted bg-paper/30">
                <div>Accounts</div>
                <div>Pattern</div>
                <div>Points at Risk</div>
                <div>Status</div>
                <div className="text-right">Action</div>
              </div>

              {queues.farming.map((f) => (
                <div
                  key={f.id}
                  className="flex flex-col sm:grid sm:grid-cols-[130px_1fr_120px_100px_120px] gap-2 sm:gap-4 px-5 py-3.5 items-start sm:items-center hover:bg-paper/40 transition-colors"
                >
                  <div className="font-mono text-xs text-ink font-bold">
                    {f.accounts}
                  </div>
                  <div className="font-body text-xs text-ink-soft">
                    {f.pattern}
                  </div>
                  <div className="font-mono text-xs font-bold text-brass">
                    {f.pointsAtRisk}
                  </div>
                  <div>
                    <StampBadge status={f.status} />
                  </div>
                  <div className="flex justify-end w-full sm:w-auto">
                    <button
                      onClick={() => setSelectedFarmingAlert(f)}
                      className="px-3 py-1 rounded bg-ink hover:bg-oxblood text-paper font-body text-xs font-semibold transition-colors"
                    >
                      Investigate
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </AdminPanel>
      </div>

      {/* Farming Investigation Modal */}
      {selectedFarmingAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-paper-card border border-paper-line rounded-lg max-w-md w-full p-6 shadow-tactile space-y-4">
            <div className="flex justify-between items-start border-b border-paper-line pb-3">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-oxblood" />
                <h3 className="font-display font-bold text-lg text-ink">
                  Farming Pattern Investigation
                </h3>
              </div>
              <button
                onClick={() => setSelectedFarmingAlert(null)}
                className="text-ink-muted hover:text-ink font-mono text-sm"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 text-xs font-body">
              <p>
                <strong>Flagged Pair:</strong>{" "}
                <span className="font-mono font-bold text-oxblood">{selectedFarmingAlert.accounts}</span>
              </p>
              <p><strong>Observed Pattern:</strong> {selectedFarmingAlert.pattern}</p>
              <p><strong>Points at Risk:</strong> {selectedFarmingAlert.pointsAtRisk}</p>
              <p className="text-ink-muted">
                Rapid reciprocal exchanges between the same users are typically coordinated to artificially inflate reader points balance. Choose an enforcement action:
              </p>
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-paper-line">
              <button
                onClick={() => {
                  const parts = selectedFarmingAlert.accounts.split(" ⇄ ");
                  farmingMutation.mutate({
                    action: "freeze",
                    user1Username: parts[0]?.trim(),
                    user2Username: parts[1]?.trim(),
                  });
                }}
                disabled={farmingMutation.isPending}
                className="flex items-center justify-center gap-2 px-3 py-2 rounded bg-oxblood text-paper font-body text-xs font-semibold hover:bg-oxblood-dark transition-colors disabled:opacity-50"
              >
                <Ban className="w-4 h-4" />
                <span>Freeze Both Accounts</span>
              </button>

              <button
                onClick={() => {
                  const parts = selectedFarmingAlert.accounts.split(" ⇄ ");
                  farmingMutation.mutate({
                    action: "revert_points",
                    user1Username: parts[0]?.trim(),
                    user2Username: parts[1]?.trim(),
                    pointsDeduction: parseInt(selectedFarmingAlert.pointsAtRisk) || 50,
                  });
                }}
                disabled={farmingMutation.isPending}
                className="flex items-center justify-center gap-2 px-3 py-2 rounded bg-brass text-paper font-body text-xs font-semibold hover:bg-brass-dark transition-colors disabled:opacity-50"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Revert Flagged Points</span>
              </button>

              <button
                onClick={() => {
                  const parts = selectedFarmingAlert.accounts.split(" ⇄ ");
                  farmingMutation.mutate({
                    action: "dismiss",
                    user1Username: parts[0]?.trim(),
                    user2Username: parts[1]?.trim(),
                  });
                }}
                disabled={farmingMutation.isPending}
                className="px-3 py-2 rounded border border-paper-line text-ink-soft hover:border-ink font-body text-xs font-semibold transition-colors disabled:opacity-50"
              >
                Dismiss Alert (False Positive)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
