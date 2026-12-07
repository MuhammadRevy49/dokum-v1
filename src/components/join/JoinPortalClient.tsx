"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Camera, CheckCircle2, Radio, UserCheck } from "lucide-react";
import { ExifBulkUploader } from "@/components/media/ExifBulkUploader";
import { MobileCameraWatcher } from "@/components/media/MobileCameraWatcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] text-sm text-slate-500">
        Memuat portal fotografer...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8FAFC] px-4 text-center">
        <Card className="w-full max-w-md border-slate-200 bg-white">
          <CardHeader>
            <CardTitle>Kode Event Tidak Ditemukan</CardTitle>
            <CardDescription>
              Kode undangan <code className="font-mono font-bold">{inviteCode}</code>{" "}
              tidak cocok dengan event mana pun di perangkat ini.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard">
              <Button className="w-full">Buka Dashboard Dokum</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <div className="flex items-center gap-2 font-heading font-bold">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#4F46E5] text-white">
              <Camera className="h-4 w-4" />
            </span>
            <span>Dokum Portal</span>
          </div>
          <Badge variant="outline" className="font-mono text-xs">
            {event.inviteCode}
          </Badge>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl space-y-5 px-4 py-6">
        <Card className="border-slate-200 bg-white">
          <CardHeader className="pb-3">
            <CardDescription>{event.eventDate}</CardDescription>
            <CardTitle className="font-heading text-xl">{event.title}</CardTitle>
          </CardHeader>
          <CardContent>
            {activeCategory ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                <div className="flex items-center gap-2.5">
                  <Radio className="h-5 w-5 animate-pulse text-[#10B981]" />
                  <div>
                    <p className="text-xs font-medium text-emerald-700">
                      Kategori Aktif Sekarang (Live ON)
                    </p>
                    <p className="font-heading font-bold text-slate-900">
                      {activeCategory.name}
                    </p>
                  </div>
                </div>
                {activeCategory.startTime && (
                  <span className="font-mono text-xs text-slate-500">
                    Mulai {formatShortTime(activeCategory.startTime)}
                  </span>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-500">
                {event.rundownMode === "LIVE_TOGGLE"
                  ? "Menunggu panitia menyalakan kategori ON. Upload DSLR tetap dicocokkan dengan EXIF."
                  : "Event menggunakan mode Terjadwal. Upload langsung dicocokkan dengan jam EXIF rundown."}
              </div>
            )}
          </CardContent>
        </Card>

        {!photographerName ? (
          <Card className="border-slate-200 bg-white">
            <CardHeader>
              <CardTitle className="font-heading text-base">
                Identitas Fotografer / Tim
              </CardTitle>
              <CardDescription>
                Masukkan nama atau kode kamera untuk dicatat di riwayat upload.
              </CardDescription>
            </CardHeader>
            <CardContent>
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
                    required
                  />
                </div>
                <Button type="submit">Mulai Upload</Button>
              </form>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm">
              <span className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-[#4F46E5]" />
                Masuk sebagai <strong>{photographerName}</strong>
              </span>
              <Button
                variant="ghost"
                size="xs"
                onClick={() => setPhotographerName("")}
              >
                Ganti Nama
              </Button>
            </div>

            {feedback && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                {feedback}
              </div>
            )}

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
                setFeedback(`${count} file berhasil diunggah ke galeri event!`)
              }
            />

            {myUploads.length > 0 && (
              <Card className="border-slate-200 bg-white">
                <CardHeader className="pb-3">
                  <CardTitle className="font-heading text-sm">
                    Upload Terbaru Anda ({myUploads.length})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {myUploads.map((item) => {
                      const catName =
                        categories.find((c) => c.id === item.categoryId)?.name ??
                        "Uncategorized";
                      return (
                        <div key={item.id} className="space-y-1">
                          <div className="aspect-square overflow-hidden rounded-md border bg-slate-100">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.thumbnailUrl}
                              alt={item.fileName}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <p className="truncate text-[10px] font-medium text-slate-700">
                            {catName}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            )}
          </>
        )}
      </main>
    </div>
  );
}
