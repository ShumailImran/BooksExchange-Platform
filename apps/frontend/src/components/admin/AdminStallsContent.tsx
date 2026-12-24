"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAdminExchangePoints,
  updateExchangePointStatus,
  updateExchangePointAdmin,
  deleteExchangePointAdmin,
} from "@/lib/api/exchangePoints";
import { IExchangePoint } from "@/types";
import { AdminStallCard } from "./AdminStallCard";
import { EditStallModal } from "./EditStallModal";
import {
  Store,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RotateCcw,
  Clock,
  ShieldCheck,
  XCircle,
  Layers,
} from "lucide-react";

type StatusTab = "pending" | "approved" | "rejected" | "all";

export function AdminStallsContent() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<StatusTab>("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingStall, setEditingStall] = useState<IExchangePoint | null>(null);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [feedbackNotice, setFeedbackNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  // Fetch admin stalls with activeTab filter
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["adminExchangePoints", activeTab],
    queryFn: () => getAdminExchangePoints(activeTab),
  });

  const stalls = data?.exchangePoints || [];
  const counts = data?.counts || {
    pendingCount: 0,
    approvedCount: 0,
    rejectedCount: 0,
    totalCount: 0,
  };

  const showNotice = (type: "success" | "error", message: string) => {
    setFeedbackNotice({ type, message });
    setTimeout(() => {
      setFeedbackNotice(null);
    }, 4500);
  };

  // Status Change Action (Approve / Reject)
  const handleStatusChange = async (id: string, status: "approved" | "rejected", rejectionReason?: string) => {
    setProcessingId(id);
    try {
      await updateExchangePointStatus(id, status, rejectionReason);
      queryClient.invalidateQueries({ queryKey: ["adminExchangePoints"] });
      queryClient.invalidateQueries({ queryKey: ["adminExchangePointsCounts"] });
      queryClient.invalidateQueries({ queryKey: ["exchangePoints"] });
      showNotice("success", `Stall has been marked as ${status} successfully.`);
    } catch (err: any) {
      showNotice("error", err?.response?.data?.message || err.message || `Failed to ${status} stall.`);
    } finally {
      setProcessingId(null);
    }
  };

  // Toggle Active on Map
  const handleToggleActive = async (stall: IExchangePoint) => {
    setProcessingId(stall._id);
    const newActiveState = !stall.isActive;
    try {
      await updateExchangePointAdmin(stall._id, { isActive: newActiveState });
      queryClient.invalidateQueries({ queryKey: ["adminExchangePoints"] });
      queryClient.invalidateQueries({ queryKey: ["exchangePoints"] });
      showNotice("success", `Stall ${newActiveState ? "activated on" : "suspended from"} the live map.`);
    } catch (err: any) {
      showNotice("error", err?.response?.data?.message || err.message || "Failed to update stall active state.");
    } finally {
      setProcessingId(null);
    }
  };

  // Delete Stall
  const handleDeleteStall = async (id: string) => {
    setProcessingId(id);
    try {
      await deleteExchangePointAdmin(id);
      queryClient.invalidateQueries({ queryKey: ["adminExchangePoints"] });
      queryClient.invalidateQueries({ queryKey: ["adminExchangePointsCounts"] });
      queryClient.invalidateQueries({ queryKey: ["exchangePoints"] });
      showNotice("success", "Stall submission permanently deleted.");
    } catch (err: any) {
      showNotice("error", err?.response?.data?.message || err.message || "Failed to delete stall.");
    } finally {
      setProcessingId(null);
    }
  };

  // Handle Edit Save Complete
  const handleStallUpdated = (updated: IExchangePoint) => {
    queryClient.invalidateQueries({ queryKey: ["adminExchangePoints"] });
    queryClient.invalidateQueries({ queryKey: ["adminExchangePointsCounts"] });
    queryClient.invalidateQueries({ queryKey: ["exchangePoints"] });
    showNotice("success", `Stall "${updated.name}" updated successfully.`);
  };

  // Local filter for search query
  const filteredStalls = stalls.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) ||
      (s.address && s.address.toLowerCase().includes(q)) ||
      (s.city && s.city.toLowerCase().includes(q)) ||
      (typeof s.creatorId === "object" && (s.creatorId as any)?.username?.toLowerCase().includes(q))
    );
  });

  const tabs = [
    {
      id: "pending" as StatusTab,
      label: "Pending Review",
      icon: Clock,
      count: counts.pendingCount,
      badgeColor: "bg-brass text-ink font-bold",
    },
    {
      id: "approved" as StatusTab,
      label: "Approved Stalls",
      icon: ShieldCheck,
      count: counts.approvedCount,
      badgeColor: "bg-moss text-paper",
    },
    {
      id: "rejected" as StatusTab,
      label: "Rejected Submissions",
      icon: XCircle,
      count: counts.rejectedCount,
      badgeColor: "bg-oxblood text-paper",
    },
    {
      id: "all" as StatusTab,
      label: "All Stalls",
      icon: Layers,
      count: counts.totalCount,
      badgeColor: "bg-paper-dark text-ink-muted",
    },
  ];

  return (
    <div className="space-y-6">
      
      {/* Page Heading & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-ink leading-tight flex items-center gap-2.5">
            <Store className="w-7 h-7 text-oxblood" />
            Community Stalls Verification
          </h1>
          <p className="font-body text-sm text-ink-soft mt-1">
            Review submitted drop-off points, edit details, verify trust stamps, and govern live map stalls.
          </p>
        </div>

        {/* Search Bar */}
        <div className="w-full md:w-72 relative">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by name, city, user..."
            className="w-full bg-paper border border-paper-line rounded-lg pl-9 pr-4 py-2 text-xs font-mono text-ink placeholder:text-ink-muted focus:outline-none focus:border-oxblood"
          />
        </div>
      </div>

      {/* Floating Status / Toast Banner */}
      {feedbackNotice && (
        <div
          className={`p-3.5 rounded-lg border flex items-center gap-3 text-xs font-mono transition-all ${
            feedbackNotice.type === "success"
              ? "bg-moss/10 border-moss/40 text-moss-dark"
              : "bg-oxblood/10 border-oxblood/40 text-oxblood"
          }`}
        >
          {feedbackNotice.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-moss" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-oxblood" />
          )}
          <span className="font-semibold">{feedbackNotice.message}</span>
        </div>
      )}

      {/* Status Tabs */}
      <div className="flex items-center gap-2 border-b border-paper-line overflow-x-auto pb-px no-scrollbar">
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 px-3 sm:px-4 font-mono text-xs uppercase tracking-wider font-bold transition-colors flex items-center gap-2 whitespace-nowrap border-b-2 ${
                active
                  ? "text-oxblood border-oxblood"
                  : "text-ink-soft hover:text-ink border-transparent"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] leading-none ${tab.badgeColor}`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* List / Content Area */}
      {isLoading ? (
        <div className="space-y-4 py-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="bg-paper-card border border-paper-line rounded-lg p-6 min-h-[140px] animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="bg-paper-card border border-dashed border-oxblood/40 rounded-lg p-10 text-center space-y-3">
          <AlertCircle className="w-8 h-8 text-oxblood mx-auto opacity-75" />
          <p className="font-mono text-xs text-oxblood">Failed to load stall records.</p>
          <button
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-ink-soft hover:text-ink font-bold px-3 py-1.5 rounded border border-paper-line"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Retry
          </button>
        </div>
      ) : filteredStalls.length === 0 ? (
        <div className="bg-paper-card border border-dashed border-paper-line rounded-lg p-12 text-center space-y-2">
          <Store className="w-10 h-10 text-ink-muted opacity-40 mx-auto mb-2" />
          <h3 className="font-display font-bold text-lg text-ink">
            No stalls found
          </h3>
          <p className="font-body text-xs text-ink-soft max-w-sm mx-auto">
            {searchQuery
              ? `No stalls match your query "${searchQuery}" in the ${activeTab} category.`
              : `There are currently no stalls categorized under ${activeTab}.`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredStalls.map((stall) => (
            <AdminStallCard
              key={stall._id}
              stall={stall}
              onStatusChange={handleStatusChange}
              onToggleActive={handleToggleActive}
              onEdit={(s) => setEditingStall(s)}
              onDelete={handleDeleteStall}
              isProcessing={processingId === stall._id}
            />
          ))}
        </div>
      )}

      {/* Edit Stall Modal */}
      {editingStall && (
        <EditStallModal
          stall={editingStall}
          isOpen={true}
          onClose={() => setEditingStall(null)}
          onUpdated={handleStallUpdated}
        />
      )}
    </div>
  );
}
