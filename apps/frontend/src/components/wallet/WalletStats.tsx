import React from "react";
import { IDashboardStats } from "@/types";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";

interface WalletStatsProps {
  currentBalance: number;
  stats: IDashboardStats;
}

export function WalletStats({ currentBalance, stats }: WalletStatsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Current Balance */}
      <div className="bg-ink text-paper border border-ink rounded-lg p-5 flex flex-col gap-3 shadow-md">
        <span className="font-mono text-[11px] uppercase tracking-widest text-paper-muted">Available Balance</span>
        <div className="flex items-end gap-2 mt-auto">
          <span className="font-display font-bold text-4xl leading-none">{currentBalance}</span>
          <span className="font-mono text-xs font-bold text-brass uppercase tracking-widest mb-1">PTS</span>
        </div>
      </div>
      
      {/* Total Earned */}
      <div className="bg-paper-card border border-paper-line rounded-lg p-5 flex flex-col gap-3 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">Total Earned</span>
          <div className="w-8 h-8 rounded-full bg-moss/10 flex items-center justify-center text-moss">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
        <span className="font-display font-bold text-3xl text-ink leading-none mt-auto">+{stats.totalEarned}</span>
      </div>

      {/* Total Spent */}
      <div className="bg-paper-card border border-paper-line rounded-lg p-5 flex flex-col gap-3 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">Total Spent</span>
          <div className="w-8 h-8 rounded-full bg-oxblood/10 flex items-center justify-center text-oxblood">
            <ArrowDownRight className="w-4 h-4" />
          </div>
        </div>
        <span className="font-display font-bold text-3xl text-ink leading-none mt-auto">-{stats.totalSpent}</span>
      </div>
    </div>
  );
}
