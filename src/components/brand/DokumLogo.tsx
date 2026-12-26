import Image from "next/image";
import { cn } from "@/lib/utils";

interface DokumLogoProps {
  collapsed?: boolean;
  className?: string;
}

export function DokumLogo({ collapsed = false, className }: DokumLogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      <Image
        src="/images/logo/dokum-logo.png"
        alt="DOKUM"
        width={32}
        height={32}
        priority
        className="h-8 w-8 shrink-0 object-contain"
      />
      {!collapsed && (
        <span className="font-heading text-[19px] font-bold tracking-[0.01em] text-foreground">
          Dokum
        </span>
      )}
    </div>
  );
}
