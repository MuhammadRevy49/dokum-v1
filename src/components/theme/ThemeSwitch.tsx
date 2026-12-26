"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ThemeSegmentedToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();

  return (
    <div
      role="group"
      aria-label="Pilih mode tampilan"
      className={cn(
        "inline-flex h-10 items-center rounded-full border border-border bg-muted/60 p-1 dark:bg-card",
        className
      )}
    >
      <button
        type="button"
        onClick={() => setTheme("light")}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center justify-center rounded-full px-3.5 text-xs font-semibold transition-all",
          theme === "light"
            ? "bg-card text-[#0475B1] shadow-xs ring-1 ring-border/70"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        Mode Terang
      </button>
      <button
        type="button"
        onClick={() => setTheme("dark")}
        className={cn(
          "inline-flex h-8 cursor-pointer items-center justify-center rounded-full px-3.5 text-xs font-semibold transition-all",
          theme === "dark"
            ? "bg-muted text-[#2EBEF0] shadow-xs ring-1 ring-white/10"
            : "text-muted-foreground hover:text-foreground"
        )}
      >
        Mode Gelap
      </button>
    </div>
  );
}

export function ThemeIconButton({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-lg"
      onClick={toggleTheme}
      title={theme === "dark" ? "Beralih ke Mode Terang" : "Beralih ke Mode Gelap"}
      className={cn(
        "rounded-full border-border bg-card text-muted-foreground hover:text-foreground",
        className
      )}
    >
      {theme === "dark" ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}
