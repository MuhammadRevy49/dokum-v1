import Image from "next/image";
import { cn } from "@/lib/utils";

const ILLUSTRATIONS = {
  empty: {
    src: "/images/state/state-data-kosong.svg",
    alt: "Ilustrasi data kosong",
  },
  "not-found": {
    src: "/images/state/state-tidak-ditemukan.svg",
    alt: "Ilustrasi data tidak ditemukan",
  },
  error: {
    src: "/images/state/state-error.svg",
    alt: "Ilustrasi terjadi kesalahan",
  },
  offline: {
    src: "/images/state/state-tidak-ada-internet.svg",
    alt: "Ilustrasi tidak ada koneksi internet",
  },
} as const;

interface EmptyStateProps {
  title?: string;
  description: string;
  action?: React.ReactNode;
  variant?: keyof typeof ILLUSTRATIONS;
  imageSize?: "sm" | "md" | "lg";
  className?: string;
}

const IMAGE_SIZE_CLASS = {
  sm: "h-28 w-28 sm:h-32 sm:w-32",
  md: "h-32 w-32 sm:h-40 sm:w-40",
  lg: "h-40 w-40 sm:h-48 sm:w-48",
} as const;

/**
 * Displays a centered state SVG illustration alongside explanatory copy and optional actions.
 */
export function EmptyState({
  title,
  description,
  action,
  variant = "empty",
  imageSize = "md",
  className,
}: EmptyStateProps) {
  const asset = ILLUSTRATIONS[variant];

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 px-4 py-12 text-center",
        className
      )}
    >
      <Image
        src={asset.src}
        alt={asset.alt}
        width={240}
        height={200}
        className={cn("shrink-0 object-contain select-none", IMAGE_SIZE_CLASS[imageSize])}
      />
      <div className="max-w-md space-y-1">
        {title && (
          <h3 className="font-heading text-base font-bold text-foreground sm:text-lg">
            {title}
          </h3>
        )}
        <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}
