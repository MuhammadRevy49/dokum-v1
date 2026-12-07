"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Edit3,
  Plus,
  Radio,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { CategoryToggleCard } from "@/components/events/CategoryToggleCard";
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
    return (
      <div className="py-16 text-center text-sm text-slate-500">
        Memuat rundown event...
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-md py-16 text-center space-y-4">
        <p className="text-sm text-slate-500">Event tidak ditemukan.</p>
        <Link href="/events">
          <Button>Kembali ke Daftar Event</Button>
        </Link>
      </div>
    );
  }

  // Handlers for LIVE_TOGGLE mode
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

  // Handlers for SCHEDULED_TIME mode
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
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <Link
            href={`/events/${event.id}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Galeri {event.title}
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-heading text-xl font-extrabold text-slate-900">
              {event.rundownMode === "LIVE_TOGGLE"
                ? "Kontrol Live On/Off"
                : "Jadwal Waktu & Retroactive Edit"}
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
          <Button variant="outline" size="sm" onClick={handleRecalculateAll}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Cocokkan Ulang EXIF
          </Button>
          {event.rundownMode === "SCHEDULED_TIME" && (
            <Button size="sm" onClick={openCreateScheduled}>
              <Plus className="mr-1.5 h-4 w-4" />
              Tambah Kategori
            </Button>
          )}
        </div>
      </div>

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
            className="flex flex-col gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:flex-row"
          >
            <Input
              value={quickCatName}
              onChange={(e) => setQuickCatName(e.target.value)}
              placeholder="Tambah kategori baru (tanpa jam)..."
              className="flex-1"
            />
            <Button type="submit" size="sm">
              <Plus className="mr-1.5 h-4 w-4" />
              Tambah Kategori
            </Button>
          </form>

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
        </>
      ) : (
        <>
          <Card className="border-indigo-200/70 bg-indigo-50/40">
            <CardHeader className="pb-3">
              <CardTitle className="font-heading text-base">
                Mode Pre-Scheduled Rundown
              </CardTitle>
              <CardDescription>
                Pada mode ini tidak ada tombol On/Off hari H. Foto EXIF dicocokkan 100%
                dengan jam di bawah. Jika acara molor, klik <strong>Edit Jam</strong>{" "}
                untuk memindahkan foto secara instan.
              </CardDescription>
            </CardHeader>
          </Card>

          <div className="space-y-3">
            {categories.map((cat, idx) => (
              <Card key={cat.id} className="border-slate-200 bg-white">
                <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-slate-400">#{idx + 1}</span>
                      <h3 className="font-heading text-base font-bold text-slate-900">
                        {cat.name}
                      </h3>
                      <Badge variant="secondary">
                        {countByCategory.get(cat.id) ?? 0} file
                      </Badge>
                    </div>
                    <p className="font-mono text-xs text-slate-500">
                      {cat.startTime ? formatShortTime(cat.startTime) : "--:--"} —{" "}
                      {cat.endTime ? formatShortTime(cat.endTime) : "--:--"} WIB
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => openEditScheduled(cat)}
                    >
                      <Edit3 className="mr-1.5 h-3.5 w-3.5" />
                      Edit Jam (Retroactive)
                    </Button>
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={() => handleDeleteCategory(cat)}
                      className="text-slate-400 hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Modal Edit Jadwal & Retroactive Time Shift */}
      <Dialog open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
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
                  required
                />
              </div>
            </div>

            {editingCat && editImpact && (
              <div className="flex items-start gap-2 rounded-lg border bg-slate-50 p-3 text-xs">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#4F46E5]" />
                <div>
                  <p className="font-semibold text-slate-800">
                    Simulasi Time-Boundary Shifting:
                  </p>
                  <p className="text-slate-500">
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

            <DialogFooter>
              <Button type="submit">Simpan Perubahan</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
