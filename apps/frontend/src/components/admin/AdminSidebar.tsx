"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/stores/authStore";
import { useQuery } from "@tanstack/react-query";
import { getAdminOverview } from "@/lib/api/admin";
import {
  Store,
  Scale,
  Flag,
  Users,
  LayoutDashboard,
  Coins,
  ArrowLeft,
  X,
} from "lucide-react";

interface AdminSidebarProps {
  onCloseMobile?: () => void;
}

export function AdminSidebar({ onCloseMobile }: AdminSidebarProps) {
  const pathname = usePathname();
  const { user } = useAuthStore();

  const { data: overview } = useQuery({
    queryKey: ["adminOverviewStats"],
    queryFn: getAdminOverview,
    staleTime: 30000,
  });

  const counts = overview?.stats || {
    flaggedContentCount: 0,
    openDisputesCount: 0,
    pendingStallsCount: 0,
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  const initials = user?.username ? user.username.slice(0, 2).toUpperCase() : "AD";

  return (
    <aside className="w-64 shrink-0 bg-ink text-paper flex flex-col h-screen sticky top-0 border-r border-paper/10 select-none">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-paper/10">
        <Link href="/admin" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-full border-[1.5px] border-paper flex items-center justify-center font-mono text-[10px] font-bold group-hover:border-oxblood group-hover:text-oxblood transition-colors shrink-0">
            B⇄E
          </div>
          <div>
            <div className="font-display font-bold text-base tracking-tight leading-tight text-paper group-hover:text-oxblood transition-colors">
              BooksExchange
            </div>
            <div className="font-mono text-[9px] uppercase tracking-widest text-[#B8C7B4] mt-0.5">
              Admin Console
            </div>
          </div>
        </Link>
        {onCloseMobile && (
          <button
            onClick={onCloseMobile}
            className="md:hidden text-paper/70 hover:text-paper p-1 rounded"
            aria-label="Close admin menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Nav items */}
      <nav className="p-3.5 flex-1 overflow-y-auto space-y-5">
        {/* Group: Overview */}
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#7C806E] px-2.5 mb-2 font-bold">
            Overview
          </div>
          <Link
            href="/admin"
            onClick={onCloseMobile}
            className={`flex items-center justify-between gap-2.5 px-2.5 py-2 rounded text-[13px] font-medium transition-all ${
              isActive("/admin")
                ? "bg-oxblood/20 text-paper border-l-2 border-oxblood font-semibold shadow-xs"
                : "text-[#C7C2AE] hover:bg-paper/5 hover:text-paper"
            }`}
          >
            <span className="flex items-center gap-2.5">
              <LayoutDashboard className="w-4 h-4 text-paper/70" />
              <span>Dashboard</span>
            </span>
          </Link>
        </div>

        {/* Group: Review Queues */}
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#7C806E] px-2.5 mb-2 font-bold">
            Review Queues
          </div>
          <div className="space-y-0.5">
            <Link
              href="/admin/moderation"
              onClick={onCloseMobile}
              className={`flex items-center justify-between gap-2.5 px-2.5 py-2 rounded text-[13px] font-medium transition-all ${
                isActive("/admin/moderation")
                  ? "bg-oxblood/20 text-paper border-l-2 border-oxblood font-semibold shadow-xs"
                  : "text-[#C7C2AE] hover:bg-paper/5 hover:text-paper"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Flag className="w-4 h-4 text-paper/70" />
                <span>Moderation Queue</span>
              </span>
              {counts.flaggedContentCount > 0 && (
                <span className="font-mono text-[10px] bg-oxblood text-paper font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {counts.flaggedContentCount}
                </span>
              )}
            </Link>

            <Link
              href="/admin/disputes"
              onClick={onCloseMobile}
              className={`flex items-center justify-between gap-2.5 px-2.5 py-2 rounded text-[13px] font-medium transition-all ${
                isActive("/admin/disputes")
                  ? "bg-oxblood/20 text-paper border-l-2 border-oxblood font-semibold shadow-xs"
                  : "text-[#C7C2AE] hover:bg-paper/5 hover:text-paper"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Scale className="w-4 h-4 text-paper/70" />
                <span>Disputes</span>
              </span>
              {counts.openDisputesCount > 0 && (
                <span className="font-mono text-[10px] bg-oxblood text-paper font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {counts.openDisputesCount}
                </span>
              )}
            </Link>

            <Link
              href="/admin/exchange-points"
              onClick={onCloseMobile}
              className={`flex items-center justify-between gap-2.5 px-2.5 py-2 rounded text-[13px] font-medium transition-all ${
                isActive("/admin/exchange-points")
                  ? "bg-oxblood/20 text-paper border-l-2 border-oxblood font-semibold shadow-xs"
                  : "text-[#C7C2AE] hover:bg-paper/5 hover:text-paper"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Store className="w-4 h-4 text-paper/70" />
                <span>Exchange Stalls</span>
              </span>
              {counts.pendingStallsCount > 0 && (
                <span className="font-mono text-[10px] bg-paper/20 text-paper font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center">
                  {counts.pendingStallsCount}
                </span>
              )}
            </Link>

            <Link
              href="/admin#farming"
              onClick={onCloseMobile}
              className="flex items-center justify-between gap-2.5 px-2.5 py-2 rounded text-[13px] font-medium text-[#C7C2AE] hover:bg-paper/5 hover:text-paper transition-all"
            >
              <span className="flex items-center gap-2.5">
                <Coins className="w-4 h-4 text-paper/70" />
                <span>Points & Farming</span>
              </span>
            </Link>
          </div>
        </div>

        {/* Group: Platform */}
        <div>
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#7C806E] px-2.5 mb-2 font-bold">
            Platform
          </div>
          <div className="space-y-0.5">
            <Link
              href="/admin/users"
              onClick={onCloseMobile}
              className={`flex items-center justify-between gap-2.5 px-2.5 py-2 rounded text-[13px] font-medium transition-all ${
                isActive("/admin/users")
                  ? "bg-oxblood/20 text-paper border-l-2 border-oxblood font-semibold shadow-xs"
                  : "text-[#C7C2AE] hover:bg-paper/5 hover:text-paper"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Users className="w-4 h-4 text-paper/70" />
                <span>Users</span>
              </span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Sidebar Footer: Current Admin & Return to Storefront */}
      <div className="p-4 border-t border-paper/10 space-y-3 bg-black/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-moss text-paper flex items-center justify-center font-mono text-xs font-bold shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-paper truncate">
              {user?.username || "Admin"}
            </div>
            <div className="font-mono text-[9px] uppercase tracking-wider text-[#9CA090]">
              Administrator
            </div>
          </div>
        </div>

        <Link
          href="/books"
          className="flex items-center justify-center gap-2 w-full py-1.5 px-2.5 rounded bg-paper/10 hover:bg-paper/20 text-paper text-xs font-mono uppercase tracking-wider transition-colors border border-paper/15"
          title="Return to the public reader storefront"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Storefront</span>
        </Link>
      </div>
    </aside>
  );
}
