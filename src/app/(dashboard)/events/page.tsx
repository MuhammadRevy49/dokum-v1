"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlignJustify,
  Calendar,
  CheckCircle2,
  Filter,
  LayoutGrid,
  Plus,
  X,
} from "lucide-react";
import { CreateEventModal } from "@/components/events/CreateEventModal";
import { EventCard } from "@/components/events/EventCard";
import { Button } from "@/components/ui/button";
import { localRepository } from "@/lib/data/local-repository";
import { useDokumQuery, useDokumReady } from "@/lib/data/use-dokum-sync";
import type { DokumEvent, EventCategory, MediaFile } from "@/lib/types";
import { cn } from "@/lib/utils";

interface EventSummary {
  event: DokumEvent;
  categories: EventCategory[];
  media: MediaFile[];
}

const EMPTY_EVENTS: EventSummary[] = [];

export default function EventsPage() {
  const ready = useDokumReady();
  const [createOpen, setCreateOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "row">("grid");
  const [filterOpen, setFilterOpen] = useState(false);

  // Draft input & applied search/filter states
  const [searchInput, setSearchInput] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "COMPLETED">("ALL");
  const [feedback, setFeedback] = useState<string | null>(null);

  const filterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!filterOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [filterOpen]);

  const summaries = useDokumQuery<EventSummary[]>(
    () =>
      localRepository.getEvents().map((event) => ({
        event,
        categories: localRepository.getCategories(event.id),
        media: localRepository.getMediaFiles(event.id),
      })),
    EMPTY_EVENTS
  );

  const effectiveQuery = searchInput.trim() || appliedQuery.trim();
  const hasActiveFilter = Boolean(startDate || endDate || statusFilter !== "ALL");

  const filtered = useMemo(() => {
    const q = effectiveQuery.toLowerCase();
    return summaries.filter(({ event }) => {
      if (statusFilter !== "ALL" && event.status !== statusFilter) return false;
      if (startDate && event.eventDate < startDate) return false;
      if (endDate && event.eventDate > endDate) return false;
      if (q) {
        return (
          event.title.toLowerCase().includes(q) ||
          (event.description?.toLowerCase().includes(q) ?? false) ||
          event.inviteCode.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [effectiveQuery, endDate, startDate, statusFilter, summaries]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedQuery(searchInput);
    setFilterOpen(false);
  };

  const handleReset = () => {
    setSearchInput("");
    setAppliedQuery("");
    setStartDate("");
    setEndDate("");
    setStatusFilter("ALL");
    setFilterOpen(false);
  };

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

  return (
    <div className="space-y-6">
      {/* Search, Filter, View Switcher & CTA Toolbar */}
      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between"
      >
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          {/* Joined Search Input + Filter Popover Trigger */}
          <div ref={filterRef} className="relative flex-1 min-w-[240px] max-w-md">
            <div className="flex h-10 w-full items-center overflow-hidden rounded-xl border border-border bg-card shadow-2xs focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Cari acara disini..."
                className="h-full min-w-0 flex-1 bg-transparent px-3.5 text-sm text-foreground placeholder:text-muted-foreground outline-none"
              />
              <button
                type="button"
                onClick={() => setFilterOpen((prev) => !prev)}
                className={cn(
                  "relative flex h-full shrink-0 cursor-pointer items-center gap-1.5 border-l border-border px-3.5 text-xs font-medium transition-colors",
                  filterOpen || hasActiveFilter
                    ? "bg-accent/70 text-primary dark:bg-primary/20 dark:text-[#22D3EE]"
                    : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                )}
              >
                <Filter className="h-3.5 w-3.5" />
                <span>Filter</span>
                {hasActiveFilter && (
                  <span className="h-1.5 w-1.5 rounded-full bg-primary dark:bg-[#22D3EE]" />
                )}
              </button>
            </div>

            {/* Filter Tanggal & Status Popover */}
            {filterOpen && (
              <div className="absolute right-0 top-[calc(100%+8px)] z-30 w-full min-w-[280px] max-w-xs rounded-2xl border border-border bg-popover p-4 text-popover-foreground shadow-xl">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold text-foreground">
                      Filter Tanggal
                    </p>
                    {hasActiveFilter && (
                      <button
                        type="button"
                        onClick={() => {
                          setStartDate("");
                          setEndDate("");
                          setStatusFilter("ALL");
                        }}
                        className="cursor-pointer text-[11px] font-medium text-primary hover:underline dark:text-[#22D3EE]"
                      >
                        Bersihkan
                      </button>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-medium text-muted-foreground">
                        Tanggal Mulai
                      </span>
                      <div className="relative flex items-center">
                        <Calendar className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-muted-foreground" />
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="h-9 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-xs text-foreground outline-none focus:border-primary"
                        />
                      </div>
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[11px] font-medium text-muted-foreground">
                        Tanggal Akhir
                      </span>
                      <div className="relative flex items-center">
                        <Calendar className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-muted-foreground" />
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className="h-9 w-full rounded-xl border border-border bg-background pl-9 pr-3 text-xs text-foreground outline-none focus:border-primary"
                        />
                      </div>
                    </label>
                  </div>

                  <div className="space-y-1.5 border-t border-border pt-3">
                    <p className="text-[11px] font-medium text-muted-foreground">
                      Status Acara
                    </p>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { key: "ALL" as const, label: "Semua" },
                        { key: "ACTIVE" as const, label: "Aktif" },
                        { key: "COMPLETED" as const, label: "Selesai" },
                      ].map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => setStatusFilter(opt.key)}
                          className={cn(
                            "h-8 cursor-pointer rounded-lg border text-xs font-medium transition-colors",
                            statusFilter === opt.key
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-background text-muted-foreground hover:text-foreground"
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Button
            type="submit"
            className="h-10 rounded-xl px-5 text-sm font-semibold shadow-2xs"
          >
            Cari
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={handleReset}
            className="h-10 rounded-xl border-border bg-card px-4 text-sm font-semibold text-primary hover:bg-accent/50 dark:text-[#22D3EE]"
          >
            Reset
          </Button>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          {/* Grid / Row Switcher */}
          <div
            role="group"
            aria-label="Tampilan acara"
            className="inline-flex h-10 items-center rounded-xl border border-border bg-muted/50 p-1 dark:bg-card/60"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-all",
                viewMode === "grid"
                  ? "bg-card text-primary shadow-xs ring-1 ring-border/70 dark:bg-secondary dark:text-[#22D3EE]"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              <span>Grid</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode("row")}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-all",
                viewMode === "row"
                  ? "bg-card text-primary shadow-xs ring-1 ring-border/70 dark:bg-secondary dark:text-[#22D3EE]"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <AlignJustify className="h-3.5 w-3.5" />
              <span>Row</span>
            </button>
          </div>

          <Button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="h-10 gap-1.5 rounded-xl px-5 text-sm font-semibold shadow-xs"
          >
            <Plus className="h-4 w-4" />
            Tambah Acara
          </Button>
        </div>
      </form>

      {/* Active Filter Summary Chips */}
      {(hasActiveFilter || effectiveQuery) && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-muted-foreground">Filter aktif:</span>
          {effectiveQuery && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-medium text-foreground">
              Kata kunci: &ldquo;{effectiveQuery}&rdquo;
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setAppliedQuery("");
                }}
                className="cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {startDate && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-medium text-foreground">
              Dari: {startDate}
              <button
                type="button"
                onClick={() => setStartDate("")}
                className="cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {endDate && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-medium text-foreground">
              Sampai: {endDate}
              <button
                type="button"
                onClick={() => setEndDate("")}
                className="cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
          {statusFilter !== "ALL" && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 font-medium text-foreground">
              Status: {statusFilter === "ACTIVE" ? "Aktif" : "Selesai"}
              <button
                type="button"
                onClick={() => setStatusFilter("ALL")}
                className="cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          )}
        </div>
      )}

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

      {/* Events Content (Grid or Row) */}
      {!ready ? (
        <div className="rounded-2xl border border-border bg-card py-16 text-center text-sm text-muted-foreground">
          Memuat daftar acara...
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border bg-card py-16 text-center px-4">
          <p className="text-sm text-muted-foreground">
            Tidak ada acara yang cocok dengan pencarian atau filter saat ini.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={handleReset} className="rounded-xl">
              Reset Filter
            </Button>
            <Button onClick={() => setCreateOpen(true)} className="rounded-xl">
              <Plus className="mr-1.5 h-4 w-4" />
              Tambah Acara
            </Button>
          </div>
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filtered.map(({ event, categories, media }) => (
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
      ) : (
        <div className="flex flex-col gap-4">
          {filtered.map(({ event, categories, media }) => (
            <EventCard
              key={event.id}
              event={event}
              categories={categories}
              media={media}
              variant="row"
              onShare={handleShare}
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
