"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAdminModeration, resolveModerationItem } from "@/lib/api/admin";
import { AdminPanel, StampBadge } from "@/components/admin/AdminLedger";
import { Flag, Loader2, CheckCircle2, Trash2 } from "lucide-react";

export default function AdminModerationPage() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<"all" | "topic" | "post">("all");

  const { data, isLoading } = useQuery({
    queryKey: ["adminModerationList"],
    queryFn: getAdminModeration,
  });

  const resolveMutation = useMutation({
    mutationFn: ({ type, id, action }: { type: "topic" | "post"; id: string; action: "approve" | "remove" }) =>
      resolveModerationItem(type, id, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminModerationList"] });
      queryClient.invalidateQueries({ queryKey: ["adminOverviewStats"] });
    },
  });

  const topics = (data?.topics || []).map((t: any) => ({
    id: `FRM-${String(t._id).slice(-4).toUpperCase()}`,
    _id: t._id,
    type: "topic" as const,
    title: t.title,
    category: t.category,
    author: t.authorId?.username || "Anonymous",
    snippet: `Category: ${t.category}`,
    status: "Pending",
  }));

  const posts = (data?.posts || []).map((p: any) => ({
    id: `PST-${String(p._id).slice(-4).toUpperCase()}`,
    _id: p._id,
    type: "post" as const,
    title: p.topicId?.title || "Discussion Post",
    category: p.topicId?.category || "Forum",
    author: p.authorId?.username || "Anonymous",
    snippet: p.body,
    status: "Pending",
  }));

  const allItems = [...topics, ...posts].filter(
    (item) => filter === "all" || item.type === filter
  );

  return (
    <div className="space-y-6">
      <AdminPanel
        title="Content Moderation Queue"
        subtitle="Review community forum topics and reader posts flagged by filters or reports"
        actions={
          <div className="flex gap-2">
            {(["all", "topic", "post"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`font-mono text-xs font-semibold px-3 py-1 rounded-full border transition-colors ${
                  filter === f
                    ? "bg-ink text-paper border-ink"
                    : "bg-paper text-ink-soft border-paper-line hover:border-ink"
                }`}
              >
                {f === "all" ? "All Items" : f === "topic" ? "Topics" : "Posts"}
              </button>
            ))}
          </div>
        }
      >
        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center text-ink-muted">
            <Loader2 className="w-8 h-8 animate-spin text-oxblood mb-2" />
            <span className="font-mono text-xs">Loading flagged content...</span>
          </div>
        ) : allItems.length === 0 ? (
          <div className="p-12 text-center text-ink-soft">
            <CheckCircle2 className="w-10 h-10 text-moss mx-auto mb-2 opacity-80" />
            <h4 className="font-display font-bold text-lg text-ink">Moderation Queue Clear</h4>
            <p className="font-mono text-xs mt-1">No community topics or comments are currently flagged for review.</p>
          </div>
        ) : (
          <div className="divide-y divide-paper-line">
            {/* Header */}
            <div className="hidden sm:grid grid-cols-[100px_1fr_130px_100px_160px] gap-4 px-5 py-2.5 font-mono text-[10.5px] uppercase tracking-wider text-ink-muted bg-paper/30">
              <div>Item ID</div>
              <div>Content Details</div>
              <div>Author</div>
              <div>Status</div>
              <div className="text-right">Actions</div>
            </div>

            {/* Rows */}
            {allItems.map((item) => (
              <div
                key={item._id}
                className="flex flex-col sm:grid sm:grid-cols-[100px_1fr_130px_100px_160px] gap-2 sm:gap-4 px-5 py-4 items-start sm:items-center hover:bg-paper/40 transition-colors"
              >
                <div className="font-mono text-xs text-ink-soft font-bold">
                  {item.id}
                </div>
                <div className="min-w-0">
                  <div className="font-body text-xs font-bold text-ink">
                    {item.title}
                  </div>
                  <div className="font-body text-xs text-ink-soft truncate mt-0.5 max-w-md">
                    {item.snippet}
                  </div>
                </div>
                <div className="font-body text-xs text-ink-soft">
                  <span className="sm:hidden font-mono text-[10px] text-ink-muted uppercase mr-1">Author:</span>
                  {item.author}
                </div>
                <div>
                  <StampBadge status={item.status} />
                </div>
                <div className="flex items-center justify-end gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                  <button
                    onClick={() => resolveMutation.mutate({ type: item.type, id: item._id, action: "approve" })}
                    disabled={resolveMutation.isPending}
                    className="px-3 py-1 rounded bg-moss hover:bg-moss/90 text-paper font-body text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => resolveMutation.mutate({ type: item.type, id: item._id, action: "remove" })}
                    disabled={resolveMutation.isPending}
                    className="px-3 py-1 rounded border border-oxblood text-oxblood hover:bg-oxblood/10 font-body text-xs font-semibold transition-colors disabled:opacity-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminPanel>
    </div>
  );
}
