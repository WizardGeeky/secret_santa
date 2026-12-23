"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "gold" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-christmas-orange text-snow hover:bg-christmas-orange-hover cta-glow border border-white/15 font-semibold",
  secondary:
    "bg-white/[0.06] text-lavender-soft border border-lavender/30 hover:bg-white/[0.12] hover:border-lavender/55 backdrop-blur-md font-medium",
  gold:
    "bg-champagne-gold/12 text-champagne-gold border border-champagne-gold/45 hover:bg-champagne-gold/22 hover:border-champagne-gold/75 backdrop-blur-md font-medium",
  ghost:
    "bg-transparent text-lavender/85 hover:text-snow hover:bg-white/[0.06] font-medium",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-sm rounded-full gap-1.5",
  md: "px-5 py-2.5 text-sm sm:text-base rounded-full gap-2",
  lg: "px-7 py-3.5 text-base rounded-full gap-2.5",
};

interface ButtonProps extends ComponentPropsWithoutRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

interface LinkButtonProps extends ComponentPropsWithoutRef<typeof Link> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function LinkButton({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: LinkButtonProps) {
  return (
    <Link
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap transition-all duration-200 active:scale-[0.98]",
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </Link>
  );
}
