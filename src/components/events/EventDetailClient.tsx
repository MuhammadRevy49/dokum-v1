"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Film,
  Folder,
  Image as ImageIcon,
  Radio,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { DokumLoading } from "@/components/common/DokumLoading";
import { EmptyState } from "@/components/common/EmptyState";
import { FeedbackBanner } from "@/components/common/FeedbackBanner";
import { EventCoverImage } from "@/components/events/EventCoverImage";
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
import { formatIndoDate } from "@/lib/exif-parser";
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

  useEffect(() => {
    if (!ready) return;
    document.title = event
      ? `Dokum - ${event.title}`
      : "Dokum - Acara Tidak Ditemukan";
  }, [event, ready]);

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

  const photoCount = useMemo(
    () => media.filter((m) => m.fileType === "IMAGE").length,
    [media]
  );
  const videoCount = useMemo(
    () => media.filter((m) => m.fileType === "VIDEO").length,
    [media]
  );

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
    return <DokumLoading label="Memuat detail acara..." />;
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card">
        <EmptyState
          variant="not-found"
          imageSize="sm"
          title="Acara Tidak Ditemukan"
          description="Acara tidak ditemukan di penyimpanan lokal."
          action={
            <Link href="/events">
              <Button className="rounded-full">Kembali ke Daftar Acara</Button>
            </Link>
          }
          className="py-8"
        />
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
      {/* Modern Event Hero Card with Cover Thumbnail */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-stretch">
          {/* Left Cover Thumbnail (falls back to blue circle gradient) */}
          <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-muted lg:aspect-auto lg:w-[340px] xl:w-[390px]">
            <EventCoverImage
              thumbnailUrl={event.thumbnailUrl}
              title={event.title}
            />

            {/* Top-left Status & Mode Badges */}
            <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
              <Badge
                className={cn(
                  "border-0 text-[10px] font-semibold shadow-xs backdrop-blur-sm",
                  event.rundownMode === "LIVE_TOGGLE"
                    ? "bg-emerald-500/90 text-white"
                    : "bg-black/55 text-white"
                )}
              >
                {event.rundownMode === "LIVE_TOGGLE" ? (
                  <>
                    <Radio className="mr-1 h-2.5 w-2.5" />
                    Live Toggle
                  </>
                ) : (
                  <>
                    <Clock className="mr-1 h-2.5 w-2.5" />
                    Terjadwal (EXIF)
                  </>
                )}
              </Badge>
              {event.status === "COMPLETED" && (
                <Badge className="border-0 bg-zinc-900/80 text-[10px] text-zinc-200">
                  Selesai
                </Badge>
              )}
            </div>

            {/* Bottom Active Live Banner */}
            {activeCategory && (
              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center gap-1.5 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-pulse" />
                <span className="truncate">LIVE: {activeCategory.name}</span>
              </div>
            )}
          </div>

          {/* Right Event Info & Primary Controls */}
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-5 p-5 sm:p-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href="/events"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors hover:text-[#0475B1] dark:hover:text-[#2EBEF0]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Semua Acara
                </Link>

                <span className="inline-flex items-center rounded-full border border-border bg-muted/50 px-3 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  Kode Undangan: {event.inviteCode}
                </span>
              </div>

              <div className="space-y-1.5">
                <h1 className="font-heading text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  {event.title}
                </h1>
                {event.description && (
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {event.description}
                  </p>
                )}
              </div>

              {/* Metadata Strip */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-0.5 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#0475B1] dark:text-[#2EBEF0]" />
                  <span>{formatIndoDate(event.eventDate)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Folder className="h-3.5 w-3.5 text-[#0475B1] dark:text-[#2EBEF0]" />
                  <span>{categories.length} Kategori</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ImageIcon className="h-3.5 w-3.5 text-[#0475B1] dark:text-[#2EBEF0]" />
                  <span>{photoCount} Foto</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Film className="h-3.5 w-3.5 text-[#0475B1] dark:text-[#2EBEF0]" />
                  <span>{videoCount} Video</span>
                </span>
              </div>
            </div>

            {/* Action Toolbar */}
            <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
              <Link href={`/events/${event.id}/rundown`}>
                <Button className="h-10 gap-1.5 rounded-full px-5 text-sm font-semibold shadow-xs">
                  <SlidersHorizontal className="h-4 w-4" />
                  {event.rundownMode === "LIVE_TOGGLE"
                    ? "Kontrol Live On/Off"
                    : "Jadwal & Retroactive Edit"}
                </Button>
              </Link>
              <Button
                variant="outline"
                onClick={handleCopyInvite}
                className="h-10 rounded-full px-4 text-sm font-medium"
              >
                {copiedInvite ? (
                  <>
                    <Check className="mr-1.5 h-4 w-4 text-emerald-500" />
                    Link Disalin
                  </>
                ) : (
                  <>
                    <Copy className="mr-1.5 h-4 w-4" />
                    Salin Invite
                  </>
                )}
              </Button>
              <Link href={`/join/${event.inviteCode}`} target="_blank">
                <Button
                  size="icon-lg"
                  variant="outline"
                  title="Buka Portal Fotografer"
                  className="rounded-full"
                >
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </Link>
              <Button
                size="icon-lg"
                variant="outline"
                onClick={handleExportManifest}
                title="Export Manifest JSON"
                className="rounded-full"
              >
                <Download className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

      {/* Uploader Tabs: DSLR Bulk Upload & Kamera HP */}
      <Tabs
        defaultValue={event.rundownMode === "LIVE_TOGGLE" ? "mobile" : "bulk"}
        className="space-y-3"
      >
        <TabsList className="h-10 rounded-full border border-border bg-muted/60 p-1 dark:bg-card">
          <TabsTrigger
            value="bulk"
            className="h-8 rounded-full px-4 text-xs font-semibold data-[active]:bg-card data-[active]:text-[#0475B1] dark:data-[active]:bg-secondary dark:data-[active]:text-[#2EBEF0] sm:text-sm"
          >
            Web Bulk Upload (DSLR / EXIF)
          </TabsTrigger>
          <TabsTrigger
            value="mobile"
            className="h-8 rounded-full px-4 text-xs font-semibold data-[active]:bg-card data-[active]:text-[#0475B1] dark:data-[active]:bg-secondary dark:data-[active]:text-[#2EBEF0] sm:text-sm"
          >
            Kamera HP (Live On/Off)
          </TabsTrigger>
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

      {/* Filter Kategori + Pencarian Card */}
      <section className="space-y-3.5 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            <Button
              size="sm"
              variant={categoryFilter === "all" ? "default" : "outline"}
              onClick={() => {
                setCategoryFilter("all");
                setSelectedIds([]);
              }}
              className="h-8 rounded-full"
            >
              Semua
              <Badge variant="secondary" className="ml-1.5 rounded-full">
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
                className="h-8 rounded-full"
              >
                {cat.isActive && (
                  <span className="mr-1.5 h-2 w-2 rounded-full bg-emerald-400" />
                )}
                {cat.name}
                <Badge variant="secondary" className="ml-1.5 rounded-full">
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
                "h-8 rounded-full",
                uncategorizedCount > 0 &&
                  categoryFilter !== "uncategorized" &&
                  "border-amber-500/50 text-amber-600 dark:text-amber-400"
              )}
            >
              Uncategorized
              <Badge variant="secondary" className="ml-1.5 rounded-full">
                {uncategorizedCount}
              </Badge>
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama file / fotografer..."
                className="h-9 rounded-xl bg-background pl-9"
              />
            </div>
            {filteredMedia.length > 0 && (
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setSelectedIds(
                    selectedIds.length === filteredMedia.length
                      ? []
                      : filteredMedia.map((m) => m.id)
                  )
                }
                className="h-9 rounded-full shrink-0"
              >
                {selectedIds.length === filteredMedia.length
                  ? "Batal Pilih"
                  : "Pilih Semua"}
              </Button>
            )}
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          Tips: Klik foto lalu tahan{" "}
          <kbd className="rounded border border-border bg-muted/50 px-1.5 py-0.5 text-[10px]">
            Shift + Klik
          </kbd>{" "}
          pada foto lain untuk memilih rentang berurutan dan memindahkannya secara massal.
        </p>
      </section>

      <TimeRangeSlider
        media={filteredMedia}
        onSelectRange={(ids) => setSelectedIds(ids)}
      />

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
