"use client";

import { Plus } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface AddEventButtonProps extends Omit<ButtonProps, "children"> {
  label?: string;
}

export function AddEventButton({
  className,
  label = "Tambah Acara",
  type = "button",
  ...props
}: AddEventButtonProps) {
  return (
    <Button
      type={type}
      className={cn(
        "h-10 gap-1.5 rounded-full px-5 text-sm font-semibold shadow-xs",
        className
      )}
      {...props}
    >
      <Plus className="h-4 w-4" />
      <span>{label}</span>
    </Button>
  );
}
