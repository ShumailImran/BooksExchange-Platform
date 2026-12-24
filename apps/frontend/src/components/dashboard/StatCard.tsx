import React from "react";
import { LucideIcon } from "lucide-react";
import Link from "next/link";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: number | string;
  iconColor?: string;
  trend?: { value: string; positive: boolean };
  href?: string;
}

export function StatCard({ icon: Icon, label, value, iconColor = "text-ink", trend, href }: StatCardProps) {
  const content = (
    <div className="bg-paper-card border border-paper-line rounded-lg p-5 flex flex-col gap-3 shadow-sm hover:shadow-card transition-shadow duration-200 h-full">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">
          {label}
        </span>
        <div className={`w-9 h-9 rounded-md bg-paper flex items-center justify-center border border-paper-line ${iconColor}`}>
          <Icon className="w-4.5 h-4.5" />
        </div>
      </div>

      <div className="flex items-end justify-between gap-2">
        <span className="font-display font-bold text-3xl text-ink leading-none">
          {value}
        </span>
        {trend && (
          <span
            className={`font-mono text-xs font-semibold ${
              trend.positive ? "text-moss" : "text-oxblood"
            }`}
          >
            {trend.positive ? "↑" : "↓"} {trend.value}
          </span>
        )}
      </div>
    </div>
  );

  if (href) {
    return <Link href={href} className="block h-full">{content}</Link>;
  }

  return content;
}
