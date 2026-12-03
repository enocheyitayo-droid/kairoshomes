"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme-provider";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  const { mode, setMode } = useTheme();

  return (
    <div
      className={cn(
        "flex items-center gap-1 rounded-full border border-hairline bg-surface-2/80 p-1 text-xs font-medium backdrop-blur",
        className
      )}
    >
      <button
        onClick={() => setMode("day")}
        className={cn(
          "flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors",
          mode === "day" ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
        )}
        aria-pressed={mode === "day"}
      >
        <Sun className="h-3.5 w-3.5" /> Day
      </button>
      <button
        onClick={() => setMode("night")}
        className={cn(
          "flex items-center gap-1.5 rounded-full px-3 py-1.5 transition-colors",
          mode === "night" ? "bg-accent text-accent-ink" : "text-ink-muted hover:text-ink"
        )}
        aria-pressed={mode === "night"}
      >
        <Moon className="h-3.5 w-3.5" /> Night
      </button>
    </div>
  );
}
