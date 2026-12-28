"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DokumLogo } from "@/components/brand/DokumLogo";
import { UpgradeProButton } from "@/components/common/UpgradeProButton";
import { AddEventButton } from "@/components/events/AddEventButton";
import { ThemeIconButton } from "@/components/theme/ThemeSwitch";

interface NavbarProps {
  onOpenCreateEvent?: () => void;
  onOpenUpgradePro?: () => void;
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

export function Navbar({ onOpenCreateEvent, onOpenUpgradePro }: NavbarProps) {
  const pathname = usePathname();
  const pageTitle = getPageTitle(pathname);
  const showQuickAdd =
    pathname !== "/dashboard" && pathname !== "/events" && Boolean(onOpenCreateEvent);
  const showUpgradePro =
    !pathname.startsWith("/profile") && Boolean(onOpenUpgradePro);

  return (
    <header className="sticky top-0 z-20 flex h-16 md:rounded-br-3xl shrink-0 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6 lg:px-8 md:static md:-ml-4 md:pl-10">
      <div className="flex items-center gap-3 min-w-0 md:pl-2">
        <Link href="/dashboard" aria-label="Dokum Beranda" className="md:hidden">
          <DokumLogo showIcon={false} />
        </Link>
        <h2 className="hidden truncate font-heading text-base font-semibold text-foreground md:block md:text-[17px]">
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

        {showUpgradePro && (
          <UpgradeProButton
            onClick={onOpenUpgradePro}
            className="h-9 px-3.5 text-xs sm:h-10 sm:px-5 sm:text-sm"
          />
        )}

        {!pathname.startsWith("/profile") && (
          <ThemeIconButton className={pathname === "/dashboard" ? "md:hidden" : ""} />
        )}
      </div>
    </header>
  );
}
