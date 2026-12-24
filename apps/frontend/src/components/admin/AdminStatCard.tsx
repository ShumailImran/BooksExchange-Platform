import React from "react";
import Link from "next/link";

interface AdminStatCardProps {
  label: string;
  value: number | string;
  delta?: string;
  isUrgent?: boolean;
  href?: string;
}

export function AdminStatCard({
  label,
  value,
  delta,
  isUrgent = false,
  href,
}: AdminStatCardProps) {
  const content = (
    <div
      className={`rounded-lg p-5 border-[1.5px] border-dashed transition-all ${
        isUrgent
          ? "bg-oxblood/8 border-oxblood/40 hover:border-oxblood/70"
          : "bg-paper-card border-paper-line hover:border-paper-dark"
      }`}
    >
      <div className="flex justify-between items-start mb-2">
        <span className="font-mono text-[10.5px] tracking-wider uppercase text-ink-soft font-bold">
          {label}
        </span>
      </div>
      <div
        className={`font-display text-3xl sm:text-4xl font-bold leading-tight ${
          isUrgent ? "text-oxblood" : "text-brass"
        }`}
      >
        {value}
      </div>
      {delta && (
        <div
          className={`font-mono text-[11px] mt-1.5 font-medium ${
            isUrgent ? "text-oxblood font-bold" : "text-moss"
          }`}
        >
          {delta}
        </div>
      )}
    </div>
  );

  if (href) {
    return <Link href={href} className="block group focus:outline-none">{content}</Link>;
  }

  return content;
}
