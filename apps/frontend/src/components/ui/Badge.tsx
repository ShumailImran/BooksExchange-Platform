import React from "react";
import clsx from "clsx";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "moss" | "oxblood" | "oxblood-solid" | "brass" | "ink" | "outline";
  size?: "sm" | "md";
}

export function Badge({
  children,
  variant = "moss",
  size = "md",
  className,
  ...props
}: BadgeProps) {
  const variantStyles = {
    moss: "text-moss border-moss bg-moss/10",
    oxblood: "text-oxblood border-oxblood bg-oxblood/10",
    "oxblood-solid": "text-paper bg-oxblood border-oxblood shadow-md",
    brass: "text-brass border-brass bg-brass/10",
    ink: "text-ink-soft border-paper-line bg-paper-dark/50",
    outline: "text-ink border-ink/40 bg-transparent",
  };

  const sizeStyles = {
    sm: "text-[10px] px-2 py-0.5 tracking-wider",
    md: "text-[11.5px] px-2.5 py-1 tracking-wider",
  };

  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1 font-mono uppercase font-semibold border rounded-pill transition-colors whitespace-nowrap",
        variantStyles[variant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
