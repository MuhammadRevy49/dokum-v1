"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  Film,
  Image as ImageIcon,
} from "lucide-react";
import { GoogleDriveIcon, GoogleIcon } from "@/components/brand/GoogleIcons";
import { DokumLoading } from "@/components/common/DokumLoading";
import { EmptyState } from "@/components/common/EmptyState";
import { FeedbackBanner } from "@/components/common/FeedbackBanner";
import { AddEventButton } from "@/components/events/AddEventButton";
import { CreateEventModal } from "@/components/events/CreateEventModal";
import { EventCard } from "@/components/events/EventCard";
import { ThemeSegmentedToggle } from "@/components/theme/ThemeSwitch";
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
  totalStorageBytes: number;
}

const EMPTY_DASHBOARD: DashboardSnapshot = {
  user: null,
  recentEvents: [],
  totalEventsCount: 0,
  totalPhotoCount: 0,
  totalVideoCount: 0,
  totalStorageBytes: 0,
};

export function DashboardClient() {
  const ready = useDokumReady();
  const [createOpen, setCreateOpen] = useState(false);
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
    let totalStorageBytes = 0;

    for (const evt of allEvents) {
      const m = localRepository.getMediaFiles(evt.id);
      for (const item of m) {
        if (item.fileType === "VIDEO") totalVideoCount += 1;
        else totalPhotoCount += 1;
        totalStorageBytes += item.fileSize || 0;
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
      totalStorageBytes,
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
  const totalStorageMb = (snapshot.totalStorageBytes / (1024 * 1024)).toFixed(1);

  return (
    <div className="space-y-8">
      {/* Welcome Hero Row */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="flex flex-wrap items-center gap-2 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-[28px]">
            <span>Selamat Datang, {greetingName}</span>
            <Image
              src="/images/momo/momo-halo.svg"
              alt="Momo menyapa"
              width={36}
              height={36}
              className="h-8 w-8 shrink-0 object-contain sm:h-9 sm:w-9"
            />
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
            },
            {
              label: "Total Foto",
              value: ready ? snapshot.totalPhotoCount : "-",
              sublabel: "Foto",
              icon: ImageIcon,
            },
            {
              label: "Total Video",
              value: ready ? snapshot.totalVideoCount : "-",
              sublabel: "Video",
              icon: Film,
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
                  <p className="mt-1.5 font-heading text-3xl font-bold leading-none tracking-tight text-dokum-gradient sm:text-4xl">
                    {card.value}
                  </p>
                  <p className="mt-1.5 text-xs leading-4 text-muted-foreground/80">
                    {card.sublabel}
                  </p>
                </div>
              </div>
            );
          })}

          {/* 4th Card: Google Drive Storage & Google Account */}
          <Link
            href="/profile"
            title={
              snapshot.user
                ? `Google Drive • ${snapshot.user.email}`
                : "Google Drive • Masuk dengan Google"
            }
            className="group flex min-w-0 flex-col items-center justify-center overflow-hidden rounded-2xl border border-border bg-card px-4 py-5 text-center shadow-2xs transition-all hover:border-[#0475B1]/40 hover:shadow-sm dark:hover:border-[#2EBEF0]/40 md:flex-row md:items-center md:justify-center md:gap-4 md:px-4 xl:px-5 md:text-left"
          >
            <span className="hidden md:flex md:h-16 md:w-16 lg:h-14 lg:w-14 xl:h-20 xl:w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0475B1]/12 to-[#2EBEF0]/20">
              <GoogleDriveIcon className="md:h-8 md:w-8 lg:h-7 lg:w-7 xl:h-10 xl:w-10" />
            </span>

            <div className="flex w-full min-w-0 flex-col items-center md:w-auto md:flex-1 md:items-start">
              <p className="inline-flex items-center justify-center gap-1.5 text-xs font-medium leading-4 text-muted-foreground md:justify-start">
                <GoogleDriveIcon className="h-3.5 w-3.5 shrink-0 md:hidden" />
                <span>Google Drive</span>
              </p>
              <p className="mt-1.5 font-heading text-2xl font-bold leading-none tracking-tight text-dokum-gradient tabular-nums sm:text-[28px] xl:text-[32px]">
                {ready ? `${totalStorageMb} MB` : "-"}
              </p>
              <span className="mt-1.5 inline-flex max-w-full min-w-0 items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground transition-colors group-hover:border-[#0475B1]/30 dark:group-hover:border-[#2EBEF0]/30">
                <GoogleIcon className="h-3 w-3 shrink-0" />
                <span className="min-w-0 truncate">
                  {snapshot.user?.email ?? "Hubungkan Google"}
                </span>
              </span>
            </div>
          </Link>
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
          <EmptyState
            title="Belum ada acara"
            description="Klik tombol Tambah Acara untuk memulai dokumentasi acara pertama Anda."
            action={<AddEventButton onClick={() => setCreateOpen(true)} />}
          />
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
    </div>
  );
}
