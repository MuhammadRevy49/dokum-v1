"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DokumLogo } from "@/components/brand/DokumLogo";
import { AddEventButton } from "@/components/events/AddEventButton";
import { ThemeIconButton } from "@/components/theme/ThemeSwitch";

interface NavbarProps {
  onOpenCreateEvent?: () => void;
}

function getPageTitle(pathname: string): string {
  if (pathname === "/dashboard") return "Beranda";
  if (pathname === "/events") return "Acara";
  if (pathname.endsWith("/rundown")) return "Acara / Kontrol Rundown";
  if (pathname.startsWith("/events/")) return "Acara / Galeri & Upload";
  if (pathname.startsWith("/history")) return "Aktifitas";
  if (pathname.startsWith("/profile")) return "Profil";
  return "DOKUM";
}

export function Navbar({ onOpenCreateEvent }: NavbarProps) {
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);
  const showQuickAdd =
    pathname !== "/dashboard" && pathname !== "/events" && Boolean(onOpenCreateEvent);

  return (
    <header className="sticky top-0 z-20 flex h-16 md:rounded-br-3xl shrink-0 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6 lg:px-8 md:static md:-ml-4 md:pl-10">
      <div className="flex items-center gap-3 min-w-0 md:pl-2">
        <Link href="/dashboard" className="md:hidden">
          <DokumLogo collapsed />
        </Link>
        <h2 className="truncate font-heading text-base font-semibold text-foreground sm:text-[17px]">
          {pageTitle}
        </h2>
      </div>

      <div className="flex items-center gap-2.5">
        {showQuickAdd && (
          <AddEventButton
            onClick={onOpenCreateEvent}
            className="hidden sm:inline-flex"
          />
        )}

        <ThemeIconButton className={pathname === "/dashboard" ? "md:hidden" : ""} />

        <Link
          href="/profile"
          className="inline-flex h-10 items-center justify-center rounded-full border border-border bg-card px-5 text-xs font-bold tracking-wider text-[#0475B1] shadow-2xs transition-colors hover:border-[#0475B1]/40 hover:bg-accent/50 dark:text-[#2EBEF0]"
          title="Status Akun: Basic"
        >
          BASIC
        </Link>
      </div>
    </header>
  );
}
