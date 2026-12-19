"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Crown, Plus, Sparkles } from "lucide-react";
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
          <Button
            onClick={() => setCreateOpen(true)}
            className="h-10 gap-1.5 rounded-xl px-5 text-sm font-semibold shadow-xs"
          >
            <Plus className="h-4 w-4" />
            Tambah Acara
          </Button>
        </div>
      </section>

      {feedback && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-sm text-emerald-700 dark:text-emerald-300">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {feedback}
          </span>
          <Button variant="ghost" size="xs" onClick={() => setFeedback(null)}>
            Tutup
          </Button>
        </div>
      )}

      {/* 4 KPI Stat Cards */}
      <section className="grid grid-cols-2 gap-3.5 sm:gap-4 lg:grid-cols-4">
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-4 py-5 text-center shadow-2xs transition-colors">
          <p className="text-xs font-medium text-muted-foreground">Total Acara</p>
          <p className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary dark:text-[#14B8D4] sm:text-4xl">
            {ready ? snapshot.totalEventsCount : "-"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground/80">Acara</p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-4 py-5 text-center shadow-2xs transition-colors">
          <p className="text-xs font-medium text-muted-foreground">Total Foto</p>
          <p className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary dark:text-[#14B8D4] sm:text-4xl">
            {ready ? snapshot.totalPhotoCount : "-"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground/80">Foto</p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-4 py-5 text-center shadow-2xs transition-colors">
          <p className="text-xs font-medium text-muted-foreground">Total Video</p>
          <p className="mt-2 font-heading text-3xl font-bold tracking-tight text-primary dark:text-[#14B8D4] sm:text-4xl">
            {ready ? snapshot.totalVideoCount : "-"}
          </p>
          <p className="mt-1 text-xs text-muted-foreground/80">Video</p>
        </div>

        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-4 py-5 text-center shadow-2xs transition-colors">
          <p className="text-xs font-medium text-muted-foreground">Status Akun</p>
          <p className="mt-2 font-heading text-2xl font-bold tracking-tight text-primary dark:text-[#14B8D4] sm:text-[28px]">
            Basic
          </p>
          <Button
            type="button"
            size="xs"
            onClick={() => setUpgradeOpen(true)}
            className="mt-2 h-7 rounded-lg px-4 text-xs font-semibold"
          >
            Upgrade
          </Button>
        </div>
      </section>

      {/* Acara Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-lg font-bold text-foreground sm:text-xl">
            Acara
          </h2>
          <Link
            href="/events"
            className="inline-flex items-center gap-1 text-xs font-semibold text-primary transition-colors hover:text-primary/80 dark:text-[#22D3EE]"
          >
            Semua Acara
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {!ready ? (
          <div className="rounded-2xl border border-border bg-card py-14 text-center text-sm text-muted-foreground">
            Memuat daftar acara...
          </div>
        ) : snapshot.recentEvents.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card py-14 text-center px-4">
            <p className="text-sm text-muted-foreground">
              Belum ada acara. Klik tombol Tambah Acara untuk memulai dokumentasi.
            </p>
            <Button onClick={() => setCreateOpen(true)} className="rounded-xl">
              <Plus className="mr-1.5 h-4 w-4" />
              Tambah Acara
            </Button>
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
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/12 text-primary dark:bg-primary/20 dark:text-[#22D3EE]">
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
              <Sparkles className="h-3.5 w-3.5 text-primary" />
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
              className="rounded-xl"
            >
              Tutup
            </Button>
            <Link href="/profile" onClick={() => setUpgradeOpen(false)}>
              <Button className="w-full rounded-xl sm:w-auto">
                Cek Status Cloud di Profil
              </Button>
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
