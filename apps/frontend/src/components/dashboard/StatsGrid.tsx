import React from "react";
import { StatCard } from "./StatCard";
import { IDashboardStats } from "@/types";
import { BookOpen, CheckCircle2, ShoppingCart, TrendingUp } from "lucide-react";

interface StatsGridProps {
  stats: IDashboardStats;
}

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      <StatCard
        icon={BookOpen}
        label="Total Listed"
        value={stats.totalListings}
        iconColor="text-ink"
      />
      <StatCard
        icon={CheckCircle2}
        label="Active Listings"
        value={stats.activeListings}
        iconColor="text-moss"
        href="/listings"
      />
      <StatCard
        icon={ShoppingCart}
        label="Books Acquired"
        value={stats.booksAcquired}
        iconColor="text-oxblood"
        href="/listings?tab=acquired"
      />
      <StatCard
        icon={TrendingUp}
        label="Points Earned"
        value={stats.totalEarned}
        iconColor="text-brass"
      />
    </div>
  );
}