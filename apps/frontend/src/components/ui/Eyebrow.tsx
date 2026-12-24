import React from "react";
import clsx from "clsx";

export interface EyebrowProps extends React.HTMLAttributes<HTMLDivElement> {
  dark?: boolean;
}

export function Eyebrow({
  children,
  dark = false,
  className,
  ...props
}: EyebrowProps) {
  return (
    <div
      className={clsx(
        "font-mono text-[11.5px] uppercase font-bold tracking-[0.14em] inline-flex items-center gap-2.5",
        dark ? "text-[#B8C7B4]" : "text-moss",
        className
      )}
      {...props}
    >
      <span
        className={clsx(
          "inline-block w-[18px] h-[1px]",
          dark ? "bg-[#B8C7B4]" : "bg-moss"
        )}
      />
      {children}
    </div>
  );
}
