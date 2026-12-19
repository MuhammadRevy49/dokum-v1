import { cn } from "@/lib/utils";

interface DokumLogoProps {
  collapsed?: boolean;
  className?: string;
}

export function DokumLogo({ collapsed = false, className }: DokumLogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5 select-none", className)}>
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary dark:bg-primary/20 dark:text-[#22D3EE]">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="h-6 w-6"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="9.25"
            stroke="currentColor"
            strokeWidth="2"
          />
          <polygon
            points="15.2,8.8 13.3,13.3 8.8,15.2 10.7,10.7"
            fill="currentColor"
          />
          <circle cx="12" cy="12" r="1.1" fill="var(--card)" />
        </svg>
      </span>
      {!collapsed && (
        <span className="font-heading text-[19px] font-bold tracking-[0.04em] text-foreground">
          DOKUM
        </span>
      )}
    </div>
  );
}
