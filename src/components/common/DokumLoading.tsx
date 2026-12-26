import Image from "next/image";
import { cn } from "@/lib/utils";

interface DokumLoadingProps {
  label?: string;
  fullScreen?: boolean;
  className?: string;
}

export function DokumLoading({
  label = "Memuat...",
  fullScreen = false,
  className,
}: DokumLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex items-center justify-center",
        fullScreen
          ? "min-h-screen bg-background"
          : "rounded-2xl border border-border bg-card py-14",
        className
      )}
    >
      <Image
        src="/images/logo/dokum-loading.webp"
        alt={label}
        width={64}
        height={64}
        unoptimized
        priority
        className="h-14 w-14 object-contain"
      />
      <span className="sr-only">{label}</span>
    </div>
  );
}
