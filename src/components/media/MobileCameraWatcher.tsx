"use client";

import { useRef, useState } from "react";
import { Camera, CheckCircle2, Loader2, Radio, Smartphone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { localRepository } from "@/lib/data/local-repository";
import { extractTakenAt } from "@/lib/exif-parser";
import {
  createClientThumbnail,
  saveLocalBlob,
} from "@/lib/storage/local-blob-store";
import { requestPresignedUpload } from "@/lib/storage/r2-presigned";
import type { EventCategory } from "@/lib/types";

interface MobileCameraWatcherProps {
  eventId: string;
  activeCategory: EventCategory | null;
  uploaderId: string;
  uploaderName: string;
  onCaptureComplete?: (count: number, targetCategoryName: string) => void;
}

/**
 * Simulates & handles mobile camera quick-import:
 * When a category has `isActive === true` (ON), any photo/video captured or selected
 * from the phone camera is routed straight into that active category.
 */
export function MobileCameraWatcher({
  eventId,
  activeCategory,
  uploaderId,
  uploaderName,
  onCaptureComplete,
}: MobileCameraWatcherProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastMessage, setLastMessage] = useState<string | null>(null);

  const handleCameraFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0 || !activeCategory) return;
    setIsProcessing(true);

    const files = Array.from(fileList);
    let uploaded = 0;

    for (const file of files) {
      const exif = await extractTakenAt(file);
      const thumbnailUrl = await createClientThumbnail(file);
      const presigned = await requestPresignedUpload({
        eventId,
        fileName: file.name,
        contentType: file.type || "application/octet-stream",
      });

      let fileUrl = thumbnailUrl;
      let blobKey: string | undefined;

      if (presigned.mode === "r2") {
        const putRes = await fetch(presigned.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type || "application/octet-stream" },
          body: file,
        });
        if (putRes.ok) {
          fileUrl = presigned.publicUrl;
          blobKey = presigned.objectKey;
        }
      } else {
        blobKey = presigned.objectKey;
        await saveLocalBlob(blobKey, file);
      }

      const isVideo = file.type.startsWith("video/");
      localRepository.addMediaFiles([
        {
          eventId,
          categoryId: activeCategory.id,
          uploaderId,
          uploaderName,
          fileName: file.name,
          fileType: isVideo ? "VIDEO" : "IMAGE",
          sourceDevice: "MOBILE_CAMERA",
          fileUrl,
          thumbnailUrl,
          blobKey,
          fileSize: file.size,
          mimeType: file.type || "image/jpeg",
          takenAt: exif.takenAtIso,
          exifSource: exif.source,
        },
      ]);
      uploaded += 1;
    }

    setIsProcessing(false);
    const msg = `${uploaded} tangkapan kamera HP masuk ke "${activeCategory.name}".`;
    setLastMessage(msg);
    onCaptureComplete?.(uploaded, activeCategory.name);
  };

  return (
    <Card
      className={
        activeCategory
          ? "border-[#10B981]/50 bg-emerald-50/50"
          : "border-slate-200 bg-slate-50/70"
      }
    >
      <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#10B981]/15 text-[#10B981]">
              <Smartphone className="h-4 w-4" />
            </span>
            <h3 className="font-heading text-sm font-bold text-slate-900">
              Mode Kamera HP (Auto-Sync Kategori ON)
            </h3>
            {activeCategory ? (
              <Badge className="gap-1 bg-[#10B981] text-white hover:bg-[#10B981]">
                <Radio className="h-3 w-3 animate-pulse" />
                ON: {activeCategory.name}
              </Badge>
            ) : (
              <Badge variant="outline">Belum ada kategori ON</Badge>
            )}
          </div>
          <p className="text-xs text-slate-600">
            {activeCategory
              ? `Foto/video yang diambil dari HP langsung diarahkan ke folder "${activeCategory.name}".`
              : "Nyalakan salah satu kategori di menu Kontrol Live agar kamera HP otomatis masuk ke folder aktif."}
          </p>
          {lastMessage && (
            <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {lastMessage}
            </p>
          )}
        </div>

        <div className="shrink-0">
          <input
            ref={inputRef}
            type="file"
            accept="image/*,video/*"
            capture="environment"
            multiple
            className="hidden"
            onChange={(e) => {
              void handleCameraFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <Button
            type="button"
            disabled={!activeCategory || isProcessing}
            onClick={() => inputRef.current?.click()}
            className="w-full gap-2 bg-[#10B981] text-white hover:bg-emerald-600 sm:w-auto"
          >
            {isProcessing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Camera className="h-4 w-4" />
            )}
            Ambil Foto / Quick-Import HP
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
