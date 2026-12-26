"use client";

import { CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface FeedbackBannerProps {
  message: string | null;
  onDismiss?: () => void;
  className?: string;
}

export function FeedbackBanner({
  message,
  onDismiss,
  className,
}: FeedbackBannerProps) {
  if (!message) return null;

  return (
    <div
      className={cn(
        "flex items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-300",
        className
      )}
    >
      <span className="flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <span>{message}</span>
      </span>
      {onDismiss && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={onDismiss}
          className="rounded-full"
        >
          Tutup
        </Button>
      )}
    </div>
  );
}
