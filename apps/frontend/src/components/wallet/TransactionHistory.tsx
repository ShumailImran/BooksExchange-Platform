import React from "react";
import { IPointTransaction } from "@/types";
import { History } from "lucide-react";
import { ActivityItem } from "@/components/dashboard/ActivityItem";

interface TransactionHistoryProps {
  transactions: IPointTransaction[];
}

export function TransactionHistory({ transactions }: TransactionHistoryProps) {
  return (
    <div className="space-y-4 mt-8">
      <h3 className="font-mono text-xs font-bold uppercase tracking-widest text-moss flex items-center gap-2">
        <History className="w-4 h-4" />
        Full Transaction History
      </h3>
      
      <div className="bg-paper-card border border-paper-line rounded-lg overflow-hidden">
        {transactions.length > 0 ? (
          <div className="px-5">
            {transactions.map(tx => (
              <ActivityItem key={tx._id} transaction={tx} />
            ))}
          </div>
        ) : (
          <div className="p-8 text-center text-ink-muted">
            <p className="font-body text-sm">No transactions yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
