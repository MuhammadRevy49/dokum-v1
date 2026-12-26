"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronsLeft,
  ChevronsRight,
  FileText,
  History,
  Home,
  LogOut,
  User,
} from "lucide-react";
import { DokumLogo } from "@/components/brand/DokumLogo";
import { localRepository } from "@/lib/data/local-repository";
import { useDokumQuery } from "@/lib/data/use-dokum-sync";
import { cn } from "@/lib/utils";

export const MAIN_NAV_ITEMS = [
  { href: "/dashboard", label: "Beranda", icon: Home, matchExact: true },
  { href: "/events", label: "Acara", icon: FileText, matchExact: false },
  { href: "/history", label: "Aktifitas", icon: History, matchExact: false },
  { href: "/profile", label: "Profil", icon: User, matchExact: false },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function Sidebar({ collapsed, onToggleCollapse }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useDokumQuery(() => localRepository.getCurrentUser(), null);

  const initial = (user?.fullName ?? "A")
    .trim()
    .charAt(0)
    .toUpperCase();

  const handleLogout = () => {
    localRepository.logout();
    router.push("/login");
  };

  return (
    <aside
      className={cn(
        "relative z-30 hidden md:flex md:h-full shrink-0 flex-col justify-between rounded-br-3xl border-r border-sidebar-border bg-sidebar shadow-[2px_0_12px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 dark:shadow-[2px_0_16px_-4px_rgba(0,0,0,0.35)]",
        collapsed ? "w-[80px]" : "w-[244px]"
      )}
    >
      {/* Collapse Toggle on Seam */}
      <button
        type="button"
        onClick={onToggleCollapse}
        title={collapsed ? "Perluas Sidebar" : "Ciutkan Sidebar"}
        aria-label={collapsed ? "Perluas Sidebar" : "Ciutkan Sidebar"}
        className="absolute -right-3.5 top-[18px] z-40 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-[#0475B1] shadow-xs transition-colors hover:bg-accent dark:text-[#2EBEF0]"
      >
        {collapsed ? (
          <ChevronsRight className="h-3.5 w-3.5" />
        ) : (
          <ChevronsLeft className="h-3.5 w-3.5" />
        )}
      </button>

      <div>
        {/* Brand Header */}
        <div
          className={cn(
            "flex h-16 items-center border-b border-transparent px-5",
            collapsed && "justify-center px-2"
          )}
        >
          <Link href="/dashboard" aria-label="DOKUM Beranda">
            <DokumLogo collapsed={collapsed} />
          </Link>
        </div>

        {/* 4 Menu Utama */}
        <nav className="space-y-1.5 px-4 pt-3">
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
                  "flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-all",
                  collapsed && "justify-center px-2.5",
                  isActive
                    ? "bg-dokum-gradient text-white shadow-sm shadow-[#0475B1]/25 font-semibold"
                    : "text-muted-foreground hover:bg-muted/80 hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && <span>{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom User Profile Card */}
      <div className="border-t border-sidebar-border/80 p-3.5">
        {collapsed ? (
          <div className="flex flex-col items-center gap-2">
            <Link
              href="/profile"
              title={user ? `${user.fullName} (${user.email})` : "Profil"}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-sm font-bold text-[#0475B1] dark:text-[#2EBEF0]"
            >
              {initial || "D"}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              title="Keluar"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 rounded-xl px-1.5 py-1">
            <Link
              href="/profile"
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-full p-1 transition-colors hover:bg-muted/60"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-sm font-bold text-[#0475B1] dark:text-[#2EBEF0]">
                {initial || "D"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground leading-tight">
                  {user?.fullName ?? "Tamu Dokum"}
                </p>
                <p className="truncate text-[11px] text-muted-foreground mt-0.5">
                  {user?.email ?? "Klik untuk masuk"}
                </p>
              </div>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              title={user ? "Keluar" : "Masuk"}
              aria-label={user ? "Keluar" : "Masuk"}
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
