import React from "react";
import Link from "next/link";
import clsx from "clsx";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "ghost" | "moss" | "brass";
  size?: "sm" | "md" | "lg";
  href?: string;
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      className,
      variant = "primary",
      size = "md",
      href,
      isLoading = false,
      disabled,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "inline-flex items-center justify-center gap-2 font-body font-semibold rounded-[3px] transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none";

    const variantStyles = {
      primary:
        "bg-oxblood text-paper border border-oxblood shadow-sm hover:bg-oxblood-dark hover:border-oxblood-dark hover:shadow-oxblood",
      ghost:
        "bg-transparent text-ink border border-ink hover:bg-ink hover:text-paper",
      moss:
        "bg-transparent text-moss border border-moss hover:bg-moss hover:text-paper",
      brass:
        "bg-brass text-paper border border-brass hover:bg-brass-dark hover:border-brass-dark",
    };

    const sizeStyles = {
      sm: "text-xs px-3.5 py-2 min-h-[36px]",
      md: "text-sm px-5 py-2.5 min-h-[44px]",
      lg: "text-base px-6 py-3 min-h-[48px]",
    };

    const combinedClassName = clsx(
      baseStyles,
      variantStyles[variant] || variantStyles.primary,
      sizeStyles[size],
      className
    );

    if (href) {
      return (
        <Link href={href} className={combinedClassName}>
          {isLoading ? (
            <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-1" />
          ) : null}
          {children}
        </Link>
      );
    }

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={combinedClassName}
        {...props}
      >
        {isLoading ? (
          <span className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-1" />
        ) : null}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
