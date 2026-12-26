"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MAIN_NAV_ITEMS } from "@/components/layout/Sidebar";
import { cn } from "@/lib/utils";

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur rounded-t-3xl md:hidden">
      <div className="grid grid-cols-4 px-2 py-1.5">
        {MAIN_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.matchExact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-full py-1.5 text-[11px] font-medium transition-colors",
                isActive
                  ? "bg-gradient-to-r from-[#0475B1]/12 to-[#2EBEF0]/18 text-[#0475B1] font-semibold dark:text-[#2EBEF0]"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-[18px] w-[18px]" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
