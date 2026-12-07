"use client";

import { useMemo, useState } from "react";
import { Plus, RotateCcw, Search } from "lucide-react";
import { CreateEventModal } from "@/components/events/CreateEventModal";
import { EventCard } from "@/components/events/EventCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { localRepository } from "@/lib/data/local-repository";
import { useDokumQuery, useDokumReady } from "@/lib/data/use-dokum-sync";
import type { DokumEvent, EventCategory, MediaFile } from "@/lib/types";

interface EventSummary {
  event: DokumEvent;
  categories: EventCategory[];
  media: MediaFile[];
}

const EMPTY_EVENTS: EventSummary[] = [];

export default function EventsPage() {
  const ready = useDokumReady();
  const [createOpen, setCreateOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "COMPLETED">("ALL");
  const [searchQuery, setSearchQuery] = useState("");

  const summaries = useDokumQuery<EventSummary[]>(
    () =>
      localRepository.getEvents().map((event) => ({
        event,
        categories: localRepository.getCategories(event.id),
        media: localRepository.getMediaFiles(event.id),
      })),
    EMPTY_EVENTS
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return summaries.filter(({ event }) => {
      if (statusFilter !== "ALL" && event.status !== statusFilter) return false;
      if (q) {
        return (
          event.title.toLowerCase().includes(q) ||
          event.inviteCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [searchQuery, statusFilter, summaries]);

  const handleToggleStatus = (event: DokumEvent) => {
    const next = event.status === "ACTIVE" ? "COMPLETED" : "ACTIVE";
    localRepository.updateEventStatus(event.id, next);
  };

  const handleDelete = (event: DokumEvent) => {
    if (!window.confirm(`Hapus event "${event.title}" beserta seluruh foto & lognya?`)) {
      return;
    }
    localRepository.deleteEvent(event.id);
  };

  const handleResetDemo = () => {
    if (!window.confirm("Reset data ke contoh demo awal Dokum?")) return;
    localRepository.resetDemoData();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold text-slate-900">Semua Event</h1>
          <p className="text-sm text-slate-500">
            Filter status event, atur rundown, atau buat event baru dengan thumbnail 16:9.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleResetDemo}>
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Reset Demo
          </Button>
          <Button size="sm" onClick={() => setCreateOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            Buat Event Baru
          </Button>
        </div>
      </div>

      {/* Filter Status + Pencarian */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1.5">
          {[
            { key: "ALL" as const, label: "Semua" },
            { key: "ACTIVE" as const, label: "Aktif" },
            { key: "COMPLETED" as const, label: "Selesai" },
          ].map((tab) => (
            <Button
              key={tab.key}
              size="sm"
              variant={statusFilter === tab.key ? "default" : "outline"}
              onClick={() => setStatusFilter(tab.key)}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama event atau kode invite..."
            className="bg-white pl-9"
          />
        </div>
      </div>

      {!ready ? (
        <Card className="py-12 text-center text-sm text-slate-500">
          Memuat daftar event...
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="py-12 text-center">
          <CardContent className="space-y-3">
            <p className="text-sm text-slate-500">
              Tidak ada event yang cocok dengan filter saat ini.
            </p>
            <Button onClick={() => setCreateOpen(true)}>Buat Event Baru</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map(({ event, categories, media }) => (
            <EventCard
              key={event.id}
              event={event}
              categories={categories}
              media={media}
              onToggleStatus={handleToggleStatus}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <CreateEventModal open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
