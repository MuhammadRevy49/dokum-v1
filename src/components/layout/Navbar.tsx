"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Camera, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { localRepository } from "@/lib/data/local-repository";
import { useDokumQuery } from "@/lib/data/use-dokum-sync";

interface NavbarProps {
  onOpenCreateEvent: () => void;
}

function getPageBreadcrumb(pathname: string): string {
  if (pathname === "/dashboard") return "Beranda";
  if (pathname === "/events") return "Daftar Event";
  if (pathname.endsWith("/rundown")) return "Event / Pengaturan Rundown";
  if (pathname.startsWith("/events/")) return "Event / Galeri & Upload";
  if (pathname.startsWith("/history")) return "Riwayat Aktivitas";
  if (pathname.startsWith("/profile")) return "Profil & Cloud Storage";
  return "Dokum Workspace";
}

export function Navbar({ onOpenCreateEvent }: NavbarProps) {
  const pathname = usePathname();
  const user = useDokumQuery(() => localRepository.getCurrentUser(), null);

  const initials = (user?.fullName ?? "DP")
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <Link href="/dashboard" className="flex items-center gap-2 md:hidden">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white">
            <Camera className="h-4 w-4" />
          </span>
        </Link>
        <div className="truncate">
          <p className="text-xs font-medium text-slate-400">Dokum MVP</p>
          <h2 className="truncate font-heading text-sm font-bold text-slate-900 sm:text-base">
            {getPageBreadcrumb(pathname)}
          </h2>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <Button size="sm" onClick={onOpenCreateEvent} className="gap-1.5">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Buat Event</span>
        </Button>

        <Link
          href={user ? "/profile" : "/login"}
          className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1 pr-2.5 transition-colors hover:bg-slate-100"
          title={user ? user.fullName : "Masuk"}
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#4F46E5] text-xs font-bold text-white">
            {initials || "D"}
          </span>
          <span className="hidden text-xs font-medium text-slate-700 sm:inline">
            {user ? user.fullName : "Masuk"}
          </span>
        </Link>
      </div>
    </header>
  );
}
