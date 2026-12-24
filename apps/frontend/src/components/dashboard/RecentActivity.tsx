import React from "react";
import Link from "next/link";
import { IPointTransaction } from "@/types";
import { ActivityItem } from "./ActivityItem";
import { Clock, ArrowRight } from "lucide-react";

interface RecentActivityProps {
  transactions: IPointTransaction[];
}

export function RecentActivity({ transactions }: RecentActivityProps) {
  if (!transactions || transactions.length === 0) {
    return (
      <div className="bg-paper-card border border-paper-line rounded-lg p-6 text-center">
        <div className="w-12 h-12 rounded-full border-2 border-dashed border-paper-line flex items-center justify-center mx-auto mb-3 text-ink-muted">
          <Clock className="w-6 h-6" />
        </div>
        <h3 className="font-display font-bold text-base text-ink mb-1">No Activity Yet</h3>
        <p className="font-body text-sm text-ink-soft">
          Your transaction history will appear here once you list or exchange books.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-paper-card border border-paper-line rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-paper-line">
        <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-moss flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Recent Activity
        </h3>
        <Link
          href="/wallet"
          className="font-mono text-[11px] uppercase tracking-wider text-ink-soft hover:text-oxblood transition-colors inline-flex items-center gap-1"
        >
          View All
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Timeline List */}
      <div className="px-5">
        {transactions.map((tx) => (
          <ActivityItem key={tx._id} transaction={tx} />
        ))}
      </div>
    </div>
  );
}