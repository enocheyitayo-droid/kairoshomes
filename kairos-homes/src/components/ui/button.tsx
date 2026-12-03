"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { forwardRef } from "react";

export type Variant = "primary" | "secondary" | "ghost" | "outline" | "danger";
export type Size = "sm" | "md" | "lg";

interface ButtonProps extends Omit<HTMLMotionProps<"button">, "ref"> {
  variant?: Variant;
  size?: Size;
}

export const variantClasses: Record<Variant, string> = {
  primary:
    "bg-accent text-accent-ink hover:bg-accent-2 shadow-[0_0_0_1px_rgba(0,0,0,0.04)]",
  secondary:
    "bg-surface-2 text-ink border border-hairline hover:border-accent/60",
  ghost: "text-ink hover:bg-surface-2",
  outline: "border border-hairline text-ink hover:border-accent/60 hover:text-accent",
  danger: "bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20",
};

export const sizeClasses: Record<Size, string> = {
  sm: "text-xs px-3 py-1.5 rounded-full",
  md: "text-sm px-5 py-2.5 rounded-full",
  lg: "text-base px-7 py-3.5 rounded-full",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(
    "inline-flex items-center justify-center gap-2 font-medium transition-colors duration-200 disabled:opacity-50 disabled:pointer-events-none",
    variantClasses[variant],
    sizeClasses[size],
    className
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", children, ...props },
  ref
) {
  return (
    <motion.button
      ref={ref}
      whileTap={{ scale: 0.97 }}
      className={buttonClasses(variant, size, className)}
      {...props}
    >
      {children}
    </motion.button>
  );
});

interface ButtonLinkProps extends React.ComponentProps<typeof Link> {
  variant?: Variant;
  size?: Size;
}

export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLinkProps>(function ButtonLink(
  { className, variant = "primary", size = "md", children, ...props },
  ref
) {
  return (
    <Link ref={ref} className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </Link>
  );
});
