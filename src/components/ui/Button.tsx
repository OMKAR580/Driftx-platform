"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/cn";

const buttonVariants = cva(
  "relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 py-3 text-sm font-semibold tracking-[0.02em] outline-none transition will-change-transform disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary:
          "bg-white text-black hover:-translate-y-[1px] hover:shadow-[0_18px_60px_rgba(var(--accent-rgb),0.12)] focus-visible:ring-2 focus-visible:ring-[rgba(var(--accent-rgb),0.65)]",
        ghost:
          "border border-white/15 bg-white/[0.04] text-white hover:border-white/25 hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-white/35",
        danger:
          "bg-[rgba(255,59,107,0.92)] text-white hover:-translate-y-[1px] hover:shadow-[0_18px_55px_rgba(255,59,107,0.20)] focus-visible:ring-2 focus-visible:ring-[rgba(255,59,107,0.55)]",
      },
      size: {
        md: "h-12",
        lg: "h-14 px-6 text-[15px]",
        sm: "h-10 px-4 text-sm",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

export function Button({
  className,
  variant,
  size,
  type,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type ?? "button"}
      suppressHydrationWarning
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

