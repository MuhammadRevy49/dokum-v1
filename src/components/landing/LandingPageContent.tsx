import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarCheck2,
  Camera,
  Check,
  Clock,
  Cloud,
  Crown,
  FolderKanban,
  GraduationCap,
  HeartHandshake,
  Layers,
  Mic2,
  Music,
  Radio,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
} from "lucide-react";
import { DokumLogo } from "@/components/brand/DokumLogo";
import { GoogleDriveIcon, GoogleIcon } from "@/components/brand/GoogleIcons";
import {
  HeroCtaGroup,
  LandingFaqAccordion,
  LandingNavbar,
  QuickInviteForm,
} from "@/components/landing/LandingInteractive";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const EVENT_SCALES = [
  { icon: Mic2, label: "Konferensi & Summit" },
  { icon: Building2, label: "Event Korporat" },
  { icon: Music, label: "Festival & Konser" },
  { icon: HeartHandshake, label: "Wedding & Private" },
  { icon: GraduationCap, label: "Seminar & Kampus" },
];

const WORKFLOW_STEPS = [
  {
    step: "01",
    icon: CalendarCheck2,
    title: "Buat Acara & Susun Rundown",
    desc: "Tentukan jadwal tiap sesi — mulai dari Registrasi, Keynote, hingga Penutupan — dan dapatkan kode undangan unik untuk tim.",
  },
  {
    step: "02",
    icon: Camera,
    title: "Tim Memotret dengan Kamera & HP",
    desc: "Fotografer membidik dengan DSLR/Mirrorless, sementara kru lapangan merekam momen cepat lewat kamera HP dengan kontrol Live ON/OFF.",
  },
  {
    step: "03",
    icon: FolderKanban,
    title: "Tersortir Otomatis & Siap Kirim",
    desc: "Metadata EXIF dan sesi Live langsung mengelompokkan seluruh file ke folder rundown yang tepat — rapi dan siap dibagikan via Google Drive.",
  },
];

const BASIC_FEATURES = [
  "Masuk cepat dengan ekosistem Google SSO",
  "Auto-sorting timestamp EXIF DSLR & Mirrorless",
  "Kontrol Live ON/OFF kamera HP realtime",
  "Portal upload fotografer via kode undangan",
];

const PRO_FEATURES = [
  "Semua fitur lengkap di paket Basic",
  "Penyimpanan Cloud Cloudflare R2 berkecepatan tinggi",
  "Sinkronisasi multi-fotografer realtime antar perangkat",
  "Kapasitas arsip foto RAW & video 4K tanpa batas lokal",
];

