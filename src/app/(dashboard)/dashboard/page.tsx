"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, History, Images, Plus, Sparkles } from "lucide-react";
import { CreateEventModal } from "@/components/events/CreateEventModal";
import { EventCard } from "@/components/events/EventCard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { localRepository } from "@/lib/data/local-repository";
import { useDokumQuery, useDokumReady } from "@/lib/data/use-dokum-sync";
import { formatShortTime } from "@/lib/exif-parser";
import type { ActivityLog, DokumEvent, EventCategory, MediaFile } from "@/lib/types";

interface DashboardSnapshot {
  activeEvents: Array<{
    event: DokumEvent;
    categories: EventCategory[];
    media: MediaFile[];
  }>;
  totalActiveCount: number;
  totalMediaCount: number;
  uncategorizedCount: number;
  recentLogs: ActivityLog[];
}

const EMPTY_DASHBOARD: DashboardSnapshot = {
  activeEvents: [],
  totalActiveCount: 0,
  totalMediaCount: 0,
  uncategorizedCount: 0,
  recentLogs: [],
};

export default function BerandaPage() {
  const ready = useDokumReady();
  const [createOpen, setCreateOpen] = useState(false);

  const snapshot = useDokumQuery<DashboardSnapshot>(() => {
    const allEvents = localRepository.getEvents();
    const activeOnly = allEvents.filter((e) => e.status === "ACTIVE");
    let totalMediaCount = 0;
    let uncategorizedCount = 0;

    for (const evt of allEvents) {
      const m = localRepository.getMediaFiles(evt.id);
      totalMediaCount += m.length;
      uncategorizedCount += m.filter((item) => item.categoryId === null).length;
    }

    return {
      activeEvents: activeOnly.slice(0, 3).map((event) => ({
        event,
        categories: localRepository.getCategories(event.id),
        media: localRepository.getMediaFiles(event.id),
      })),
      totalActiveCount: activeOnly.length,
      totalMediaCount,
      uncategorizedCount,
      recentLogs: localRepository.getActivityLogs().slice(0, 4),
    };
  }, EMPTY_DASHBOARD);

  return (
    <div className="space-y-8">
      {/* Header + Primary CTA */}
      <section className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <Badge variant="secondary" className="gap-1 text-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#4F46E5]" />
            Workspace Dokumentasi Event
          </Badge>
          <h1 className="font-heading text-2xl font-extrabold tracking-tight text-slate-900">
            Selamat Datang di Dokum
          </h1>
          <p className="max-w-xl text-sm text-slate-500">
            Kelola event dengan tombol Live On/Off untuk kamera HP atau jadwal EXIF untuk
            bulk upload DSLR/Mirrorless.
          </p>
        </div>
        <Button size="lg" onClick={() => setCreateOpen(true)} className="gap-2 shrink-0">
          <Plus className="h-4 w-4" />
          Buat Event Baru
        </Button>
      </section>

      {/* Quick Stats */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Card className="border-slate-200 bg-white">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Event Aktif</p>
              <p className="mt-1 font-heading text-2xl font-bold text-slate-900">
                {ready ? snapshot.totalActiveCount : "-"}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
              <CalendarDays className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Media Terunggah</p>
              <p className="mt-1 font-heading text-2xl font-bold text-slate-900">
                {ready ? snapshot.totalMediaCount : "-"}
              </p>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#10B981]">
              <Images className="h-5 w-5" />
            </span>
          </CardContent>
        </Card>

        <Card className="border-slate-200 bg-white">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">Perlu Cek (Uncategorized)</p>
              <p className="mt-1 font-heading text-2xl font-bold text-amber-600">
                {ready ? snapshot.uncategorizedCount : "-"}
              </p>
            </div>
            <Badge variant="outline" className="text-xs">
              EXIF Sync
            </Badge>
          </CardContent>
        </Card>
      </section>

      {/* 3 Event Aktif Terakhir */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-lg font-bold text-slate-900">
              3 Event Aktif Terakhir
            </h2>
            <p className="text-xs text-slate-500">
              Akses cepat galeri foto & kontrol kategori event terbaru Anda.
            </p>
          </div>
          <Link href="/events">
            <Button variant="ghost" size="sm" className="gap-1 text-[#4F46E5]">
              Semua Event
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </div>

        {!ready ? (
          <Card className="py-12 text-center text-sm text-slate-500">
            Memuat event aktif...
          </Card>
        ) : snapshot.activeEvents.length === 0 ? (
          <Card className="py-12 text-center">
            <CardContent className="space-y-3">
              <p className="text-sm text-slate-500">
                Belum ada event aktif. Klik tombol di atas untuk membuat event baru.
              </p>
              <Button onClick={() => setCreateOpen(true)}>Buat Event Baru</Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {snapshot.activeEvents.map(({ event, categories, media }) => (
              <EventCard
                key={event.id}
                event={event}
                categories={categories}
                media={media}
              />
            ))}
          </div>
        )}
      </section>

      {/* Ringkasan Riwayat Terbaru */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <CardTitle className="flex items-center gap-2 font-heading text-base font-bold">
            <History className="h-4 w-4 text-[#4F46E5]" />
            Aktivitas Terbaru
          </CardTitle>
          <Link href="/history">
            <Button variant="ghost" size="xs">
              Lihat Semua
            </Button>
          </Link>
        </CardHeader>
        <CardContent className="space-y-2">
          {!ready || snapshot.recentLogs.length === 0 ? (
            <p className="text-xs text-slate-500">Belum ada aktivitas tercatat.</p>
          ) : (
            snapshot.recentLogs.map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3 py-2 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <span className="font-semibold text-slate-800">{log.userName}</span>{" "}
                  <span className="text-slate-600">— {log.description}</span>
                </div>
                <span className="font-mono text-[11px] text-slate-400">
                  {formatShortTime(log.createdAt)}
                </span>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <CreateEventModal open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
