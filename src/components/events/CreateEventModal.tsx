"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, Clock, ImagePlus, Plus, Radio, Trash2 } from "lucide-react";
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
      <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl p-6 sm:max-w-4xl lg:max-w-5xl lg:overflow-visible">
        <DialogHeader className="flex flex-row items-start gap-3.5 space-y-0 border-b border-border/80 pb-4 pr-8">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
            <CalendarPlus className="h-5 w-5" />
          </span>
          <div className="space-y-1">
            <DialogTitle className="font-heading text-lg font-bold tracking-tight">
              Tambah Acara Baru
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              Lengkapi detail acara dan pilih mode rundown agar pengelompokan foto otomatis
              berjalan presisi.
            </DialogDescription>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Column: Cover & Basic Info */}
            <div className="space-y-4 lg:col-span-5">
              {/* Thumbnail 16:9 Drag & Drop */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-foreground">
                  Cover Acara (Rasio 16:9 — Opsional)
                </Label>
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
                    "relative flex aspect-video w-full cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed transition-colors",
                    isDraggingThumb
                      ? "border-[#0475B1] bg-[#0475B1]/5 dark:border-[#2EBEF0]"
                      : "border-border bg-muted/35 hover:border-[#0475B1]/60 dark:hover:border-[#2EBEF0]/60"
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
                      <span className="absolute bottom-2 right-2 rounded-full bg-black/70 px-3 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                        Klik untuk ganti gambar
                      </span>
                    </>
                  ) : (
                    <div className="flex flex-col items-center gap-1.5 px-4 text-center">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#0475B1]/12 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
                        <ImagePlus className="h-5 w-5" />
                      </span>
                      <p className="text-xs font-semibold text-foreground">
                        Tarik gambar cover 16:9 ke sini
                      </p>
                      <p className="text-[11px] text-muted-foreground">
                        atau klik untuk memilih (kompresi otomatis)
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Info Dasar */}
              <div className="grid gap-3 sm:grid-cols-5">
                <div className="space-y-1.5 sm:col-span-3">
                  <Label htmlFor="create-title" className="text-xs font-semibold">
                    Nama Acara
                  </Label>
                  <Input
                    id="create-title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Open House 2026"
                    className="h-10 rounded-xl"
                    required
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="create-date" className="text-xs font-semibold">
                    Tanggal Acara
                  </Label>
                  <Input
                    id="create-date"
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="h-10 rounded-xl"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="create-desc" className="text-xs font-semibold">
                  Deskripsi Singkat (Opsional)
                </Label>
                <Input
                  id="create-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Catatan lokasi atau tim dokumentasi..."
                  className="h-10 rounded-xl"
                />
              </div>
            </div>

            {/* Right Column: Rundown Mode & Categories */}
            <div className="flex flex-col gap-4 lg:col-span-7">
              {/* Pilihan Eksklusif Tipe Rundown */}
              <div className="space-y-2">
                <Label className="text-xs font-semibold text-foreground">
                  Tipe Pengaturan Rundown (Pilih Salah Satu)
                </Label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setRundownMode("LIVE_TOGGLE")}
                    className={cn(
                      "flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-all",
                      rundownMode === "LIVE_TOGGLE"
                        ? "border-[#0475B1] bg-gradient-to-br from-[#0475B1]/8 to-[#2EBEF0]/14 ring-1 ring-[#0475B1] dark:border-[#2EBEF0] dark:from-[#0475B1]/20 dark:to-[#2EBEF0]/12 dark:ring-[#2EBEF0]"
                        : "border-border bg-card hover:border-[#0475B1]/40 dark:hover:border-[#2EBEF0]/40"
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                        <Radio className="h-4 w-4 text-[#0475B1] dark:text-[#2EBEF0]" />
                        Opsi A: Live Toggle
                      </span>
                      {rundownMode === "LIVE_TOGGLE" && (
                        <Badge className="rounded-full bg-dokum-gradient px-2.5 text-[10px] font-semibold text-white">
                          Dipilih
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Isi nama kategori tanpa jam di awal. Cocok untuk acara dinamis &
                      sinkronisasi langsung kamera HP.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRundownMode("SCHEDULED_TIME")}
                    className={cn(
                      "flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border p-3.5 text-left transition-all",
                      rundownMode === "SCHEDULED_TIME"
                        ? "border-[#0475B1] bg-gradient-to-br from-[#0475B1]/8 to-[#2EBEF0]/14 ring-1 ring-[#0475B1] dark:border-[#2EBEF0] dark:from-[#0475B1]/20 dark:to-[#2EBEF0]/12 dark:ring-[#2EBEF0]"
                        : "border-border bg-card hover:border-[#0475B1]/40 dark:hover:border-[#2EBEF0]/40"
                    )}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
                        <Clock className="h-4 w-4 text-[#0475B1] dark:text-[#2EBEF0]" />
                        Opsi B: Waktu Awal
                      </span>
                      {rundownMode === "SCHEDULED_TIME" && (
                        <Badge className="rounded-full bg-dokum-gradient px-2.5 text-[10px] font-semibold text-white">
                          Dipilih
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Atur jam mulai & selesai dari awal. Foto EXIF otomatis dicocokkan ke
                      jadwal (+ Retroactive Edit).
                    </p>
                  </button>
                </div>
              </div>

              {/* Daftar Kategori */}
              <div className="flex flex-1 flex-col space-y-2.5 rounded-xl border border-border bg-muted/25 p-3.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-foreground">
                    Daftar Kategori / Sesi ({categories.length})
                  </Label>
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

                <div className="max-h-[215px] space-y-2 overflow-y-auto pr-1">
                  {categories.map((cat, idx) => (
                    <div
                      key={cat.id}
                      className="flex flex-wrap items-center gap-2 rounded-xl border border-border/80 bg-card p-2"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-muted text-[11px] font-semibold tabular-nums text-muted-foreground">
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
                        className="h-9 flex-1 min-w-[140px] rounded-lg bg-background"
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
                            className="h-9 w-[104px] rounded-lg bg-background tabular-nums text-xs"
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
                            className="h-9 w-[104px] rounded-lg bg-background tabular-nums text-xs"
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
            </div>
          </div>

          <DialogFooter className="-mx-6 -mb-6 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-10 rounded-full px-5 text-sm font-semibold"
            >
              Batal
            </Button>
            <Button type="submit" className="h-10 rounded-full px-6 text-sm font-semibold">
              Simpan Acara
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