export function LandingPageContent() {
  return (
    <div id="top" className="min-h-screen bg-background text-foreground">
      <LandingNavbar />

      <main>
        {/* 1. FULL-SCREEN VIDEO HERO SECTION */}
        <section className="relative flex min-h-[100svh] items-center overflow-hidden bg-[#060911] pt-28 pb-16 sm:pt-32 sm:pb-20">
          {/* Full-Bleed Autoplay Looping Hero Video */}
          <video
            src="/videos/dokum-hero.mp4"
            poster="/images/landing/hero-photographer.jpg"
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            aria-label="Video dokumentasi acara lintas perangkat menggunakan kamera DSLR dan smartphone"
            className="pointer-events-none absolute inset-0 h-full w-full scale-[1.02] object-cover object-center"
          />

          {/* Cinematic Multi-Layer Scrims for High Contrast & Depth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#05080F]/90 via-[#05080F]/68 to-[#05080F]/45"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#05080F]/80 via-transparent to-[#05080F]/85"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_75%_45%,rgba(46,190,240,0.16),transparent_58%)]"
          />

          <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8">
            {/* Hero Left Editorial Copy */}
            <div className="space-y-6 lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#2EBEF0]/30 bg-[#0475B1]/20 px-4 py-1.5 text-xs font-semibold text-[#7dd9f8] backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-[#2EBEF0]" />
                <span>Platform Dokumentasi Event Lintas Perangkat</span>
              </div>

              <h1 className="font-heading text-3xl font-bold leading-[1.08] tracking-[-0.025em] text-white sm:text-5xl lg:text-[56px]">
                Satu Alur Dokumentasi untuk{" "}
                <span className="bg-gradient-to-r from-[#2EBEF0] via-[#7ae0ff] to-white bg-clip-text text-transparent">
                  Kamera Pro &amp; Tim Lapangan.
                </span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-zinc-200/90 sm:text-lg">
                Satukan hasil foto DSLR/Mirrorless dan kamera HP kru di lokasi ke
                dalam folder rundown acara secara otomatis. Presisi lewat{" "}
                <strong className="font-semibold text-white">
                  timestamp EXIF
                </strong>{" "}
                dan kontrol{" "}
                <strong className="font-semibold text-white">
                  Live ON/OFF
                </strong>{" "}
                realtime.
              </p>

              <HeroCtaGroup />

              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-zinc-300/90">
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#2EBEF0]" />
                  Tanpa instal aplikasi di HP tim
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Portal fotografer via kode undangan
                </span>
              </div>
            </div>

            {/* Hero Right Floating Animated Cards (EXIF Presisi, Live On/Off, Google Drive) */}
            <div className="relative grid gap-4 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1 lg:gap-4">
              {/* Floating Card 1: EXIF Presisi */}
              <div className="animate-dokum-float-slow rounded-2xl border border-white/15 bg-[#0C121E]/65 p-4 text-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-5 lg:mr-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#0475B1]/40 to-[#2EBEF0]/30 text-[#2EBEF0] ring-1 ring-[#2EBEF0]/30">
                      <Clock className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-heading text-sm font-bold text-white sm:text-base">
                        EXIF Presisi
                      </p>
                      <p className="text-xs text-zinc-300">
                        Sortir otomatis jam rundown
                      </p>
                    </div>
                  </div>
                  <span className="rounded-full border border-[#2EBEF0]/30 bg-[#2EBEF0]/15 px-2.5 py-0.5 text-[10px] font-semibold text-[#7ae0ff]">
                    Auto-Sort
                  </span>
                </div>

                <div className="mt-3.5 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px] text-zinc-200">
                  <span>09:00 – 10:30 WIB</span>
                  <span className="font-semibold text-[#2EBEF0]">
                    248 foto DSLR
                  </span>
                </div>
              </div>

              {/* Floating Card 2: Live On/Off */}
              <div
                style={{ animationDelay: "0.7s" }}
                className="animate-dokum-float-medium rounded-2xl border border-white/15 bg-[#0C121E]/65 p-4 text-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-5 lg:ml-8"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400 ring-1 ring-emerald-400/30">
                      <Radio className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-heading text-sm font-bold text-white sm:text-base">
                        Live On/Off
                      </p>
                      <p className="text-xs text-zinc-300">
                        Kamera HP masuk sesi aktif
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    LIVE ON
                  </span>
                </div>

                <div className="mt-3.5 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px] text-zinc-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Smartphone className="h-3.5 w-3.5 text-[#2EBEF0]" />
                    3 kru mobile aktif
                  </span>
                  <span className="font-semibold text-emerald-300">
                    Realtime sync
                  </span>
                </div>
              </div>

              {/* Floating Card 3: Google Drive */}
              <div
                style={{ animationDelay: "1.4s" }}
                className="animate-dokum-float-slow rounded-2xl border border-white/15 bg-[#0C121E]/65 p-4 text-white shadow-[0_20px_50px_-12px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:p-5 lg:mr-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20">
                      <GoogleDriveIcon className="h-5 w-5" />
                    </span>
                    <div>
                      <p className="font-heading text-sm font-bold text-white sm:text-base">
                        Google Drive
                      </p>
                      <p className="text-xs text-zinc-300">
                        SSO &amp; siap kolaborasi tim
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-200">
                    <GoogleIcon className="h-3 w-3" />
                    SSO
                  </span>
                </div>

                <div className="mt-3.5 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px] text-zinc-200">
                  <span>Folder rundown siap kirim</span>
                  <span className="font-semibold text-[#2EBEF0]">
                    Cloudflare R2 Ready
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Scroll Cue */}
          <a
            href="#fitur"
            aria-label="Gulir ke bagian fitur"
            className="absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-black/35 px-4 py-1.5 text-[11px] font-medium text-zinc-300 backdrop-blur-md transition-colors hover:border-[#2EBEF0]/40 hover:text-white md:inline-flex"
          >
            <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#2EBEF0]" />
            <span>Jelajahi Fitur Dokum</span>
          </a>
        </section>

        {/* 2. TRUSTED / EVENT SCALE STRIP */}
        <section className="border-b border-border/60 bg-muted/25 py-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-center text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
              Dirancang untuk Alur Dokumentasi Berbagai Skala Acara
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
              {EVENT_SCALES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className="flex items-center justify-center gap-2.5 rounded-2xl border border-border/75 bg-card px-4 py-3.5 text-xs font-semibold text-foreground shadow-2xs transition-colors hover:border-[#0475B1]/30 dark:hover:border-[#2EBEF0]/30"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-[#0475B1] dark:text-[#2EBEF0]" />
                    <span className="truncate">{item.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 3. FEATURES BENTO GRID (#fitur) */}
        <section id="fitur" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <Badge
                variant="secondary"
                className="rounded-full px-3.5 py-1 text-xs font-semibold text-[#0475B1] dark:text-[#2EBEF0]"
              >
                Fitur Unggulan
              </Badge>
              <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
                Dibangun untuk Kecepatan Lapangan &amp; Kerapian Arsip
              </h2>
              <p className="mt-3.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Tidak ada lagi ratusan foto tercampur tanpa folder atau menunggu
                berhari-hari untuk menyortir dokumentasi pasca-acara.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 lg:mt-14 lg:grid-cols-12">
              {/* Bento Card 1: EXIF DSLR/Mirrorless */}
              <div className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-xs transition-all duration-300 hover:border-[#0475B1]/40 hover:shadow-xl lg:col-span-6 dark:hover:border-[#2EBEF0]/40">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src="/images/landing/camera-exif.jpg"
                    alt="Fotografer mengoperasikan kamera mirrorless profesional di acara korporat"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
                  />
                  <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
                    <Clock className="h-3.5 w-3.5 text-[#2EBEF0]" />
                    EXIF DateTimeOriginal
                  </span>
                </div>

                <div className="flex-1 space-y-2.5 p-6 sm:p-8">
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Auto-Sorting EXIF Presisi untuk DSLR &amp; Mirrorless
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Unggah ratusan foto sekaligus dari kartu memori. Dokum
                    membaca timestamp EXIF secara instan di browser dan
                    menempatkan tiap foto tepat ke sesi rundown-nya, lengkap
                    dengan{" "}
                    <strong className="font-semibold text-foreground">
                      Time-Range Slider
                    </strong>{" "}
                    bila jam kamera perlu penyesuaian.
                  </p>
                </div>
              </div>

              {/* Bento Card 2: Live Mobile Camera */}
              <div className="group flex flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-xs transition-all duration-300 hover:border-[#0475B1]/40 hover:shadow-xl lg:col-span-6 dark:hover:border-[#2EBEF0]/40">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src="/images/landing/mobile-live.jpg"
                    alt="Kru media lapangan merekam momen panggung menggunakan smartphone secara langsung"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent"
                  />
                  <span className="absolute left-5 top-5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/90 px-3.5 py-1 text-[11px] font-bold text-white shadow-sm">
                    <Radio className="h-3.5 w-3.5" />
                    Kontrol Live ON/OFF
                  </span>
                </div>

                <div className="flex-1 space-y-2.5 p-6 sm:p-8">
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Kontrol Live On/Off Realtime untuk Kamera HP
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Saat sesi baru dimulai di panggung, cukup nyalakan status{" "}
                    <strong className="font-semibold text-foreground">
                      Live ON
                    </strong>
                    . Seluruh foto dan klip pendek yang ditangkap kru lapangan
                    lewat smartphone otomatis masuk ke folder sesi yang sedang
                    berjalan.
                  </p>
                </div>
              </div>

              {/* Bento Card 3: Guest Photographer Portal */}
              <div className="flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-xs transition-colors hover:border-[#0475B1]/30 sm:p-8 lg:col-span-6 dark:hover:border-[#2EBEF0]/30">
                <div className="space-y-3.5">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
                    <Camera className="h-5 w-5" />
                  </span>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Portal Fotografer Tanpa Akun (/join)
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Undang fotografer freelance atau kru tambahan cukup dengan
                    kode acara 6–10 karakter. Mereka bisa langsung mengunggah
                    hasil liputan tanpa proses registrasi yang menghambat kerja
                    di lapangan.
                  </p>
                </div>

                <div className="mt-6 rounded-2xl border border-border/80 bg-muted/40 p-4 sm:p-5">
                  <p className="text-xs font-semibold text-foreground">
                    Uji langsung portal undangan demo:
                  </p>
                  <QuickInviteForm />
                </div>
              </div>

              {/* Bento Card 4: Google SSO & Cloud Ready */}
              <div className="flex flex-col justify-between rounded-3xl border border-border bg-card p-6 shadow-xs transition-colors hover:border-[#0475B1]/30 sm:p-8 lg:col-span-6 dark:hover:border-[#2EBEF0]/30">
                <div className="space-y-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20">
                      <GoogleDriveIcon className="h-5 w-5" />
                    </span>
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-muted/70">
                      <GoogleIcon className="h-5 w-5" />
                    </span>
                  </div>
                  <h3 className="font-heading text-xl font-bold text-foreground">
                    Ekosistem Google SSO, Drive &amp; Cloud Skala Besar
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    Masuk satu klik memakai akun Google Anda dengan target
                    penyimpanan Google Drive yang familier bagi klien, serta
                    dukungan upgrade ke Cloudflare R2 &amp; Firebase untuk arsip
                    RAW dan video 4K multi-fotografer.
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5 pt-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/45 px-3.5 py-1.5 text-xs font-medium text-foreground">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#0475B1] dark:text-[#2EBEF0]" />
                    Google SSO Terintegrasi
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/45 px-3.5 py-1.5 text-xs font-medium text-foreground">
                    <Cloud className="h-3.5 w-3.5 text-[#0475B1] dark:text-[#2EBEF0]" />
                    Siap Cloudflare R2
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/45 px-3.5 py-1.5 text-xs font-medium text-foreground">
                    <Layers className="h-3.5 w-3.5 text-[#0475B1] dark:text-[#2EBEF0]" />
                    Bulk Action Galeri
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. HOW IT WORKS (#cara-kerja) */}
        <section
          id="cara-kerja"
          className="scroll-mt-24 border-y border-border/60 bg-muted/25 py-20 sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <Badge
                variant="secondary"
                className="rounded-full px-3.5 py-1 text-xs font-semibold text-[#0475B1] dark:text-[#2EBEF0]"
              >
                Cara Kerja
              </Badge>
              <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
                Tiga Langkah Dari Briefing hingga Galeri Rapi
              </h2>
              <p className="mt-3.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Dirancang agar tim panitia dan fotografer bisa langsung
                beradaptasi dalam hitungan menit tanpa pelatihan rumit.
              </p>
            </div>

            <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 lg:mt-14">
              {WORKFLOW_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.step}
                    className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-2xs transition-all hover:border-[#0475B1]/30 hover:shadow-md sm:p-8 dark:hover:border-[#2EBEF0]/30"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="font-heading text-3xl font-bold tracking-tight text-muted-foreground/25">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="mt-6 font-heading text-lg font-bold text-foreground">
                        {item.title}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 5. TEAM & ENTERPRISE SCALE SHOWCASE (#tim) */}
        <section id="tim" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="overflow-hidden rounded-[30px] border border-white/10 bg-[#0D1017] text-white shadow-2xl">
              <div className="grid items-center gap-10 p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-14">
                <div className="space-y-6 lg:col-span-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-[#2EBEF0]">
                    <Users className="h-3.5 w-3.5" />
                    Kolaborasi Skala Tim &amp; Agensi
                  </span>

                  <h2 className="font-heading text-2xl font-bold leading-tight tracking-tight sm:text-4xl">
                    Dari 2 Fotografer hingga 20 Kru Lapangan, Semua Tetap Satu
                    Standar.
                  </h2>

                  <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                    Koordinator di meja media memantau alur rundown dan file
                    masuk secara terpusat, sementara fotografer panggung dan kru
                    mobile tetap fokus mengabadikan momen terbaik di setiap
                    sudut venue.
                  </p>

                  <div className="grid grid-cols-2 gap-3.5 pt-2">
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5">
                      <p className="font-heading text-2xl font-bold text-[#2EBEF0]">
                        100%
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                        Terstruktur per sesi rundown acara
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 sm:p-5">
                      <p className="font-heading text-2xl font-bold text-[#2EBEF0]">
                        Multi-Device
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-300">
                        DSLR, Mirrorless, &amp; kamera HP serempak
                      </p>
                    </div>
                  </div>
                </div>

                {/* Paired Editorial Real Photos */}
                <div className="grid gap-4 lg:col-span-7">
                  <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-white/15">
                    <Image
                      src="/images/landing/event-venue.jpg"
                      alt="Suasana auditorium konferensi korporat skala besar dengan fotografer bertugas di koridor"
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"
                    />
                    <p className="absolute bottom-3.5 left-4 text-xs font-medium text-white/95">
                      Liputan panggung utama &amp; sesi paralel auditorium
                    </p>
                  </div>

                  <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-white/15">
                    <Image
                      src="/images/landing/team-backstage.jpg"
                      alt="Koordinator media dan fotografer meninjau galeri foto hasil liputan di meja backstage"
                      fill
                      sizes="(max-width: 1024px) 100vw, 55vw"
                      className="object-cover object-top"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent"
                    />
                    <p className="absolute bottom-3.5 left-4 text-xs font-medium text-white/95">
                      Koordinasi realtime antara meja media backstage &amp;
                      fotografer lapangan
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. PRICING / PLANS (#paket) */}
        <section
          id="paket"
          className="scroll-mt-24 border-y border-border/60 bg-muted/25 py-20 sm:py-24 lg:py-28"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <Badge
                variant="secondary"
                className="rounded-full px-3.5 py-1 text-xs font-semibold text-[#0475B1] dark:text-[#2EBEF0]"
              >
                Paket &amp; Skala
              </Badge>
              <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
                Mulai Gratis, Siap Berkembang ke Skala Enterprise
              </h2>
              <p className="mt-3.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Coba langsung alur kerja lengkap di Mode Lokal atau tingkatkan
                ke Pro Cloud untuk kebutuhan tim besar dan arsip RAW.
              </p>
            </div>

            <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:mt-14">
              {/* Basic Card */}
              <div className="flex flex-col justify-between rounded-3xl border border-border bg-card p-7 shadow-xs sm:p-9">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-heading text-xl font-bold text-foreground">
                      Basic
                    </h3>
                    <Badge variant="outline" className="rounded-full px-3 text-xs">
                      Mode Lokal
                    </Badge>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    Ideal untuk uji coba langsung, organizer individu, dan event
                    skala ringkas.
                  </p>
                  <p className="mt-6 font-heading text-3xl font-bold text-foreground">
                    Gratis
                  </p>

                  <ul className="mt-7 space-y-3.5 text-sm text-muted-foreground">
                    {BASIC_FEATURES.map((feat) => (
                      <li key={feat} className="flex items-start gap-3">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0475B1] dark:text-[#2EBEF0]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link href="/login" className="mt-8 block">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-11 w-full rounded-full font-semibold"
                  >
                    Mulai di Mode Basic
                  </Button>
                </Link>
              </div>

              {/* Pro Cloud Card */}
              <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 border-[#0475B1]/60 bg-card p-7 shadow-xl shadow-[#0475B1]/10 sm:p-9 dark:border-[#2EBEF0]/60">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="flex items-center gap-2 font-heading text-xl font-bold text-foreground">
                      <Crown className="h-5 w-5 text-[#0475B1] dark:text-[#2EBEF0]" />
                      <span>Pro Cloud</span>
                    </h3>
                    <Badge className="rounded-full bg-dokum-gradient px-3 text-xs font-semibold text-white">
                      Untuk Bisnis &amp; EO
                    </Badge>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    Dirancang untuk Event Organizer, agensi kreatif, dan tim
                    dokumentasi korporat berskala besar.
                  </p>
                  <p className="mt-6 font-heading text-3xl font-bold text-dokum-gradient">
                    Cloudflare R2 + Realtime
                  </p>

                  <ul className="mt-7 space-y-3.5 text-sm text-foreground/90">
                    {PRO_FEATURES.map((feat) => (
                      <li key={feat} className="flex items-start gap-3">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#0475B1] dark:text-[#2EBEF0]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link href="/login" className="mt-8 block">
                  <Button
                    size="lg"
                    className="h-11 w-full gap-2 rounded-full font-semibold shadow-sm shadow-[#0475B1]/25"
                  >
                    <span>Masuk &amp; Kelola di Dashboard</span>
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 7. FAQ (#faq) */}
        <section id="faq" className="scroll-mt-24 py-20 sm:py-24 lg:py-28">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <Badge
                variant="secondary"
                className="rounded-full px-3.5 py-1 text-xs font-semibold text-[#0475B1] dark:text-[#2EBEF0]"
              >
                Pertanyaan Umum
              </Badge>
              <h2 className="mt-4 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-4xl">
                Hal yang Sering Ditanyakan
              </h2>
              <p className="mt-3.5 text-sm text-muted-foreground sm:text-base">
                Jawaban cepat seputar penyortiran EXIF, kontrol Live HP, dan
                portal fotografer.
              </p>
            </div>

            <div className="mt-10 sm:mt-12">
              <LandingFaqAccordion />
            </div>
          </div>
        </section>

        {/* 8. FINAL CTA BANNER */}
        <section className="pb-20 sm:pb-24 lg:pb-28">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="relative overflow-hidden rounded-[30px] bg-dokum-gradient px-6 py-14 text-center text-white shadow-xl sm:px-12 sm:py-16 lg:py-20">
              <svg
                viewBox="0 0 800 300"
                preserveAspectRatio="xMidYMid slice"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full"
              >
                <circle
                  cx="700"
                  cy="60"
                  r="150"
                  fill="none"
                  stroke="white"
                  strokeOpacity="0.14"
                  strokeWidth="1.5"
                />
                <circle
                  cx="700"
                  cy="60"
                  r="96"
                  fill="none"
                  stroke="white"
                  strokeOpacity="0.18"
                  strokeWidth="1.5"
                  strokeDasharray="6 8"
                />
                <circle
                  cx="100"
                  cy="260"
                  r="120"
                  fill="white"
                  fillOpacity="0.06"
                />
              </svg>

              <div className="relative z-10 mx-auto max-w-2xl space-y-5">
                <h2 className="font-heading text-2xl font-bold tracking-tight sm:text-4xl">
                  Rapikan Dokumentasi Event Berikutnya Mulai Hari Ini.
                </h2>
                <p className="text-sm leading-relaxed text-white/85 sm:text-base">
                  Masuk dengan akun Google Anda, buat rundown acara pertama, dan
                  rasakan nyamannya dokumentasi kamera pro serta HP yang
                  tersusun otomatis.
                </p>
                <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
                  <Link href="/login">
                    <Button
                      size="lg"
                      className="h-12 w-full gap-2 rounded-full bg-white px-7 text-sm font-semibold text-[#0475B1] shadow-md hover:bg-white/95 sm:w-auto"
                    >
                      <span>Masuk / Daftar Sekarang</span>
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/join/TECHFEST26">
                    <Button
                      size="lg"
                      variant="outline"
                      className="h-12 w-full gap-2 rounded-full border-white/40 bg-white/10 px-7 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 hover:text-white sm:w-auto"
                    >
                      <Camera className="h-4 w-4" />
                      <span>Coba Portal Fotografer</span>
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-border bg-card/60">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 lg:px-8">
          <div className="space-y-3.5 md:col-span-5">
            <DokumLogo />
            <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
              Platform manajemen dokumentasi event lintas perangkat:
              pengelompokan otomatis berbasis timestamp EXIF DSLR/Mirrorless dan
              kontrol Live On/Off kamera HP.
            </p>
          </div>

          <div className="space-y-3.5 md:col-span-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Navigasi
            </p>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <a href="#fitur" className="transition-colors hover:text-foreground">
                  Fitur Unggulan
                </a>
              </li>
              <li>
                <a href="#cara-kerja" className="transition-colors hover:text-foreground">
                  Cara Kerja
                </a>
              </li>
              <li>
                <a href="#tim" className="transition-colors hover:text-foreground">
                  Skala Tim
                </a>
              </li>
              <li>
                <a href="#paket" className="transition-colors hover:text-foreground">
                  Paket &amp; Cloud
                </a>
              </li>
              <li>
                <a href="#faq" className="transition-colors hover:text-foreground">
                  FAQ
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-3.5 md:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
              Akses Platform
            </p>
            <ul className="space-y-2.5 text-sm text-muted-foreground">
              <li>
                <Link href="/login" className="transition-colors hover:text-foreground">
                  Masuk / Daftar Akun Google
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="transition-colors hover:text-foreground">
                  Workspace Dashboard
                </Link>
              </li>
              <li>
                <Link href="/join/TECHFEST26" className="transition-colors hover:text-foreground">
                  Portal Upload Fotografer (/join/TECHFEST26)
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border/70 py-5">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
            <p>&copy; 2026 Dokum. Manajemen Dokumentasi Event.</p>
            <p>Single-page experience &bull; Mode Terang &amp; Gelap</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
