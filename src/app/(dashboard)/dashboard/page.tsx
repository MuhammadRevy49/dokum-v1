"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Crown,
  Film,
  Image as ImageIcon,
  Sparkles,
} from "lucide-react";
import { DokumLoading } from "@/components/common/DokumLoading";
import { FeedbackBanner } from "@/components/common/FeedbackBanner";
import { AddEventButton } from "@/components/events/AddEventButton";
import { CreateEventModal } from "@/components/events/CreateEventModal";
import { EventCard } from "@/components/events/EventCard";
import { ThemeSegmentedToggle } from "@/components/theme/ThemeSwitch";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { localRepository } from "@/lib/data/local-repository";
import { useDokumQuery, useDokumReady } from "@/lib/data/use-dokum-sync";
import type { DokumEvent, EventCategory, MediaFile, UserProfile } from "@/lib/types";

interface DashboardSnapshot {
  user: UserProfile | null;
  recentEvents: Array<{
    event: DokumEvent;
    categories: EventCategory[];
    media: MediaFile[];
  }>;
  totalEventsCount: number;
  totalPhotoCount: number;
  totalVideoCount: number;
}

const EMPTY_DASHBOARD: DashboardSnapshot = {
  user: null,
  recentEvents: [],
  totalEventsCount: 0,
  totalPhotoCount: 0,
  totalVideoCount: 0,
};

