"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Edit3,
  Plus,
  Radio,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { DokumLoading } from "@/components/common/DokumLoading";
import { EmptyState } from "@/components/common/EmptyState";
import { FeedbackBanner } from "@/components/common/FeedbackBanner";
import { CategoryToggleCard } from "@/components/events/CategoryToggleCard";
import { MobileCameraWatcher } from "@/components/media/MobileCameraWatcher";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
import { useDokumQuery, useDokumReady } from "@/lib/data/use-dokum-sync";
import {
  formatShortTime,
  fromDateTimeLocalValue,
  toDateTimeLocalValue,
} from "@/lib/exif-parser";
import { previewCategoryTimeShiftImpact } from "@/lib/session-matcher";
import type { DokumEvent, EventCategory, MediaFile, UserProfile } from "@/lib/types";
import { cn } from "@/lib/utils";

interface EventRundownClientProps {
  eventId: string;
}

const EMPTY_RUNDOWN: {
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

export function EventRundownClient({ eventId }: EventRundownClientProps) {
  const ready = useDokumReady();
  const { event, user, categories, media } = useDokumQuery(
    () => ({
      event: localRepository.getEventById(eventId),
      user: localRepository.getCurrentUser(),
      categories: localRepository.getCategories(eventId),
      media: localRepository.getMediaFiles(eventId),
    }),
    EMPTY_RUNDOWN,
    eventId
  );

  const [feedback, setFeedback] = useState<string | null>(null);
  const [quickCatName, setQuickCatName] = useState("");

  // Modal state for SCHEDULED_TIME add/edit
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<EventCategory | null>(null);
  const [formName, setFormName] = useState("");
  const [formStartLocal, setFormStartLocal] = useState("");
  const [formEndLocal, setFormEndLocal] = useState("");
  const [recalcOnSave, setRecalcOnSave] = useState(true);

  useEffect(() => {
    if (!ready) return;
    document.title = event
      ? `Dokum - Kontrol Rundown (${event.title})`
      : "Dokum - Acara Tidak Ditemukan";
  }, [event, ready]);

  const countByCategory = useMemo(() => {
    const map = new Map<string, number>();
    for (const m of media) {
      const key = m.categoryId ?? "uncategorized";
      map.set(key, (map.get(key) ?? 0) + 1);
    }
    return map;
  }, [media]);

  const activeCategory = useMemo(
    () => categories.find((c) => c.isActive) ?? null,
    [categories]
  );

  const editImpact = useMemo(() => {
    if (!editingCat || !formStartLocal || !formEndLocal) return null;
    return previewCategoryTimeShiftImpact(media, categories, {
      ...editingCat,
      name: formName,
      startTime: fromDateTimeLocalValue(formStartLocal),
      endTime: fromDateTimeLocalValue(formEndLocal),
    });
  }, [categories, editingCat, formEndLocal, formName, formStartLocal, media]);

  if (!ready) {
    return <DokumLoading label="Memuat rundown acara..." />;
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card">
        <EmptyState
          variant="not-found"
          imageSize="sm"
          title="Acara Tidak Ditemukan"
          description="Acara yang Anda cari tidak tersedia di penyimpanan lokal."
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

  const handleToggleLive = async (category: EventCategory, turnOn: boolean) => {
    await fetch("/api/events/toggle", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventId: event.id,
        categoryId: category.id,
        turnOn,
      }),
    }).catch(() => null);

    localRepository.toggleCategoryLive(event.id, category.id, turnOn);
    setFeedback(
      turnOn
        ? `LIVE ON: "${category.name}" aktif. Kamera HP langsung diarahkan ke kategori ini.`
        : `LIVE OFF: "${category.name}" selesai pada ${formatShortTime(
            new Date().toISOString()
          )}.`
    );
  };

  const handleAddLiveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickCatName.trim()) return;
    localRepository.upsertCategory({
      eventId: event.id,
      name: quickCatName,
      startTime: null,
      endTime: null,
    });
    setQuickCatName("");
    setFeedback("Kategori baru ditambahkan ke daftar Live Toggle.");
  };

  const openCreateScheduled = () => {
    const last = categories[categories.length - 1];
    const baseStart =
      last?.endTime ??
      new Date(`${event.eventDate}T09:00:00`).toISOString();
    const baseEnd = new Date(
      new Date(baseStart).getTime() + 60 * 60 * 1000
    ).toISOString();

    setEditingCat(null);
    setFormName("");
    setFormStartLocal(toDateTimeLocalValue(baseStart));
    setFormEndLocal(toDateTimeLocalValue(baseEnd));
    setRecalcOnSave(true);
    setEditorOpen(true);
  };

  const openEditScheduled = (cat: EventCategory) => {
    const fallbackStart = new Date(`${event.eventDate}T09:00:00`).toISOString();
    const fallbackEnd = new Date(`${event.eventDate}T10:00:00`).toISOString();
    setEditingCat(cat);
    setFormName(cat.name);
    setFormStartLocal(toDateTimeLocalValue(cat.startTime ?? fallbackStart));
    setFormEndLocal(toDateTimeLocalValue(cat.endTime ?? fallbackEnd));
    setRecalcOnSave(true);
    setEditorOpen(true);
  };

  const handleSaveScheduled = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) return;
    const startIso = fromDateTimeLocalValue(formStartLocal);
    const endIso = fromDateTimeLocalValue(formEndLocal);
    if (new Date(endIso).getTime() < new Date(startIso).getTime()) {
      setFeedback("Jam selesai tidak boleh lebih awal dari jam mulai.");
      return;
    }

    const saved = localRepository.upsertCategory({
      id: editingCat?.id,
      eventId: event.id,
      name: formName,
      startTime: startIso,
      endTime: endIso,
    });

    if (recalcOnSave) {
      const updatedCategories = localRepository.getCategories(event.id);
      await fetch("/api/sessions/recalculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: event.id,
          targetCategoryId: saved.id,
          mode: "target-range",
          categories: updatedCategories,
          mediaFiles: media,
        }),
      }).catch(() => null);

      const res = localRepository.recalculateEventMedia(event.id, {
        targetCategoryId: saved.id,
        mode: "target-range",
      });
      setFeedback(
        `Jadwal "${saved.name}" disimpan. Retroactive Time Edit memindahkan ${res.movedCount} file.`
      );
    } else {
      setFeedback(`Kategori "${saved.name}" berhasil disimpan.`);
    }

    setEditorOpen(false);
  };

  const handleRecalculateAll = () => {
    const res = localRepository.recalculateEventMedia(event.id, {
      mode: "all-categories",
    });
    setFeedback(
      `Sinkronisasi ulang selesai: ${res.movedCount} file dipindahkan, ${res.uncategorizedCount} file Uncategorized.`
    );
  };

  const handleDeleteCategory = (cat: EventCategory) => {
    if (
      !window.confirm(
        `Hapus kategori "${cat.name}"? Media di dalamnya akan menjadi Uncategorized.`
      )
    ) {
      return;
    }
    localRepository.deleteCategory(cat.id);
    setFeedback(`Kategori "${cat.name}" dihapus.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <Link
            href={`/events/${event.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Galeri {event.title}
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-xl font-bold tracking-tight text-foreground">
              {event.rundownMode === "LIVE_TOGGLE"
                ? "Kontrol Live On/Off"
                : "Jadwal Waktu & Retroactive Edit"}
            </h1>
            <Badge
              className={cn(
                "border-0 text-xs font-semibold",
                event.rundownMode === "LIVE_TOGGLE"
                  ? "bg-emerald-500 text-white"
                  : "bg-dokum-gradient text-white"
              )}
            >
              {event.rundownMode === "LIVE_TOGGLE" ? (
                <>
                  <Radio className="mr-1 h-3 w-3" />
                  Opsi A: Live Toggle
                </>
              ) : (
                <>
                  <Clock className="mr-1 h-3 w-3" />
                  Opsi B: Terjadwal
                </>
              )}
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleRecalculateAll}
            className="h-9 rounded-full"
          >
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Cocokkan Ulang EXIF
          </Button>
          {event.rundownMode === "SCHEDULED_TIME" && (
            <Button
              size="sm"
              onClick={openCreateScheduled}
              className="h-9 rounded-full px-4 font-semibold"
            >
              <Plus className="mr-1.5 h-4 w-4" />
              Tambah Kategori
            </Button>
          )}
        </div>
      </div>

      <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

      {event.rundownMode === "LIVE_TOGGLE" ? (
        <>
          <MobileCameraWatcher
            eventId={event.id}
            activeCategory={activeCategory}
            uploaderId={user?.id ?? "usr-demo-1"}
            uploaderName={user?.fullName ?? "Andi Pratama"}
            onCaptureComplete={(count, name) =>
              setFeedback(`${count} tangkapan kamera HP masuk ke "${name}".`)
            }
          />

          <form
            onSubmit={handleAddLiveCategory}
            className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-3 sm:flex-row"
          >
            <Input
              value={quickCatName}
              onChange={(e) => setQuickCatName(e.target.value)}
              placeholder="Tambah kategori baru (tanpa jam)..."
              className="h-9 flex-1 rounded-xl"
            />
            <Button type="submit" size="sm" className="h-9 rounded-full px-4 font-semibold">
              <Plus className="mr-1.5 h-4 w-4" />
              Tambah Kategori
            </Button>
          </form>

          {categories.length === 0 ? (
            <EmptyState
              title="Belum ada kategori rundown"
              description="Tambahkan kategori di atas untuk mulai menggunakan kontrol Live On/Off."
            />
          ) : (
            <div className="space-y-3">
              {categories.map((cat, idx) => (
                <CategoryToggleCard
                  key={cat.id}
                  category={cat}
                  index={idx}
                  mediaCount={countByCategory.get(cat.id) ?? 0}
                  onToggle={handleToggleLive}
                  onDelete={handleDeleteCategory}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        <>
          <div className="rounded-2xl border border-primary/25 bg-primary/8 p-4 dark:bg-primary/15">
            <h2 className="font-heading text-sm font-bold text-foreground">
              Mode Pre-Scheduled Rundown
            </h2>
            <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
              Pada mode ini tidak ada tombol On/Off hari H. Foto EXIF dicocokkan 100%
              dengan jam di bawah. Jika acara molor, klik <strong>Edit Jam</strong>{" "}
              untuk memindahkan foto secara instan.
            </p>
          </div>

          {categories.length === 0 ? (
            <EmptyState
              title="Belum ada kategori terjadwal"
              description="Tambahkan kategori beserta jam mulai & selesai agar foto EXIF otomatis tersortir."
              action={
                <Button
                  size="sm"
                  onClick={openCreateScheduled}
                  className="h-9 rounded-full px-4 font-semibold"
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  Tambah Kategori
                </Button>
              }
            />
          ) : (
            <div className="space-y-3">
              {categories.map((cat, idx) => (
                <div
                  key={cat.id}
                  className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="tabular-nums text-xs text-muted-foreground">
                        #{idx + 1}
                      </span>
                      <h3 className="font-heading text-base font-bold text-foreground">
                        {cat.name}
                      </h3>
                      <Badge variant="secondary">
                        {countByCategory.get(cat.id) ?? 0} file
                      </Badge>
                    </div>
                    <p className="tabular-nums text-xs text-muted-foreground">
                      {cat.startTime ? formatShortTime(cat.startTime) : "--:--"} —{" "}
                      {cat.endTime ? formatShortTime(cat.endTime) : "--:--"} WIB
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditScheduled(cat)}
                      className="h-9 rounded-full px-4"
                    >
                      <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                      Edit Jam (Retroactive)
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => handleDeleteCategory(cat)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Modal Edit Jadwal & Retroactive Time Shift */}
      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent className="rounded-2xl p-6">
          <DialogHeader>
            <DialogTitle className="font-heading font-bold">
              {editingCat ? "Edit Jadwal & Retroactive Time Shift" : "Tambah Kategori"}
            </DialogTitle>
            <DialogDescription>
              Perubahan batas waktu otomatis memindahkan file EXIF ke kategori yang tepat
              tanpa mengunggah ulang.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveScheduled} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Nama Kategori</Label>
              <Input
                id="cat-name"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="h-9 rounded-xl"
                required
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="cat-start">Jam Mulai</Label>
                <Input
                  id="cat-start"
                  type="datetime-local"
                  value={formStartLocal}
                  onChange={(e) => setFormStartLocal(e.target.value)}
                  className="h-9 rounded-xl"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cat-end">Jam Selesai</Label>
                <Input
                  id="cat-end"
                  type="datetime-local"
                  value={formEndLocal}
                  onChange={(e) => setFormEndLocal(e.target.value)}
                  className="h-9 rounded-xl"
                  required
                />
              </div>
            </div>

            {editingCat && editImpact && (
              <div className="flex items-start gap-2.5 rounded-xl border border-border bg-muted/40 p-3 text-xs">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold text-foreground">
                    Simulasi Time-Boundary Shifting:
                  </p>
                  <p className="text-muted-foreground">
                    <strong>+{editImpact.incoming}</strong> file akan masuk,{" "}
                    <strong>{editImpact.outgoing}</strong> file akan keluar ke kategori
                    lain / Uncategorized.
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center space-x-2">
              <Checkbox
                id="recalc-cat"
                checked={recalcOnSave}
                onCheckedChange={(v) => setRecalcOnSave(Boolean(v))}
              />
              <Label htmlFor="recalc-cat" className="text-sm font-normal">
                Otomatis hitung ulang & pindahkan file berdasarkan jam baru
              </Label>
            </div>

            <DialogFooter className="-mx-6 -mb-6 px-6 py-4">
              <Button type="submit" className="rounded-full px-5 font-semibold">
                Simpan Perubahan
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
