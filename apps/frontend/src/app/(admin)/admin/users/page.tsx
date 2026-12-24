"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAdminUsers, toggleUserBan } from "@/lib/api/admin";
import { AdminPanel } from "@/components/admin/AdminLedger";
import { Users, Loader2, Search, Shield, Ban, CheckCircle } from "lucide-react";

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  const searchTimer = React.useRef<any>();
  const handleSearchChange = (val: string) => {
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => setDebouncedSearch(val), 350);
  };

  const { data, isLoading } = useQuery({
    queryKey: ["adminUsersList", debouncedSearch, roleFilter],
    queryFn: () =>
      getAdminUsers({
        search: debouncedSearch || undefined,
        role: roleFilter === "all" ? undefined : roleFilter,
      }),
  });

  const banMutation = useMutation({
    mutationFn: (userId: string) => toggleUserBan(userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminUsersList"] });
      queryClient.invalidateQueries({ queryKey: ["adminOverviewStats"] });
    },
  });

  const users = data?.users || [];

  return (
    <div className="space-y-6">
      <AdminPanel
        title="User Platform Governance"
        subtitle="Manage member accounts, inspect reputations, points balances, and administrative roles"
        actions={
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative w-full sm:w-56">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-ink-muted" />
              <input
                type="text"
                placeholder="Search user or email..."
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                className="w-full bg-paper border border-paper-line rounded py-1 pl-8 pr-3 text-xs font-body text-ink placeholder:text-ink-muted focus:outline-none focus:border-oxblood/60"
              />
            </div>

            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-paper border border-paper-line rounded px-2.5 py-1 text-xs font-mono text-ink focus:outline-none"
            >
              <option value="all">All Roles</option>
              <option value="member">Members</option>
              <option value="moderator">Moderators</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        }
      >
        {isLoading ? (
          <div className="p-12 flex flex-col items-center justify-center text-ink-muted">
            <Loader2 className="w-8 h-8 animate-spin text-oxblood mb-2" />
            <span className="font-mono text-xs">Loading member database...</span>
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-ink-soft">
            <Users className="w-10 h-10 text-ink-muted mx-auto mb-2 opacity-50" />
            <h4 className="font-display font-bold text-lg text-ink">No Users Found</h4>
            <p className="font-mono text-xs mt-1">Try adjusting your search criteria or role filter.</p>
          </div>
        ) : (
          <div className="divide-y divide-paper-line">
            {/* Header */}
            <div className="hidden sm:grid grid-cols-[1.5fr_1.5fr_100px_90px_100px_100px] gap-4 px-5 py-2.5 font-mono text-[10.5px] uppercase tracking-wider text-ink-muted bg-paper/30">
              <div>Username</div>
              <div>Email</div>
              <div>Role</div>
              <div>Balance</div>
              <div>Status</div>
              <div className="text-right">Action</div>
            </div>

            {/* Rows */}
            {users.map((u) => (
              <div
                key={u._id}
                className="flex flex-col sm:grid sm:grid-cols-[1.5fr_1.5fr_100px_90px_100px_100px] gap-2 sm:gap-4 px-5 py-3.5 items-start sm:items-center hover:bg-paper/40 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-paper-dark border border-paper-line flex items-center justify-center font-mono text-[10px] font-bold text-ink shrink-0">
                    {u.username.slice(0, 2).toUpperCase()}
                  </div>
                  <span className="font-body text-xs font-bold text-ink truncate">
                    {u.username}
                  </span>
                </div>

                <div className="font-body text-xs text-ink-soft truncate">
                  {u.email}
                </div>

                <div>
                  <span
                    className={`font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                      u.role === "admin"
                        ? "bg-oxblood/10 border-oxblood/30 text-oxblood"
                        : u.role === "moderator"
                        ? "bg-brass/10 border-brass/30 text-brass"
                        : "bg-paper border-paper-line text-ink-soft"
                    }`}
                  >
                    {u.role}
                  </span>
                </div>

                <div className="font-mono text-xs font-bold text-brass">
                  {u.pointsBalance ?? 50} pts
                </div>

                <div>
                  {u.isBanned ? (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase font-bold text-oxblood">
                      <Ban className="w-3 h-3" /> Banned
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase font-bold text-moss">
                      <CheckCircle className="w-3 h-3" /> Active
                    </span>
                  )}
                </div>

                <div className="flex justify-end w-full sm:w-auto">
                  {u.role !== "admin" && (
                    <button
                      onClick={() => banMutation.mutate(u._id)}
                      disabled={banMutation.isPending}
                      className={`px-3 py-1 rounded font-body text-xs font-semibold transition-colors disabled:opacity-50 ${
                        u.isBanned
                          ? "bg-moss text-paper hover:bg-moss/90"
                          : "border border-oxblood text-oxblood hover:bg-oxblood/10"
                      }`}
                    >
                      {u.isBanned ? "Unban" : "Ban User"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminPanel>
    </div>
  );
}
