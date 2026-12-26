"use client";

import { Crown } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface UpgradeProButtonProps extends Omit<ButtonProps, "children"> {
  label?: string;
}

export function UpgradeProButton({
  className,
  label = "Upgrade Pro",
  type = "button",
  ...props
}: UpgradeProButtonProps) {
  return (
    <Button
      type={type}
      className={cn(
        "relative h-10 overflow-hidden rounded-full px-5 text-sm font-semibold shadow-sm shadow-[#0475B1]/25",
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-dokum-shimmer"
      />
      <span className="relative z-10 inline-flex items-center">
        <Crown className="mr-1.5 h-4 w-4" />
        <span>{label}</span>
      </span>
    </Button>
  );
}
