"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Cloud,
  Crown,
  Database,
  Film,
  HardDrive,
  Image as ImageIcon,
  LogIn,
  LogOut,
  Mail,
  Palette,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";
import { DokumLoading } from "@/components/common/DokumLoading";
import { FeedbackBanner } from "@/components/common/FeedbackBanner";
import { UpgradePlanDialog } from "@/components/common/UpgradePlanDialog";
import { ThemeSegmentedToggle } from "@/components/theme/ThemeSwitch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { localRepository } from "@/lib/data/local-repository";
import { useDokumQuery, useDokumReady } from "@/lib/data/use-dokum-sync";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import { cn } from "@/lib/utils";

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

const LOCAL_QUOTA_MB = 50;

export default function ProfilePage() {
  const router = useRouter();
  const ready = useDokumReady();
  const firebaseReady = isFirebaseConfigured();
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const stats = useDokumQuery(
    () => {
      const user = localRepository.getCurrentUser();
      const events = localRepository.getEvents();
      let photoCount = 0;
      let videoCount = 0;
      let totalBytes = 0;

      for (const evt of events) {
        const files = localRepository.getMediaFiles(evt.id);
        for (const f of files) {
          if (f.fileType === "VIDEO") videoCount += 1;
          else photoCount += 1;
          totalBytes += f.fileSize || 0;
        }
      }

      return {
        user,
        eventsCount: events.length,
        photoCount,
        videoCount,
        mediaCount: photoCount + videoCount,
        totalBytes,
      };
    },
    {
      user: null,
      eventsCount: 0,
      photoCount: 0,
      videoCount: 0,
      mediaCount: 0,
      totalBytes: 0,
    }
  );

  const handleLogout = () => {
    localRepository.logout();
    router.push("/login");
  };

  const handleResetDemo = () => {
    if (!window.confirm("Reset seluruh data lokal ke contoh demo awal?")) return;
    localRepository.resetDemoData();
    setFeedback("Data demo lokal berhasil dikembalikan ke kondisi awal.");
  };

  const totalMbNum = stats.totalBytes / (1024 * 1024);
  const totalMb = totalMbNum.toFixed(1);
  const storagePct = Math.min(
    100,
    Math.max(stats.mediaCount > 0 ? 4 : 0, Math.round((totalMbNum / LOCAL_QUOTA_MB) * 100))
  );
  const initial = stats.user?.fullName?.trim().charAt(0).toUpperCase() ?? null;

  if (!ready) {
    return <DokumLoading label="Memuat profil..." />;
  }

  return (
    <div className="space-y-6">
      <FeedbackBanner message={feedback} onDismiss={() => setFeedback(null)} />

      {/* Premium Account Hero Card */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xs">
        {/* Top Brand Gradient Banner with Documentation / Lens Abstract Elements */}
        <div className="relative h-24 w-full overflow-hidden bg-dokum-gradient sm:h-28">
          {/* Ambient bokeh & light beam */}
          <div className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-white/15 blur-xl" />
          <div className="pointer-events-none absolute left-1/4 -bottom-14 h-36 w-36 rounded-full bg-white/10 blur-lg" />
          <div className="pointer-events-none absolute inset-y-0 left-1/2 w-64 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          {/* Abstract camera lens rings, photo frames & viewfinder geometry */}
          <svg
            viewBox="0 0 1200 160"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {/* Concentric aperture / lens rings */}
            <circle cx="980" cy="80" r="88" fill="none" stroke="white" strokeOpacity="0.12" strokeWidth="1.5" />
            <circle cx="980" cy="80" r="56" fill="none" stroke="white" strokeOpacity="0.18" strokeWidth="1.5" strokeDasharray="6 6" />
            <circle cx="980" cy="80" r="24" fill="white" fillOpacity="0.08" stroke="white" strokeOpacity="0.22" strokeWidth="1.5" />
            <circle cx="1018" cy="46" r="6" fill="white" fillOpacity="0.22" />

            {/* Overlapping photo card silhouettes */}
            <rect x="640" y="26" width="96" height="68" rx="10" transform="rotate(-7 640 26)" fill="white" fillOpacity="0.07" stroke="white" strokeOpacity="0.16" strokeWidth="1.2" />
            <rect x="708" y="38" width="104" height="72" rx="10" transform="rotate(5 708 38)" fill="white" fillOpacity="0.09" stroke="white" strokeOpacity="0.20" strokeWidth="1.2" />

            {/* Viewfinder framing brackets */}
            <path d="M 38 24 L 24 24 L 24 38" fill="none" stroke="white" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
            <path d="M 24 122 L 24 136 L 38 136" fill="none" stroke="white" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
            <path d="M 1162 24 L 1176 24 L 1176 38" fill="none" stroke="white" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
            <path d="M 1176 122 L 1176 136 L 1162 136" fill="none" stroke="white" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />

            {/* EXIF timeline ticks & dots */}
            <line x1="180" y1="120" x2="540" y2="120" stroke="white" strokeOpacity="0.16" strokeWidth="1.5" strokeDasharray="3 8" />
            <circle cx="240" cy="120" r="3.5" fill="white" fillOpacity="0.26" />
            <circle cx="360" cy="120" r="4.5" fill="white" fillOpacity="0.34" />
            <circle cx="480" cy="120" r="3.5" fill="white" fillOpacity="0.26" />
          </svg>

          <div className="relative z-10 flex h-full items-start justify-end p-4 sm:p-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              <Sparkles className="h-3 w-3" />
              Workspace Panitia
            </span>
          </div>
        </div>

        {/* Account Identity & Actions */}
        <div className="relative z-10 px-5 pb-6 sm:px-7">
          <div className="flex flex-col gap-4 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5 min-w-0">
              <div className="-mt-14 sm:-mt-16 flex h-20 w-20 sm:h-24 sm:w-24 shrink-0 items-center justify-center rounded-full border-4 border-card bg-dokum-gradient text-2xl sm:text-3xl font-bold text-white shadow-md">
                {initial ?? <User className="h-9 w-9" />}
              </div>

              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="truncate font-heading text-xl font-bold text-foreground sm:text-2xl">
                    {stats.user?.fullName ?? "Belum Masuk"}
                  </h2>
                  <Badge
                    variant="secondary"
                    className="rounded-full bg-gradient-to-r from-[#0475B1]/15 to-[#2EBEF0]/20 px-3 py-0.5 text-[11px] font-bold text-[#0475B1] dark:text-[#2EBEF0]"
                  >
                    <Crown className="mr-1 h-3 w-3" />
                    BASIC
                  </Badge>
                  {stats.user && (
                    <Badge
                      variant="outline"
                      className="gap-1.5 rounded-full border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300"
                    >
                      <GoogleIcon className="h-3 w-3" />
                      Google SSO Aktif
                    </Badge>
                  )}
                </div>

                <p className="flex items-center gap-1.5 truncate text-sm text-muted-foreground">
                  <Mail className="h-3.5 w-3.5 shrink-0 opacity-75" />
                  <span className="truncate">
                    {stats.user?.email ?? "Silakan masuk dengan akun Google Anda"}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {stats.user ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLogout}
                    className="h-10 rounded-full px-5 text-sm font-semibold"
                  >
                    <LogOut className="mr-1.5 h-4 w-4" />
                    Keluar
                  </Button>
                  <Button
                    type="button"
                    onClick={() => setUpgradeOpen(true)}
                    className="relative h-10 overflow-hidden rounded-full px-5 text-sm font-semibold shadow-sm shadow-[#0475B1]/25"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent animate-dokum-shimmer"
                    />
                    <span className="relative z-10 inline-flex items-center">
                      <Crown className="mr-1.5 h-4 w-4" />
                      Upgrade Pro
                    </span>
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  onClick={() => router.push("/login")}
                  className="h-10 rounded-full px-5 text-sm font-semibold shadow-xs"
                >
                  <LogIn className="mr-1.5 h-4 w-4" />
                  Masuk dengan Google
                </Button>
              )}
            </div>
          </div>

          {/* Workspace Summary Strip */}
          <div className="mt-6 grid grid-cols-1 gap-3 border-t border-border/80 pt-5 sm:grid-cols-3 sm:gap-4">
            <div className="flex h-full items-center gap-3 rounded-xl border border-border/70 bg-muted/30 px-4 py-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0475B1]/12 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
                <Calendar className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Total Acara Dikelola
                </p>
                <p className="font-heading text-base font-bold text-foreground">
                  {stats.eventsCount} Acara
                </p>
              </div>
            </div>

            <div className="flex h-full items-center gap-3 rounded-xl border border-border/70 bg-muted/30 px-4 py-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0475B1]/12 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
                <ImageIcon className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Arsip Media Workspace
                </p>
                <p className="flex items-center gap-2 font-heading text-base font-bold text-foreground">
                  <span>{stats.photoCount} Foto</span>
                  <span className="text-xs font-normal text-muted-foreground">•</span>
                  <span className="inline-flex items-center gap-1">
                    <Film className="h-3.5 w-3.5 text-muted-foreground" />
                    {stats.videoCount} Video
                  </span>
                </p>
              </div>
            </div>

            <div className="flex h-full flex-col justify-center gap-1.5 rounded-xl border border-border/70 bg-muted/30 px-4 py-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-muted-foreground">
                  Kapasitas Lokal
                </span>
                <span className="font-semibold tabular-nums text-foreground">
                  {totalMb} / {LOCAL_QUOTA_MB} MB
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-dokum-gradient transition-all duration-300"
                  style={{ width: `${storagePct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column SaaS Settings Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Plan & Cloud Infrastructure */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          {/* Subscription / Plan Card */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
                <Crown className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  Paket & Kapasitas Workspace
                </h3>
                <p className="text-xs text-muted-foreground">
                  Kelola paket aktif dan kesiapan upgrade ke penyimpanan cloud.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex h-full flex-col justify-between rounded-xl border border-border bg-muted/30 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-foreground">Basic (Saat Ini)</span>
                  <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    Gratis
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>Penyimpanan lokal browser cepat</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>Auto-sorting EXIF & Live Toggle</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>Portal undangan fotografer</span>
                  </li>
                </ul>
              </div>

              <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-xl border border-[#0475B1]/30 bg-gradient-to-br from-[#0475B1]/5 to-[#2EBEF0]/10 p-4 space-y-2.5 dark:border-[#2EBEF0]/30 dark:from-[#0475B1]/15 dark:to-[#2EBEF0]/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-dokum-gradient">
                    Pro Cloud
                  </span>
                  <Badge variant="outline" className="rounded-full text-[10px] border-[#0475B1]/30 text-[#0475B1] dark:border-[#2EBEF0]/30 dark:text-[#2EBEF0]">
                    Rekomendasi Tim
                  </Badge>
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  <li className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0475B1] dark:text-[#2EBEF0]" />
                    <span>Cloudflare R2 + Presigned Upload</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0475B1] dark:text-[#2EBEF0]" />
                    <span>Sinkronisasi realtime lintas perangkat</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#0475B1] dark:text-[#2EBEF0]" />
                    <span>Arsip foto RAW & video 4K</span>
                  </li>
                </ul>
              </div>
            </div>
          </section>

          {/* Cloud Infrastructure & Storage Card */}
          <section className="flex flex-1 flex-col justify-between gap-4 rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
                <Cloud className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  Infrastruktur & Integrasi Cloud
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Saat ini aplikasi berjalan di penyimpanan lokal browser. Isi kredensial
                  Firebase & Cloudflare R2 di{" "}
                  <code className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-foreground">
                    .env.local
                  </code>{" "}
                  untuk beralih ke mode produksi cloud.
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="flex h-full flex-col justify-between rounded-xl border border-border bg-muted/35 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Mode Aktif
                  </span>
                  <HardDrive className="h-4 w-4 text-emerald-500" />
                </div>
                <div>
                  <p className="mt-2 font-heading text-sm font-bold text-foreground">
                    Lokal (Browser)
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {stats.eventsCount} acara • {stats.mediaCount} file
                  </p>
                </div>
              </div>

              <div className="flex h-full flex-col justify-between rounded-xl border border-border bg-muted/35 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Database & Auth
                  </span>
                  <Database className="h-4 w-4 text-[#0475B1] dark:text-[#2EBEF0]" />
                </div>
                <div>
                  <p className="mt-2 font-heading text-sm font-bold text-foreground">
                    Firebase
                  </p>
                  <Badge
                    variant="outline"
                    className={cn(
                      "mt-1.5 rounded-full text-[10px] whitespace-nowrap",
                      firebaseReady && "border-emerald-500/40 text-emerald-600 dark:text-emerald-400"
                    )}
                  >
                    {firebaseReady ? "Env Terkonfigurasi" : "Menunggu Setup .env"}
                  </Badge>
                </div>
              </div>

              <div className="flex h-full flex-col justify-between rounded-xl border border-border bg-muted/35 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Object Storage
                  </span>
                  <ShieldCheck className="h-4 w-4 text-[#0475B1] dark:text-[#2EBEF0]" />
                </div>
                <div>
                  <p className="mt-2 font-heading text-sm font-bold text-foreground">
                    Cloudflare R2
                  </p>
                  <Badge variant="outline" className="mt-1.5 rounded-full text-[10px] whitespace-nowrap">
                    Presigned URL Ready
                  </Badge>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Google Auth, Theme, Data Maintenance */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Google Single Sign-On Status Card */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border bg-background shadow-2xs">
                  <GoogleIcon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-heading text-base font-bold text-foreground">
                    Autentikasi Google
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Metode masuk tunggal untuk workspace Dokum
                  </p>
                </div>
              </div>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                  stats.user
                    ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    stats.user ? "bg-emerald-500" : "bg-muted-foreground"
                  )}
                />
                {stats.user ? "Terhubung" : "Belum Masuk"}
              </span>
            </div>

            <div className="rounded-xl border border-border/80 bg-muted/35 p-3.5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Provider Login</span>
                <span className="font-semibold text-foreground">Google Account (SSO)</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Email Terdaftar</span>
                <span className="truncate font-medium text-foreground">
                  {stats.user?.email ?? "-"}
                </span>
              </div>
            </div>

            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Saat ini akses Dokum menggunakan login Google saja.
            </p>
          </section>

          {/* Appearance Card */}
          <section className="rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
                <Palette className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  Tema Tampilan
                </h3>
                <p className="text-xs text-muted-foreground">
                  Sesuaikan Mode Terang atau Mode Gelap dengan pencahayaan di lokasi acara.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-border/80 bg-muted/35 px-3.5 py-2.5">
              <span className="text-xs font-medium text-muted-foreground">
                Mode Visual
              </span>
              <ThemeSegmentedToggle />
            </div>
          </section>

          {/* Local Demo Maintenance Card */}
          <section className="flex flex-1 flex-col justify-between gap-3.5 rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                <RotateCcw className="h-4 w-4" />
              </span>
              <div>
                <h3 className="font-heading text-base font-bold text-foreground">
                  Manajemen Data Uji Lokal
                </h3>
                <p className="text-xs text-muted-foreground">
                  Bersihkan cache testing atau kembalikan seluruh acara dan galeri ke data
                  demo awal.
                </p>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={handleResetDemo}
              className="h-10 w-full rounded-full px-5 text-sm font-semibold"
            >
              <RotateCcw className="mr-1.5 h-4 w-4" />
              Reset Data Demo Lokal
            </Button>
          </section>
        </div>
      </div>

      <UpgradePlanDialog
        open={upgradeOpen}
        onOpenChange={setUpgradeOpen}
        showProfileLink={false}
      />
    </div>
  );
}
