"use client";

import { useRouter } from "next/navigation";
import {
  Cloud,
  Crown,
  Database,
  HardDrive,
  LogOut,
  Palette,
  RotateCcw,
  ShieldCheck,
  User,
} from "lucide-react";
import { DokumLoading } from "@/components/common/DokumLoading";
import { ThemeSegmentedToggle } from "@/components/theme/ThemeSwitch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { localRepository } from "@/lib/data/local-repository";
import { useDokumQuery, useDokumReady } from "@/lib/data/use-dokum-sync";
import { isFirebaseConfigured } from "@/lib/firebase/config";

export default function ProfilePage() {
  const router = useRouter();
  const ready = useDokumReady();
  const firebaseReady = isFirebaseConfigured();

  const stats = useDokumQuery(
    () => {
      const user = localRepository.getCurrentUser();
      const events = localRepository.getEvents();
      let mediaCount = 0;
      let totalBytes = 0;
      for (const evt of events) {
        const files = localRepository.getMediaFiles(evt.id);
        mediaCount += files.length;
        totalBytes += files.reduce((acc, f) => acc + (f.fileSize || 0), 0);
      }
      return { user, eventsCount: events.length, mediaCount, totalBytes };
    },
    { user: null, eventsCount: 0, mediaCount: 0, totalBytes: 0 }
  );

  const handleLogout = () => {
    localRepository.logout();
    router.push("/login");
  };

  const handleResetDemo = () => {
    if (!window.confirm("Reset seluruh data lokal ke contoh demo awal?")) return;
    localRepository.resetDemoData();
  };

  const totalMb = (stats.totalBytes / (1024 * 1024)).toFixed(1);
  const initial = stats.user?.fullName?.trim().charAt(0).toUpperCase() ?? null;

  if (!ready) {
    return (
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
            Profil & Pengaturan
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Kelola akun panitia, tampilan mode terang/gelap, dan kesiapan cloud storage.
          </p>
        </div>
        <DokumLoading label="Memuat profil..." />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
          Profil & Pengaturan
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Kelola akun panitia, tampilan mode terang/gelap, dan kesiapan cloud storage.
        </p>
      </div>

      {/* Info Akun */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-xl font-bold text-[#0475B1] dark:text-[#2EBEF0]">
            {initial ?? <User className="h-6 w-6" />}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate font-heading text-lg font-bold text-foreground">
                {stats.user?.fullName ?? "Belum Masuk"}
              </h2>
              <Badge className="rounded-lg bg-gradient-to-r from-[#0475B1]/15 to-[#2EBEF0]/20 text-[11px] font-bold text-[#0475B1] hover:opacity-90 dark:text-[#2EBEF0]">
                <Crown className="mr-1 h-3 w-3" />
                BASIC
              </Badge>
            </div>
            <p className="truncate text-sm text-muted-foreground">
              {stats.user?.email ?? "Silakan masuk melalui halaman Login"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {stats.user ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="h-9 rounded-full px-4"
            >
              <LogOut className="mr-1.5 h-4 w-4" />
              Keluar
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() => router.push("/login")}
              className="h-9 rounded-full px-5"
            >
              Masuk
            </Button>
          )}
        </div>
      </div>

      {/* Preferensi Tampilan */}
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
            <Palette className="h-5 w-5" />
          </span>
          <div>
            <h3 className="font-heading text-base font-bold text-foreground">
              Tema Tampilan
            </h3>
            <p className="text-xs text-muted-foreground">
              Pilih Mode Terang atau Mode Gelap sesuai kondisi pencahayaan di lokasi acara.
            </p>
          </div>
        </div>
        <ThemeSegmentedToggle />
      </div>

      {/* Manajemen Penyimpanan Lokal & Kesiapan Cloud */}
      <div className="space-y-4 rounded-2xl border border-border bg-card p-5">
        <div className="space-y-1">
          <h3 className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
            <Cloud className="h-5 w-5 text-[#0475B1] dark:text-[#2EBEF0]" />
            Penyimpanan Data & Integrasi Cloud
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Saat ini aplikasi berjalan penuh di penyimpanan lokal browser. Begitu
            kredensial Firebase & Cloudflare R2 diisi di{" "}
            <code className="rounded bg-muted px-1 py-0.5 text-[11px] text-foreground">
              .env.local
            </code>
            , adapter siap dialihkan ke cloud.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-border bg-muted/40 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Mode Aktif
              </span>
              <HardDrive className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-1.5 font-heading text-sm font-bold text-foreground">
              Lokal (Browser)
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {stats.eventsCount} acara • {stats.mediaCount} file (~{totalMb} MB)
            </p>
          </div>

          <div className="rounded-xl border border-border bg-muted/40 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Database & Auth
              </span>
              <Database className="h-4 w-4 text-[#0475B1] dark:text-[#2EBEF0]" />
            </div>
            <p className="mt-1.5 font-heading text-sm font-bold text-foreground">
              Firebase
            </p>
            <Badge variant="outline" className="mt-1.5 text-[10px]">
              {firebaseReady ? "Env Terkonfigurasi" : "Menunggu Setup .env"}
            </Badge>
          </div>

          <div className="rounded-xl border border-border bg-muted/40 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                Object Storage
              </span>
              <ShieldCheck className="h-4 w-4 text-[#0475B1] dark:text-[#2EBEF0]" />
            </div>
            <p className="mt-1.5 font-heading text-sm font-bold text-foreground">
              Cloudflare R2
            </p>
            <Badge variant="outline" className="mt-1.5 text-[10px]">
              Presigned URL Ready
            </Badge>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-muted/30 p-3.5 text-xs text-muted-foreground">
          <span>
            Perlu membersihkan cache testing lokal atau kembali ke skenario demo awal?
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={handleResetDemo}
            className="h-8 rounded-full"
          >
            <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
            Reset Data Demo Lokal
          </Button>
        </div>
      </div>
    </div>
  );
}
