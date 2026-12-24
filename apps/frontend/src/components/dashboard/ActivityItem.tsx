import React from "react";
import { IPointTransaction } from "@/types";
import {
  BookOpen,
  Coins,
  ShoppingCart,
  Gift,
  CreditCard,
  ShieldCheck,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";

const REASON_MAP: Record<
  IPointTransaction["reason"],
  { label: string; icon: React.ElementType; color: string }
> = {
  welcome_bonus: { label: "Welcome Bonus", icon: Gift, color: "text-moss" },
  book_listed: { label: "Book Listed Reward", icon: BookOpen, color: "text-moss" },
  exchange_earned: { label: "Exchange Received", icon: ArrowDownRight, color: "text-moss" },
  exchange_spent: { label: "Book Exchanged", icon: ShoppingCart, color: "text-oxblood" },
  points_purchased: { label: "Points Purchased", icon: CreditCard, color: "text-brass" },
  dispute_refund: { label: "Dispute Refund", icon: ShieldCheck, color: "text-moss" },
};

interface ActivityItemProps {
  transaction: IPointTransaction;
}

export function ActivityItem({ transaction }: ActivityItemProps) {
  const config = REASON_MAP[transaction.reason] || {
    label: transaction.reason,
    icon: Coins,
    color: "text-ink-soft",
  };

  const Icon = config.icon;
  const isPositive = transaction.amount > 0;
  const formattedDate = new Date(transaction.createdAt).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="flex items-center justify-between gap-4 py-3.5 border-b border-dashed border-paper-line last:border-b-0">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-9 h-9 rounded-full bg-paper border border-paper-line flex items-center justify-center shrink-0 ${config.color}`}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="font-body text-sm font-semibold text-ink truncate">{config.label}</p>
          <p className="font-mono text-[11px] text-ink-muted">{formattedDate}</p>
        </div>
      </div>

      <div className="text-right shrink-0">
        <span
          className={`font-mono text-sm font-bold ${
            isPositive ? "text-moss" : "text-oxblood"
          }`}
        >
          {isPositive ? "+" : ""}
          {transaction.amount} pts
        </span>
        <p className="font-mono text-[10px] text-ink-muted">
          Bal: {transaction.balanceAfter}
        </p>
      </div>
    </div>
  );
}