export default function BerandaPage() {
  const ready = useDokumReady();
  const [createOpen, setCreateOpen] = useState(false);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const snapshot = useDokumQuery<DashboardSnapshot>(() => {
    const user = localRepository.getCurrentUser();
    const allEvents = localRepository.getEvents();
    const activeFirst = [
      ...allEvents.filter((e) => e.status === "ACTIVE"),
      ...allEvents.filter((e) => e.status !== "ACTIVE"),
    ];

    let totalPhotoCount = 0;
    let totalVideoCount = 0;

    for (const evt of allEvents) {
      const m = localRepository.getMediaFiles(evt.id);
      for (const item of m) {
        if (item.fileType === "VIDEO") totalVideoCount += 1;
        else totalPhotoCount += 1;
      }
    }

    return {
      user,
      recentEvents: activeFirst.slice(0, 4).map((event) => ({
        event,
        categories: localRepository.getCategories(event.id),
        media: localRepository.getMediaFiles(event.id),
      })),
      totalEventsCount: allEvents.length,
      totalPhotoCount,
      totalVideoCount,
    };
  }, EMPTY_DASHBOARD);

  const handleToggleStatus = (event: DokumEvent) => {
    const next = event.status === "ACTIVE" ? "COMPLETED" : "ACTIVE";
    localRepository.updateEventStatus(event.id, next);
    setFeedback(
      `Status "${event.title}" diubah menjadi ${next === "ACTIVE" ? "Aktif" : "Selesai"}.`
    );
  };

  const handleDelete = (event: DokumEvent) => {
    if (!window.confirm(`Hapus acara "${event.title}" beserta seluruh foto & lognya?`)) {
      return;
    }
    localRepository.deleteEvent(event.id);
    setFeedback(`Acara "${event.title}" berhasil dihapus.`);
  };

  const handleShare = (event: DokumEvent) => {
    setFeedback(
      `Link undangan /join/${event.inviteCode} disalin ke clipboard untuk "${event.title}".`
    );
  };

  const greetingName = snapshot.user?.fullName?.split(" ")[0] || "Admin";

  return (
    <div className="space-y-8">
      {/* Welcome Hero Row */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            Selamat Datang, {greetingName} <span aria-hidden="true">👋</span>
          </h1>
          <p className="text-sm text-muted-foreground">
            Kelola Dokumentasi Anda Dengan Mudah
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ThemeSegmentedToggle />
          <AddEventButton onClick={() => setCreateOpen(true)} />
        </div>
      </section>

      <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

      {/* 4 KPI Stat Cards */}
      <section className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        {[
          {
            label: "Total Acara",
            value: ready ? snapshot.totalEventsCount : "-",
            sublabel: "Acara",
            icon: Calendar,
            isAccountCard: false,
          },
          {
            label: "Total Foto",
            value: ready ? snapshot.totalPhotoCount : "-",
            sublabel: "Foto",
            icon: ImageIcon,
            isAccountCard: false,
          },
          {
            label: "Total Video",
            value: ready ? snapshot.totalVideoCount : "-",
            sublabel: "Video",
            icon: Film,
            isAccountCard: false,
          },
          {
            label: "Status Akun",
            value: "Basic",
            sublabel: null,
            icon: Crown,
            isAccountCard: true,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-4 py-5 text-center shadow-2xs transition-colors md:flex-row md:items-center md:justify-center md:gap-4 md:px-4 xl:px-5 md:text-left"
            >
              {/* Desktop icon sized to match the 3-line text height */}
              <span className="hidden md:flex md:h-16 md:w-16 lg:h-14 lg:w-14 xl:h-20 xl:w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0475B1]/12 to-[#2EBEF0]/20 text-[#0475B1] dark:from-[#0475B1]/25 dark:to-[#2EBEF0]/20 dark:text-[#2EBEF0]">
                <Icon className="md:h-8 md:w-8 lg:h-6 lg:w-6 xl:h-10 xl:w-10" />
              </span>

              <div className="flex flex-col items-center md:items-start">
                <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium leading-4 text-muted-foreground md:justify-start">
                  <Icon className="h-3.5 w-3.5 shrink-0 text-[#0475B1] dark:text-[#2EBEF0] md:hidden" />
                  <span>{card.label}</span>
                </p>
                <p
                  className={
                    card.isAccountCard
                      ? "mt-1.5 font-heading text-2xl font-bold leading-none tracking-tight text-dokum-gradient sm:text-[28px]"
                      : "mt-1.5 font-heading text-3xl font-bold leading-none tracking-tight text-dokum-gradient sm:text-4xl"
                  }
                >
                  {card.value}
                </p>
                {card.isAccountCard ? (
                  <Button
                    type="button"
                    size="xs"
                    onClick={() => setUpgradeOpen(true)}
                    className="mt-2 h-7 rounded-full px-4 text-xs font-semibold"
                  >
                    Upgrade
                  </Button>
                ) : (
                  <p className="mt-1.5 text-xs leading-4 text-muted-foreground/80">
                    {card.sublabel}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* Acara Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-foreground sm:text-xl">
            Acara
          </h2>
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0475B1] transition-colors hover:opacity-80 dark:text-[#2EBEF0]"
          >
            Semua Acara
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {!ready ? (
          <DokumLoading label="Memuat daftar acara..." />
        ) : snapshot.recentEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card py-14 text-center px-4">
            <p className="text-sm text-muted-foreground">
              Belum ada acara. Klik tombol Tambah Acara untuk memulai dokumentasi.
            </p>
            <AddEventButton onClick={() => setCreateOpen(true)} />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {snapshot.recentEvents.map(({ event, categories, media }) => (
              <EventCard
                key={event.id}
                event={event}
                categories={categories}
                media={media}
                variant="grid"
                onShare={handleShare}
                onToggleStatus={handleToggleStatus}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </section>

      <CreateEventModal open={createOpen} onOpenChange={setCreateOpen} />

      {/* Upgrade Plan Dialog */}
      <Dialog open={upgradeOpen} onOpenChange={setUpgradeOpen}>
        <DialogContent className="max-w-md rounded-2xl">
          <DialogHeader>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
              <Crown className="h-5 w-5" />
            </div>
            <DialogTitle className="font-heading text-lg font-bold pt-1">
              Paket DOKUM Basic & Pro Cloud
            </DialogTitle>
            <DialogDescription>
              Saat ini workspace Anda berjalan di paket <strong>Basic (Mode Lokal)</strong>.
              Siap dihubungkan ke Firebase & Cloudflare R2 untuk kolaborasi tim skala besar.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2.5 rounded-xl border border-border bg-muted/40 p-3.5 text-xs">
            <p className="flex items-center gap-2 font-semibold text-foreground">
              <Sparkles className="h-3.5 w-3.5 text-[#0475B1] dark:text-[#2EBEF0]" />
              Keuntungan Upgrade ke Pro Cloud:
            </p>
            <ul className="space-y-1.5 text-muted-foreground pl-5 list-disc">
              <li>Penyimpanan Cloud Cloudflare R2 berkecepatan tinggi</li>
              <li>Sinkronisasi multi-fotografer realtime antar perangkat</li>
              <li>Kapasitas arsip foto RAW & video 4K tanpa batas lokal</li>
            </ul>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setUpgradeOpen(false)}
              className="rounded-full"
            >
              Tutup
            </Button>
            <Link href="/profile" onClick={() => setUpgradeOpen(false)}>
              <Button className="w-full rounded-full sm:w-auto">
                Cek Status Cloud di Profil
              </Button>
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
