"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, ImagePlus, Plus, Radio, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { localRepository } from "@/lib/data/local-repository";
import { compressEventThumbnail16x9 } from "@/lib/storage/local-blob-store";
import type { RundownMode } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CategoryDraft {
  id: string;
  name: string;
  startHHMM: string;
  endHHMM: string;
}

interface CreateEventModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function getTodayDateString(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function buildIsoForDateAndTime(dateStr: string, hhmm: string): string | null {
  if (!dateStr || !hhmm) return null;
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = hhmm.split(":").map(Number);
  if (!y || !m || !d || Number.isNaN(hh) || Number.isNaN(mm)) return null;
  return new Date(y, m - 1, d, hh, mm, 0, 0).toISOString();
}

const DEFAULT_CATEGORIES: CategoryDraft[] = [
  { id: "d1", name: "Registrasi", startHHMM: "08:00", endHHMM: "09:00" },
  { id: "d2", name: "Pembukaan", startHHMM: "09:00", endHHMM: "10:00" },
  { id: "d3", name: "Main Event", startHHMM: "10:00", endHHMM: "12:00" },
  { id: "d4", name: "Penutupan", startHHMM: "12:00", endHHMM: "13:00" },
];

export function CreateEventModal({ open, onOpenChange }: CreateEventModalProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [rundownMode, setRundownMode] = useState<RundownMode>("LIVE_TOGGLE");
  const [thumbnailUrl, setThumbnailUrl] = useState<string>("");
  const [isDraggingThumb, setIsDraggingThumb] = useState(false);
  const [categories, setCategories] = useState<CategoryDraft[]>(DEFAULT_CATEGORIES);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen && !eventDate) {
      setEventDate(getTodayDateString());
    }
    onOpenChange(nextOpen);
  };

  const handleThumbFile = async (file: File | undefined) => {
    if (!file) return;
    const compressed = await compressEventThumbnail16x9(file);
    setThumbnailUrl(compressed);
  };

  const handleAddCategory = () => {
    setCategories((prev) => [
      ...prev,
      {
        id: `cat-${Date.now()}`,
        name: "",
        startHHMM: "13:00",
        endHHMM: "14:00",
      },
    ]);
  };

  const handleRemoveCategory = (id: string) => {
    setCategories((prev) => (prev.length <= 1 ? prev : prev.filter((c) => c.id !== id)));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const effectiveDate = eventDate || getTodayDateString();

    const created = localRepository.createEvent({
      title,
      description,
      thumbnailUrl: thumbnailUrl || undefined,
      eventDate: effectiveDate,
      rundownMode,
      categories: categories
        .filter((c) => c.name.trim())
        .map((c) => ({
          name: c.name.trim(),
          startTime:
            rundownMode === "SCHEDULED_TIME"
              ? buildIsoForDateAndTime(effectiveDate, c.startHHMM)
              : null,
          endTime:
            rundownMode === "SCHEDULED_TIME"
              ? buildIsoForDateAndTime(effectiveDate, c.endHHMM)
              : null,
        })),
    });

    setTitle("");
    setDescription("");
    setThumbnailUrl("");
    setCategories(DEFAULT_CATEGORIES);
    onOpenChange(false);
    router.push(`/events/${created.id}`);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto rounded-2xl p-6">
        <DialogHeader>
          <DialogTitle className="font-heading text-lg font-bold">
            Tambah Acara Baru
          </DialogTitle>
          <DialogDescription>
            Pilih tipe rundown secara eksklusif (Live Toggle atau Terjadwal) agar logika
            pengelompokan foto tetap presisi.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Thumbnail 16:9 Drag & Drop */}
          <div className="space-y-2">
            <Label>Thumbnail Acara (Rasio 16:9 — Opsional)</Label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingThumb(true);
              }}
              onDragLeave={() => setIsDraggingThumb(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingThumb(false);
                void handleThumbFile(e.dataTransfer.files[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "relative flex aspect-video max-h-44 w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors",
                isDraggingThumb
                  ? "border-primary bg-primary/5"
                  : "border-border bg-muted/40 hover:border-primary/50"
              )}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  void handleThumbFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
              {thumbnailUrl ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbnailUrl}
                    alt="Preview thumbnail"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute bottom-2 right-2 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                    Klik untuk ganti gambar
                  </span>
                </>
              ) : (
                <div className="flex flex-col items-center gap-1.5 text-center px-4">
                  <ImagePlus className="h-6 w-6 text-muted-foreground" />
                  <p className="text-xs font-medium text-foreground">
                    Tarik gambar cover 16:9 ke sini atau klik untuk pilih
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Dikompresi otomatis di browser
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Info Dasar */}
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5 sm:col-span-2">
              <Label htmlFor="create-title">Nama Acara</Label>
              <Input
                id="create-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Open House SMK Negeri 1 2026"
                className="h-9 rounded-xl"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="create-date">Tanggal Acara</Label>
              <Input
                id="create-date"
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="h-9 rounded-xl"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="create-desc">Deskripsi Singkat (Opsional)</Label>
            <Input
              id="create-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Catatan singkat lokasi atau tim dokumentasi..."
              className="h-9 rounded-xl"
            />
          </div>

          {/* Pilihan Eksklusif Tipe Rundown */}
          <div className="space-y-2">
            <Label>Tipe Pengaturan Rundown (Pilih Salah Satu)</Label>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setRundownMode("LIVE_TOGGLE")}
                className={cn(
                  "flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-all",
                  rundownMode === "LIVE_TOGGLE"
                    ? "border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500"
                    : "border-border hover:border-foreground/30"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    <Radio className="h-4 w-4 text-emerald-500" />
                    Opsi A: Live Toggle (On/Off)
                  </span>
                  {rundownMode === "LIVE_TOGGLE" && (
                    <Badge className="bg-emerald-600 text-white">Dipilih</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Cukup isi nama kategori tanpa jam di awal. Cocok untuk acara dinamis &
                  sinkronisasi langsung kamera HP.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setRundownMode("SCHEDULED_TIME")}
                className={cn(
                  "flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-all",
                  rundownMode === "SCHEDULED_TIME"
                    ? "border-primary bg-primary/10 ring-1 ring-primary"
                    : "border-border hover:border-foreground/30"
                )}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                    <Clock className="h-4 w-4 text-[#0475B1] dark:text-[#2EBEF0]" />
                    Opsi B: Input Waktu Awal
                  </span>
                  {rundownMode === "SCHEDULED_TIME" && (
                    <Badge className="bg-dokum-gradient text-white">Dipilih</Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Isi jam mulai & selesai dari awal. Sistem mencocokkan EXIF foto DSLR ke
                  jadwal (+ Retroactive Edit).
                </p>
              </button>
            </div>
          </div>

          {/* Daftar Kategori */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <Label>Daftar Kategori / Sesi ({categories.length})</Label>
              <Button
                type="button"
                variant="outline"
                size="xs"
                onClick={handleAddCategory}
                className="rounded-full"
              >
                <Plus className="mr-1 h-3.5 w-3.5" />
                Tambah Kategori
              </Button>
            </div>

            <div className="space-y-2">
              {categories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-muted/40 p-2"
                >
                  <span className="w-5 text-center tabular-nums text-xs text-muted-foreground">
                    {idx + 1}
                  </span>
                  <Input
                    value={cat.name}
                    onChange={(e) =>
                      setCategories((prev) =>
                        prev.map((item) =>
                          item.id === cat.id ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Nama kategori..."
                    className="flex-1 min-w-[150px] bg-background"
                    required
                  />
                  {rundownMode === "SCHEDULED_TIME" && (
                    <div className="flex items-center gap-1.5">
                      <Input
                        type="time"
                        value={cat.startHHMM}
                        onChange={(e) =>
                          setCategories((prev) =>
                            prev.map((item) =>
                              item.id === cat.id
                                ? { ...item, startHHMM: e.target.value }
                                : item
                            )
                          )
                        }
                        className="w-[105px] bg-background tabular-nums text-xs"
                        required
                      />
                      <span className="text-xs text-muted-foreground">s/d</span>
                      <Input
                        type="time"
                        value={cat.endHHMM}
                        onChange={(e) =>
                          setCategories((prev) =>
                            prev.map((item) =>
                              item.id === cat.id
                                ? { ...item, endHHMM: e.target.value }
                                : item
                            )
                          )
                        }
                        className="w-[105px] bg-background tabular-nums text-xs"
                        required
                      />
                    </div>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => handleRemoveCategory(cat.id)}
                    disabled={categories.length <= 1}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <DialogFooter className="-mx-6 -mb-6 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-full"
            >
              Batal
            </Button>
            <Button type="submit" className="rounded-full px-5 font-semibold">
              Simpan Acara
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
