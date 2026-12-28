import Image from "next/image";
import { cn } from "@/lib/utils";

interface DokumLogoProps {
  collapsed?: boolean;
  showIcon?: boolean;
  lightText?: boolean;
  className?: string;
}

export function DokumLogo({
  collapsed = false,
  showIcon = true,
  lightText = false,
  className,
}: DokumLogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      {showIcon && (
        <Image
          src="/images/logo/dokum-logo.png"
          alt="DOKUM"
          width={32}
          height={32}
          priority
          className="h-8 w-8 shrink-0 object-contain"
        />
      )}
      {!collapsed && (
        <span
          className={cn(
            "font-heading text-[19px] font-bold tracking-[0.01em] transition-colors duration-200",
            lightText
              ? "bg-gradient-to-r from-[#1b9ee0] to-[#2ebef0] bg-clip-text text-transparent"
              : "text-dokum-gradient"
          )}
        >
          Dokum
        </span>
      )}
    </div>
  );
}
