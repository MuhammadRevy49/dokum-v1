"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  Camera,
  ChevronLeft,
  ChevronRight,
  Database,
  History,
  Home,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const MAIN_NAV_ITEMS = [
  { href: "/dashboard", label: "Beranda", icon: Home, matchExact: true },
  { href: "/events", label: "Event", icon: CalendarDays, matchExact: false },
  { href: "/history", label: "Riwayat", icon: History, matchExact: false },
  { href: "/profile", label: "Profil", icon: User, matchExact: false },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        "hidden md:flex shrink-0 flex-col justify-between border-r border-slate-200 bg-white transition-all duration-200",
        collapsed ? "w-[76px]" : "w-[260px]"
      )}
    >
      <div className="space-y-6 p-4">
        {/* Brand Logo + Collapse Toggle (useful on Tablet md:) */}
        <div className="flex items-center justify-between gap-2 px-1">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#4F46E5] text-white shadow-sm">
              <Camera className="h-5 w-5" />
            </span>
            {!collapsed && (
              <span className="font-heading text-lg font-extrabold tracking-tight text-slate-900">
                Dokum
              </span>
            )}
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={onToggleCollapse}
            title={collapsed ? "Perluas Sidebar" : "Ciutkan Sidebar"}
            className="text-slate-400 hover:text-slate-700"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* 4 Menu Utama */}
        <nav className="space-y-1">
          {MAIN_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.matchExact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  collapsed && "justify-center px-2",
                  isActive
                    ? "bg-[#EEF2FF] text-[#4F46E5] font-semibold"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Mode Lokal Indicator */}
      <div className="border-t border-slate-100 p-4">
        {collapsed ? (
          <div
            className="flex justify-center"
            title="Mode Lokal (Siap Firebase + Cloudflare R2)"
          >
            <Database className="h-4 w-4 text-slate-400" />
          </div>
        ) : (
          <div className="rounded-xl bg-slate-50 p-3 space-y-1.5 border border-slate-200/70">
            <Badge variant="secondary" className="gap-1 text-[11px] font-medium">
              <Database className="h-3 w-3 text-[#4F46E5]" />
              Penyimpanan Lokal
            </Badge>
            <p className="text-[11px] leading-relaxed text-slate-500">
              Siap dialihkan ke Firebase & Cloudflare R2 saat database produksi siap.
            </p>
          </div>
        )}
      </div>
    </aside>
  );
}
