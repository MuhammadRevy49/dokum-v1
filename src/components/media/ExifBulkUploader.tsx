"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileImage,
  Loader2,
  RefreshCw,
  UploadCloud,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { localRepository } from "@/lib/data/local-repository";
import {
  extractTakenAt,
  formatExifSourceLabel,
  formatShortTime,
} from "@/lib/exif-parser";
import { matchTimestampToCategory } from "@/lib/session-matcher";
import {
  createClientThumbnail,
  saveLocalBlob,
} from "@/lib/storage/local-blob-store";
import { requestPresignedUpload } from "@/lib/storage/r2-presigned";
import type { EventCategory, ExifSource, RundownMode } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ExifBulkUploaderProps {
  eventId: string;
  rundownMode: RundownMode;
  categories: EventCategory[];
  uploaderId: string;
  uploaderName: string;
  onUploadComplete?: (uploadedCount: number) => void;
  compact?: boolean;
}

interface QueueItem {
  id: string;
  file: File;
  status: "queued" | "processing" | "done" | "error";
  takenAtIso?: string;
  exifSource?: ExifSource;
  matchedCategoryName?: string | null;
  errorMessage?: string;
}

export function ExifBulkUploader({
  eventId,
  rundownMode,
  categories,
  uploaderId,
  uploaderName,
  onUploadComplete,
  compact = false,
}: ExifBulkUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [queue, setQueue] = useState<QueueItem[]>([]);

  const processFiles = async (itemsToProcess: QueueItem[]) => {
    if (itemsToProcess.length === 0) return;
    setIsUploading(true);
    let successCount = 0;

    for (const item of itemsToProcess) {
      setQueue((prev) =>
        prev.map((q) =>
          q.id === item.id ? { ...q, status: "processing", errorMessage: undefined } : q
        )
      );

      try {
        const exif = await extractTakenAt(item.file);
        const matchedCategory = matchTimestampToCategory(exif.takenAtIso, categories);
        const thumbnailUrl = await createClientThumbnail(item.file);

        const presigned = await requestPresignedUpload({
          eventId,
          fileName: item.file.name,
          contentType: item.file.type || "application/octet-stream",
        });

        let fileUrl = thumbnailUrl;
        let blobKey: string | undefined;

        if (presigned.mode === "r2") {
          const putRes = await fetch(presigned.uploadUrl, {
            method: "PUT",
            headers: { "Content-Type": item.file.type || "application/octet-stream" },
            body: item.file,
          });
          if (!putRes.ok) {
            throw new Error("Upload ke Cloudflare R2 gagal.");
          }
          fileUrl = presigned.publicUrl;
          blobKey = presigned.objectKey;
        } else {
          blobKey = presigned.objectKey;
          await saveLocalBlob(blobKey, item.file);
        }

        const isVideo = item.file.type.startsWith("video/");
        localRepository.addMediaFiles([
          {
            eventId,
            categoryId: matchedCategory ? matchedCategory.id : null,
            uploaderId,
            uploaderName: uploaderName || "Fotografer",
            fileName: item.file.name,
            fileType: isVideo ? "VIDEO" : "IMAGE",
            sourceDevice: "WEB_BULK_UPLOAD",
            fileUrl,
            thumbnailUrl,
            blobKey,
            fileSize: item.file.size,
            mimeType: item.file.type || "image/jpeg",
            takenAt: exif.takenAtIso,
            exifSource: exif.source,
          },
        ]);

        successCount += 1;
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id
              ? {
                  ...q,
                  status: "done",
                  takenAtIso: exif.takenAtIso,
                  exifSource: exif.source,
                  matchedCategoryName: matchedCategory ? matchedCategory.name : null,
                }
              : q
          )
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "Gagal memproses file.";
        setQueue((prev) =>
          prev.map((q) =>
            q.id === item.id ? { ...q, status: "error", errorMessage: message } : q
          )
        );
      }
    }

    setIsUploading(false);
    if (successCount > 0) {
      onUploadComplete?.(successCount);
    }
  };

  const handleFilesSelected = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const newItems: QueueItem[] = files.map((file, idx) => ({
      id: `${Date.now()}-${idx}-${file.name}`,
      file,
      status: "queued",
    }));
    setQueue((prev) => [...newItems, ...prev].slice(0, 40));
    void processFiles(newItems);
  };

  const handleRetryFailed = () => {
    const failed = queue.filter((q) => q.status === "error");
    if (failed.length > 0) {
      void processFiles(failed);
    }
  };

  const doneCount = queue.filter((q) => q.status === "done").length;
  const errorCount = queue.filter((q) => q.status === "error").length;

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFilesSelected(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed bg-card text-center transition-colors",
          compact ? "px-4 py-6" : "px-6 py-9",
          isDragging
            ? "border-primary bg-primary/8"
            : "border-border hover:border-primary/60 hover:bg-muted/30"
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          className="hidden"
          onChange={(e) => {
            handleFilesSelected(e.target.files);
            e.target.value = "";
          }}
        />
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
          {isUploading ? (
            <Loader2 className="h-6 w-6 animate-spin" />
          ) : (
            <UploadCloud className="h-6 w-6" />
          )}
        </div>
        <p className="font-heading text-sm font-bold text-foreground sm:text-base">
          {isUploading
            ? "Membaca EXIF & mencocokkan ke kategori..."
            : "Bulk Upload DSLR / Mirrorless (Drag & Drop)"}
        </p>
        <p className="mt-1 max-w-lg text-xs text-muted-foreground">
          {rundownMode === "LIVE_TOGGLE"
            ? "Foto dicocokkan dengan rekaman waktu ON/OFF kategori via exifr (fallback nama file & waktu file)."
            : "Metadata DateTimeOriginal dibaca langsung di browser via exifr lalu dicocokkan dengan jadwal kategori."}
        </p>
      </div>

      {queue.length > 0 && (
        <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">
                Antrean Upload ({queue.length})
              </span>
              <Badge variant="secondary">{doneCount} selesai</Badge>
              {errorCount > 0 && (
                <Badge variant="destructive">{errorCount} gagal</Badge>
              )}
            </div>
            <div className="flex items-center gap-2">
              {errorCount > 0 && (
                <Button
                  size="xs"
                  variant="outline"
                  onClick={handleRetryFailed}
                  disabled={isUploading}
                  className="rounded-full"
                >
                  <RefreshCw className="mr-1 h-3 w-3" />
                  Coba Ulang
                </Button>
              )}
              <Button
                size="xs"
                variant="ghost"
                onClick={() => setQueue([])}
                disabled={isUploading}
                className="rounded-full"
              >
                Bersihkan Log
              </Button>
            </div>
          </div>

          <div className="max-h-52 space-y-1.5 overflow-y-auto pr-1">
            {queue.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border/70 bg-muted/40 px-3 py-2 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <FileImage className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                  <span className="max-w-[180px] truncate font-medium text-foreground sm:max-w-xs">
                    {item.file.name}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {item.takenAtIso && (
                    <span className="inline-flex items-center gap-1 tabular-nums text-[11px] text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      {formatShortTime(item.takenAtIso)}
                    </span>
                  )}
                  {item.exifSource && (
                    <Badge variant="outline" className="text-[10px]">
                      {formatExifSourceLabel(item.exifSource)}
                    </Badge>
                  )}
                  {item.status === "done" && (
                    <Badge
                      variant={item.matchedCategoryName ? "default" : "secondary"}
                      className="text-[10px]"
                    >
                      {item.matchedCategoryName ?? "Uncategorized"}
                    </Badge>
                  )}
                  {item.status === "processing" && (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  )}
                  {item.status === "done" && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  )}
                  {item.status === "error" && (
                    <span className="inline-flex items-center gap-1 text-destructive">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {item.errorMessage ?? "Gagal"}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
