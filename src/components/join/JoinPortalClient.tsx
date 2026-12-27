"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Radio, UserCheck } from "lucide-react";
import { DokumLogo } from "@/components/brand/DokumLogo";
import { DokumLoading } from "@/components/common/DokumLoading";
import { EmptyState } from "@/components/common/EmptyState";
import { FeedbackBanner } from "@/components/common/FeedbackBanner";
import { ExifBulkUploader } from "@/components/media/ExifBulkUploader";
import { MobileCameraWatcher } from "@/components/media/MobileCameraWatcher";
import { ThemeIconButton } from "@/components/theme/ThemeSwitch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { localRepository } from "@/lib/data/local-repository";
import {
  useDokumQuery,
  useDokumReady,
  useLocalStorageString,
} from "@/lib/data/use-dokum-sync";
import { formatShortTime } from "@/lib/exif-parser";
import type { DokumEvent, EventCategory, MediaFile } from "@/lib/types";

const PHOTOGRAPHER_NAME_KEY = "dokum_photographer_name_v1";

interface JoinPortalClientProps {
  inviteCode: string;
}

const EMPTY_JOIN_SNAPSHOT: {
  event: DokumEvent | null;
  categories: EventCategory[];
  media: MediaFile[];
} = {
  event: null,
  categories: [],
  media: [],
};

export function JoinPortalClient({ inviteCode }: JoinPortalClientProps) {
  const ready = useDokumReady();
  const { event, categories, media } = useDokumQuery(
    () => {
      const found = localRepository.getEventByInviteCode(inviteCode);
      return {
        event: found,
        categories: found ? localRepository.getCategories(found.id) : [],
        media: found ? localRepository.getMediaFiles(found.id) : [],
      };
    },
    EMPTY_JOIN_SNAPSHOT,
    inviteCode
  );

  const [photographerName, setPhotographerName] = useLocalStorageString(
    PHOTOGRAPHER_NAME_KEY,
    ""
  );
  const [nameInput, setNameInput] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    document.title = event
      ? `Dokum - Portal Fotografer (${event.title})`
      : "Dokum - Kode Acara Tidak Ditemukan";
  }, [event, ready]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.isActive) ?? null,
    [categories]
  );

  const myUploads = useMemo(() => {
    if (!photographerName) return [];
    return media
      .filter((m) => m.uploaderName === photographerName)
      .slice()
      .reverse()
      .slice(0, 12);
  }, [media, photographerName]);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    setPhotographerName(trimmed);
  };

  if (!ready) {
    return <DokumLoading fullScreen label="Memuat portal fotografer..." />;
  }

  if (!event) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card">
          <EmptyState
            variant="not-found"
            imageSize="sm"
            title="Kode Acara Tidak Ditemukan"
            description={`Kode undangan "${inviteCode}" tidak cocok dengan acara mana pun di perangkat ini.`}
            action={
              <Link href="/dashboard" className="block w-full">
                <Button className="w-full rounded-full">Buka Dashboard DOKUM</Button>
              </Link>
            }
            className="p-6"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4">
          <div className="flex items-center gap-2.5">
            <DokumLogo />
            <span className="hidden rounded-lg bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground sm:inline-block">
              Portal Fotografer
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ThemeIconButton />
            <Badge variant="outline" className="rounded-xl px-3 py-1 text-xs">
              {event.inviteCode}
            </Badge>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6">
        <div className="space-y-3 rounded-2xl border border-border bg-card p-5">
          <div>
            <p className="text-xs font-medium text-muted-foreground">{event.eventDate}</p>
            <h1 className="mt-0.5 font-heading text-xl font-bold text-foreground">
              {event.title}
            </h1>
          </div>

          {activeCategory ? (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5">
              <div className="flex items-center gap-2.5">
                <Radio className="h-5 w-5 animate-pulse text-emerald-500" />
                <div>
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    Kategori Aktif Sekarang (Live ON)
                  </p>
                  <p className="font-heading font-bold text-foreground">
                    {activeCategory.name}
                  </p>
                </div>
              </div>
              {activeCategory.startTime && (
                <span className="tabular-nums text-xs text-muted-foreground">
                  Mulai {formatShortTime(activeCategory.startTime)}
                </span>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-muted/40 p-3.5 text-xs text-muted-foreground">
              {event.rundownMode === "LIVE_TOGGLE"
                ? "Menunggu panitia menyalakan kategori ON. Upload DSLR tetap dicocokkan dengan EXIF."
                : "Acara menggunakan mode Terjadwal. Upload langsung dicocokkan dengan jam EXIF rundown."}
            </div>
          )}
        </div>

        {!photographerName ? (
          <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
            <div>
              <h2 className="font-heading text-base font-bold text-foreground">
                Identitas Fotografer / Tim
              </h2>
              <p className="text-xs text-muted-foreground">
                Masukkan nama atau kode kamera untuk dicatat di riwayat upload.
              </p>
            </div>
            <form onSubmit={handleSaveName} className="flex flex-col gap-3 sm:flex-row">
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="photographer-name" className="sr-only">
                  Nama Fotografer
                </Label>
                <Input
                  id="photographer-name"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Contoh: Raka - Cam A (Sony A7III)"
                  className="h-10 rounded-xl"
                  required
                />
              </div>
              <Button type="submit" className="h-10 rounded-full px-5 font-semibold">
                Mulai Upload
              </Button>
            </form>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between rounded-2xl border border-border bg-card px-4 py-3 text-sm">
              <span className="flex items-center gap-2 text-foreground">
                <UserCheck className="h-4 w-4 text-[#0475B1] dark:text-[#2EBEF0]" />
                Masuk sebagai <strong>{photographerName}</strong>
              </span>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setPhotographerName("")}
                className="rounded-full"
              >
                Ganti Nama
              </Button>
            </div>

            <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

            {event.rundownMode === "LIVE_TOGGLE" && (
              <MobileCameraWatcher
                eventId={event.id}
                activeCategory={activeCategory}
                uploaderId={`guest-${photographerName.toLowerCase().replace(/\s+/g, "-")}`}
                uploaderName={photographerName}
                onCaptureComplete={(count, catName) =>
                  setFeedback(`${count} tangkapan HP masuk ke "${catName}".`)
                }
              />
            )}

            <ExifBulkUploader
              eventId={event.id}
              rundownMode={event.rundownMode}
              categories={categories}
              uploaderId={`guest-${photographerName.toLowerCase().replace(/\s+/g, "-")}`}
              uploaderName={photographerName}
              onUploadComplete={(count) =>
                setFeedback(`${count} file berhasil diunggah ke galeri acara!`)
              }
            />

            {myUploads.length > 0 && (
              <div className="space-y-3 rounded-2xl border border-border bg-card p-5">
                <h2 className="font-heading text-sm font-bold text-foreground">
                  Upload Terbaru Anda ({myUploads.length})
                </h2>
                <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
                  {myUploads.map((item) => {
                    const catName =
                      categories.find((c) => c.id === item.categoryId)?.name ??
                      "Uncategorized";
                    return (
                      <div key={item.id} className="space-y-1">
                        <div className="aspect-square overflow-hidden rounded-xl border border-border bg-muted">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.thumbnailUrl}
                            alt={item.fileName}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <p className="truncate text-[10px] font-medium text-muted-foreground">
                          {catName}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
