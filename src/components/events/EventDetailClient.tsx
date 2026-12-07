"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Radio,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { BulkActionBar } from "@/components/gallery/BulkActionBar";
import { MediaGrid } from "@/components/gallery/MediaGrid";
import { TimeRangeSlider } from "@/components/gallery/TimeRangeSlider";
import { ExifBulkUploader } from "@/components/media/ExifBulkUploader";
import { MobileCameraWatcher } from "@/components/media/MobileCameraWatcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { localRepository } from "@/lib/data/local-repository";
import { useDokumQuery, useDokumReady } from "@/lib/data/use-dokum-sync";
import type { DokumEvent, EventCategory, MediaFile, UserProfile } from "@/lib/types";
import { cn } from "@/lib/utils";

interface EventDetailClientProps {
  eventId: string;
}

const EMPTY_DETAIL: {
  event: DokumEvent | null;
  user: UserProfile | null;
  categories: EventCategory[];
  media: MediaFile[];
} = {
  event: null,
  user: null,
  categories: [],
  media: [],
};

export function EventDetailClient({ eventId }: EventDetailClientProps) {
  const ready = useDokumReady();
  const { event, user, categories, media } = useDokumQuery(
    () => ({
      event: localRepository.getEventById(eventId),
      user: localRepository.getCurrentUser(),
      categories: localRepository.getCategories(eventId),
      media: localRepository.getMediaFiles(eventId),
    }),
    EMPTY_DETAIL,
    eventId
  );

  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const activeCategory = useMemo(
    () => categories.find((c) => c.isActive) ?? null,
    [categories]
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of media) {
      const key = item.categoryId ?? "uncategorized";
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [media]);

  const filteredMedia = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return media.filter((item) => {
      if (categoryFilter === "uncategorized" && item.categoryId !== null) {
        return false;
      }
      if (
        categoryFilter !== "all" &&
        categoryFilter !== "uncategorized" &&
        item.categoryId !== categoryFilter
      ) {
        return false;
      }
      if (q) {
        return (
          item.fileName.toLowerCase().includes(q) ||
          item.uploaderName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [categoryFilter, media, searchQuery]);

  if (!ready) {
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat detail event...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-md py-16 text-center space-y-4">
        <p className="text-sm text-slate-500">Event tidak ditemukan di penyimpanan lokal.</p>
        <Link href="/events">
          <Button>Kembali ke Daftar Event</Button>
        </Link>
      </div>
    );
  }

  const uncategorizedCount = counts.get("uncategorized") ?? 0;

  const handleCopyInvite = async () => {
    const url = `${window.location.origin}/join/${event.inviteCode}`;
    await navigator.clipboard.writeText(url).catch(() => null);
    setCopiedInvite(true);
    setTimeout(() => setCopiedInvite(false), 2000);
  };

  const handleExportManifest = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      event,
      categories,
      mediaFiles: media.map((m) => ({
        id: m.id,
        fileName: m.fileName,
        fileType: m.fileType,
        sourceDevice: m.sourceDevice,
        categoryId: m.categoryId,
        categoryName:
          categories.find((c) => c.id === m.categoryId)?.name ?? "Uncategorized",
        takenAt: m.takenAt,
        exifSource: m.exifSource,
        uploaderName: m.uploaderName,
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dokum-${event.inviteCode.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleBulkMove = (targetCategoryId: string | null) => {
    const count = selectedIds.length;
    localRepository.bulkMoveMedia(selectedIds, targetCategoryId);
    const targetName = targetCategoryId
      ? categories.find((c) => c.id === targetCategoryId)?.name ?? "Kategori"
      : "Uncategorized";
    setSelectedIds([]);
    setFeedback(`${count} file dipindahkan ke "${targetName}".`);
  };

  const handleBulkDelete = () => {
    if (!window.confirm(`Hapus ${selectedIds.length} file terpilih?`)) return;
    localRepository.deleteMediaFiles(selectedIds);
    setSelectedIds([]);
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Event Header Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <Link
              href="/events"
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Semua Event
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-heading text-xl font-extrabold text-slate-900 sm:text-2xl">
                {event.title}
              </h1>
              <Badge
                className={
                  event.rundownMode === "LIVE_TOGGLE"
                    ? "bg-[#10B981] text-white"
                    : "bg-[#4F46E5] text-white"
                }
              >
                {event.rundownMode === "LIVE_TOGGLE" ? (
                  <>
                    <Radio className="mr-1 h-3 w-3" />
                    Live Toggle
                  </>
                ) : (
                  <>
                    <Clock className="mr-1 h-3 w-3" />
                    Terjadwal (EXIF)
                  </>
                )}
              </Badge>
              {activeCategory && (
                <Badge className="bg-emerald-50 text-emerald-700 border border-emerald-200">
                  ON: {activeCategory.name}
                </Badge>
              )}
            </div>
            {event.description && (
              <p className="text-xs text-slate-500">{event.description}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link href={`/events/${event.id}/rundown`}>
              <Button size="sm" variant="default" className="gap-1.5">
                <SlidersHorizontal className="h-3.5 w-3.5" />
                {event.rundownMode === "LIVE_TOGGLE"
                  ? "Kontrol Live On/Off"
                  : "Jadwal & Retroactive Edit"}
              </Button>
            </Link>
            <Button size="sm" variant="outline" onClick={handleCopyInvite}>
              {copiedInvite ? (
                <>
                  <Check className="mr-1.5 h-3.5 w-3.5 text-[#10B981]" />
                  Link Disalin
                </>
              ) : (
                <>
                  <Copy className="mr-1.5 h-3.5 w-3.5" />
                  Invite ({event.inviteCode})
                </>
              )}
            </Button>
            <Link href={`/join/${event.inviteCode}`} target="_blank">
              <Button size="icon-sm" variant="outline" title="Buka Portal Fotografer">
                <ExternalLink className="h-4 w-4" />
              </Button>
            </Link>
            <Button
              size="icon-sm"
              variant="outline"
              onClick={handleExportManifest}
              title="Export Manifest JSON"
            >
              <Download className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </section>

      {feedback && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
            {feedback}
          </span>
          <Button variant="ghost" size="xs" onClick={() => setFeedback(null)}>
            Tutup
          </Button>
        </div>
      )}

      {/* Uploader Tabs: DSLR Bulk Upload & Kamera HP */}
      <Tabs
        defaultValue={event.rundownMode === "LIVE_TOGGLE" ? "mobile" : "bulk"}
        className="space-y-3"
      >
        <TabsList>
          <TabsTrigger value="bulk">Web Bulk Upload (DSLR / EXIF)</TabsTrigger>
          <TabsTrigger value="mobile">Kamera HP (Live On/Off)</TabsTrigger>
        </TabsList>

        <TabsContent value="bulk">
          <ExifBulkUploader
            eventId={event.id}
            rundownMode={event.rundownMode}
            categories={categories}
            uploaderId={user?.id ?? "usr-demo-1"}
            uploaderName={user?.fullName ?? "Andi Pratama"}
            onUploadComplete={(count) =>
              setFeedback(`${count} file diproses via ExifBulkUploader.`)
            }
          />
        </TabsContent>

        <TabsContent value="mobile">
          <MobileCameraWatcher
            eventId={event.id}
            activeCategory={activeCategory}
            uploaderId={user?.id ?? "usr-demo-1"}
            uploaderName={user?.fullName ?? "Andi Pratama"}
            onCaptureComplete={(count, name) =>
              setFeedback(`${count} tangkapan HP langsung masuk ke "${name}".`)
            }
          />
        </TabsContent>
      </Tabs>

      {/* Filter Kategori + Pencarian + Time-Range Slider */}
      <section className="space-y-3">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            <Button
              size="sm"
              variant={categoryFilter === "all" ? "default" : "outline"}
              onClick={() => {
                setCategoryFilter("all");
                setSelectedIds([]);
              }}
            >
              Semua
              <Badge variant="secondary" className="ml-1.5">
                {media.length}
              </Badge>
            </Button>

            {categories.map((cat) => (
              <Button
                key={cat.id}
                size="sm"
                variant={categoryFilter === cat.id ? "default" : "outline"}
                onClick={() => {
                  setCategoryFilter(cat.id);
                  setSelectedIds([]);
                }}
              >
                {cat.isActive && (
                  <span className="mr-1.5 h-2 w-2 rounded-full bg-[#10B981]" />
                )}
                {cat.name}
                <Badge variant="secondary" className="ml-1.5">
                  {counts.get(cat.id) ?? 0}
                </Badge>
              </Button>
            ))}

            <Button
              size="sm"
              variant={categoryFilter === "uncategorized" ? "default" : "outline"}
              onClick={() => {
                setCategoryFilter("uncategorized");
                setSelectedIds([]);
              }}
              className={cn(
                uncategorizedCount > 0 &&
                  categoryFilter !== "uncategorized" &&
                  "border-amber-400 text-amber-700"
              )}
            >
              Uncategorized
              <Badge variant="secondary" className="ml-1.5">
                {uncategorizedCount}
              </Badge>
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama file / fotografer..."
                className="bg-white pl-8"
              />
            </div>
            {filteredMedia.length > 0 && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  setSelectedIds(
                    selectedIds.length === filteredMedia.length
                      ? []
                      : filteredMedia.map((m) => m.id)
                  )
                }
              >
                {selectedIds.length === filteredMedia.length
                  ? "Batal Pilih"
                  : "Pilih Semua"}
              </Button>
            )}
          </div>
        </div>

        <TimeRangeSlider
          media={filteredMedia}
          onSelectRange={(ids) => setSelectedIds(ids)}
        />

        <p className="text-xs text-slate-500">
          Tips: Klik foto lalu tahan{" "}
          <kbd className="rounded border bg-white px-1 py-0.5 font-mono text-[10px]">
            Shift + Klik
          </kbd>{" "}
          pada foto lain untuk memilih rentang berurutan dan memindahkannya secara massal.
        </p>
      </section>

      <MediaGrid
        media={filteredMedia}
        categories={categories}
        selectedIds={selectedIds}
        onSelectionChange={setSelectedIds}
      />

      <BulkActionBar
        selectedCount={selectedIds.length}
        categories={categories}
        onMoveToCategory={handleBulkMove}
        onDeleteSelected={handleBulkDelete}
        onClearSelection={() => setSelectedIds([])}
      />
    </div>
  );
}
