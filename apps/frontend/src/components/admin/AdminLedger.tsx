import React from "react";

export function StampBadge({
  status,
}: {
  status: "Pending" | "Flagged" | "Resolved" | "Verified" | "Overdue" | "In review" | "Open" | string;
}) {
  const normalized = status.toLowerCase();

  let colorClasses = "text-ink-soft bg-paper border-paper-line";
  if (normalized.includes("pending") || normalized.includes("review")) {
    colorClasses = "text-brass bg-brass/10 border-brass/40";
  } else if (normalized.includes("flagged") || normalized.includes("overdue") || normalized.includes("open")) {
    colorClasses = "text-oxblood bg-oxblood/10 border-oxblood/40";
  } else if (normalized.includes("resolved") || normalized.includes("verified") || normalized.includes("approved")) {
    colorClasses = "text-moss bg-moss/10 border-moss/40";
  }

  return (
    <span
      className={`inline-flex items-center gap-1 font-mono text-[10.5px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${colorClasses}`}
    >
      {status}
    </span>
  );
}

export function AdminPanel({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-paper-card border border-paper-line rounded-lg overflow-hidden shadow-xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-paper-line bg-paper/40">
        <div>
          <h3 className="font-display font-bold text-base sm:text-lg text-ink leading-tight">
            {title}
          </h3>
          {subtitle && (
            <p className="font-mono text-xs text-ink-soft mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}
