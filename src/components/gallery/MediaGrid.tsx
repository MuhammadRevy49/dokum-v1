"use client";

import { useEffect, useState } from "react";
import { Check, Clock, Laptop, Maximize2, Smartphone, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  formatExifSourceLabel,
  formatFullDateTime,
  formatShortTime,
} from "@/lib/exif-parser";
import { getLocalBlobUrl } from "@/lib/storage/local-blob-store";
import type { EventCategory, MediaFile } from "@/lib/types";
import { cn } from "@/lib/utils";

interface MediaGridProps {
  media: MediaFile[];
  categories: EventCategory[];
  selectedIds: string[];
  onSelectionChange: (nextIds: string[]) => void;
}

export function MediaGrid({
  media,
  categories,
  selectedIds,
  onSelectionChange,
}: MediaGridProps) {
  const [lastSelectedIndex, setLastSelectedIndex] = useState<number | null>(null);
  const [previewItem, setPreviewItem] = useState<MediaFile | null>(null);
  const [previewFullUrl, setPreviewFullUrl] = useState<string | null>(null);

  const selectedSet = new Set(selectedIds);
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  useEffect(() => {
    let activeObjectUrl: string | null = null;
    let cancelled = false;

    if (!previewItem) {
      return;
    }

    if (previewItem.blobKey) {
      void getLocalBlobUrl(previewItem.blobKey).then((url) => {
        if (cancelled) {
          if (url) URL.revokeObjectURL(url);
          return;
        }
        activeObjectUrl = url;
        setPreviewFullUrl(url ?? previewItem.fileUrl);
      });
    }

    return () => {
      cancelled = true;
      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
      }
      setPreviewFullUrl(null);
    };
  }, [previewItem]);

  const handleCardClick = (
    e: React.MouseEvent<HTMLDivElement>,
    index: number,
    item: MediaFile
  ) => {
    if (e.shiftKey && lastSelectedIndex !== null && lastSelectedIndex < media.length) {
      const start = Math.min(lastSelectedIndex, index);
      const end = Math.max(lastSelectedIndex, index);
      const rangeIds = media.slice(start, end + 1).map((m) => m.id);
      const merged = new Set([...selectedIds, ...rangeIds]);
      onSelectionChange(Array.from(merged));
      return;
    }

    const next = new Set(selectedIds);
    if (next.has(item.id)) {
      next.delete(item.id);
    } else {
      next.add(item.id);
    }
    setLastSelectedIndex(index);
    onSelectionChange(Array.from(next));
  };

  if (media.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white py-14 text-center text-sm text-slate-500">
        Belum ada media di kategori ini. Upload foto lewat dropzone atau gunakan tombol
        kamera HP.
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
        {media.map((item, index) => {
          const isSelected = selectedSet.has(item.id);
          const categoryName = item.categoryId
            ? categoryMap.get(item.categoryId) ?? "Kategori Dihapus"
            : null;

          return (
            <div
              key={item.id}
              onClick={(e) => handleCardClick(e, index, item)}
              className={cn(
                "group relative cursor-pointer select-none overflow-hidden rounded-xl border bg-white transition-all",
                isSelected
                  ? "border-[#4F46E5] ring-2 ring-[#4F46E5] shadow-md"
                  : "border-slate-200 hover:border-[#4F46E5]/50"
              )}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.thumbnailUrl}
                  alt={item.fileName}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                />

                <div
                  className={cn(
                    "absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full border text-xs transition-colors",
                    isSelected
                      ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                      : "border-white/70 bg-black/45 text-white opacity-80 group-hover:opacity-100"
                  )}
                >
                  {isSelected && <Check className="h-3.5 w-3.5" />}
                </div>

                <Button
                  type="button"
                  size="icon-xs"
                  variant="secondary"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPreviewItem(item);
                  }}
                  className="absolute right-2 top-2 opacity-0 transition-opacity group-hover:opacity-100"
                  title="Lihat detail media"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </Button>

                <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white">
                  {item.sourceDevice === "MOBILE_CAMERA" ? (
                    <Smartphone className="h-2.5 w-2.5 text-[#10B981]" />
                  ) : (
                    <Laptop className="h-2.5 w-2.5 text-indigo-300" />
                  )}
                  {formatShortTime(item.takenAt)}
                </div>

                <div className="absolute bottom-2 right-2">
                  <Badge
                    variant="outline"
                    className="border-white/20 bg-black/65 text-[9px] text-white"
                  >
                    {formatExifSourceLabel(item.exifSource)}
                  </Badge>
                </div>
              </div>

              <div className="space-y-1 p-2.5">
                <p className="truncate text-xs font-medium text-slate-900">
                  {item.fileName}
                </p>
                <div className="flex items-center justify-between gap-1">
                  <Badge
                    variant={categoryName ? "secondary" : "outline"}
                    className={cn(
                      "max-w-[130px] truncate text-[10px]",
                      !categoryName && "border-amber-400 text-amber-700"
                    )}
                  >
                    {categoryName ?? "Uncategorized"}
                  </Badge>
                  <span className="truncate text-[10px] text-slate-400">
                    {item.uploaderName}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <Dialog
        open={Boolean(previewItem)}
        onOpenChange={(open) => {
          if (!open) setPreviewItem(null);
        }}
      >
        <DialogContent className="max-w-3xl">
          {previewItem && (
            <>
              <DialogHeader>
                <DialogTitle className="truncate">{previewItem.fileName}</DialogTitle>
                <DialogDescription>
                  Detail metadata EXIF, sumber perangkat, dan kategori rundown
                </DialogDescription>
              </DialogHeader>
              <div className="overflow-hidden rounded-lg border bg-slate-950">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewFullUrl ?? previewItem.fileUrl}
                  alt={previewItem.fileName}
                  className="max-h-[60vh] w-full object-contain"
                />
              </div>
              <div className="grid gap-2 text-xs sm:grid-cols-3">
                <div className="flex items-center gap-1.5 rounded-md border p-2">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  <span>{formatFullDateTime(previewItem.takenAt)}</span>
                </div>
                <div className="flex items-center gap-1.5 rounded-md border p-2">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  <span>{previewItem.uploaderName}</span>
                </div>
                <div className="flex items-center justify-between rounded-md border p-2">
                  <span className="text-slate-500">Kategori:</span>
                  <Badge variant="secondary">
                    {previewItem.categoryId
                      ? categoryMap.get(previewItem.categoryId) ?? "Kategori"
                      : "Uncategorized"}
                  </Badge>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
