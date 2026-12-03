"use client";

import { cn } from "@/lib/utils";
import { forwardRef } from "react";

const baseClasses =
  "w-full rounded-xl bg-surface-2 border border-hairline px-4 py-2.5 text-sm text-ink placeholder:text-ink-faint outline-none focus:border-accent/70 transition-colors";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return <input ref={ref} className={cn(baseClasses, className)} {...props} />;
  }
);

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...props }, ref) {
  return <textarea ref={ref} className={cn(baseClasses, "resize-none", className)} {...props} />;
});

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    return (
      <select ref={ref} className={cn(baseClasses, "cursor-pointer", className)} {...props}>
        {children}
      </select>
    );
  }
);

export function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("mb-1.5 block text-xs font-medium uppercase tracking-wide text-ink-muted", className)}>
      {children}
    </label>
  );
}
