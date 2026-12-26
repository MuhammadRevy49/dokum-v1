"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Camera,
  ChevronDown,
  Clock,
  Radio,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useLoginTransition } from "@/components/auth/LoginTransitionProvider";
import { DokumLogo } from "@/components/brand/DokumLogo";
import { GoogleDriveIcon, GoogleIcon } from "@/components/brand/GoogleIcons";
import { ThemeIconButton } from "@/components/theme/ThemeSwitch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { localRepository } from "@/lib/data/local-repository";
import { cn } from "@/lib/utils";

const HIGHLIGHTS = [
  {
    icon: Clock,
    title: "Auto-Sorting EXIF Presisi",
    desc: "Foto DSLR/Mirrorless otomatis dikelompokkan sesuai jam rundown.",
  },
  {
    icon: Radio,
    title: "Kontrol Live On/Off Realtime",
    desc: "Tangkapan kamera HP langsung masuk ke sesi acara yang sedang aktif.",
  },
  {
    icon: GoogleDriveIcon,
    title: "Ekosistem Google SSO & Drive",
    desc: "Autentikasi Google tunggal dengan target penyimpanan Google Drive.",
  },
];

export default function LoginPage() {
  const { isTransitioning, startLoginTransition } = useLoginTransition();
  const [showCustom, setShowCustom] = useState(false);
  const [fullName, setFullName] = useState("Andi Pratama");
  const [email, setEmail] = useState("andi.pratama@gmail.com");

  const handleGoogleDemoLogin = () => {
    if (isTransitioning) return;
    localRepository.loginGoogleDemo(fullName, email);
    startLoginTransition({
      redirectTo: "/dashboard",
    });
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-10 sm:px-6">
      {/* Subtle Ambient Background Accents */}
      <div className="pointer-events-none fixed -left-32 -top-32 h-96 w-96 rounded-full bg-[#0475B1]/10 blur-3xl dark:bg-[#0475B1]/20" />
      <div className="pointer-events-none fixed -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#2EBEF0]/10 blur-3xl dark:bg-[#2EBEF0]/15" />

      {/* Theme Toggle */}
      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <ThemeIconButton />
      </div>

      {/* Main Split SaaS Auth Card */}
      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-2xl border border-border bg-card shadow-xl lg:grid-cols-12">
        {/* Left Brand Showcase Column */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-dokum-gradient p-9 text-white lg:col-span-6 lg:flex">
          {/* Abstract Camera Lens, Bokeh & Viewfinder Graphics */}
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
          <svg
            viewBox="0 0 600 600"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            <circle cx="480" cy="120" r="140" fill="none" stroke="white" strokeOpacity="0.12" strokeWidth="1.5" />
            <circle cx="480" cy="120" r="92" fill="none" stroke="white" strokeOpacity="0.18" strokeWidth="1.5" strokeDasharray="6 8" />
            <circle cx="480" cy="120" r="40" fill="white" fillOpacity="0.08" stroke="white" strokeOpacity="0.22" strokeWidth="1.5" />
            <rect x="370" y="420" width="140" height="96" rx="14" transform="rotate(-8 370 420)" fill="white" fillOpacity="0.06" stroke="white" strokeOpacity="0.15" strokeWidth="1.2" />
            <rect x="420" y="438" width="140" height="96" rx="14" transform="rotate(6 420 438)" fill="white" fillOpacity="0.08" stroke="white" strokeOpacity="0.18" strokeWidth="1.2" />
          </svg>

          <div className="relative z-10 space-y-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Platform Dokumentasi Event
            </span>

            <div className="space-y-3">
              <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight">
                Dokumentasi Event Rapi Otomatis Dalam Sekejap.
              </h2>
              <p className="text-sm leading-relaxed text-white/85">
                Satukan hasil foto DSLR/Mirrorless dan kamera HP tim lapangan ke dalam
                folder rundown acara secara presisi dan realtime.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 space-y-3">
            {HIGHLIGHTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-sm"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/90 text-[#0475B1] shadow-xs">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-white/80">
                      {item.desc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Authentication Form Column */}
        <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-6">
          <div className="mx-auto w-full max-w-md space-y-6">
            {/* Brand & Status */}
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <Link
                  href="/"
                  aria-label="Kembali ke halaman utama Dokum"
                  className="transition-opacity hover:opacity-85"
                >
                  <DokumLogo />
                </Link>
                <Badge
                  variant="secondary"
                  className="gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#0475B1] dark:text-[#2EBEF0]" />
                  Mode Lokal
                </Badge>
              </div>

              <div className="space-y-1.5 pt-1">
                <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
                  Masuk ke Dokum
                </h1>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Satu klik dengan akun Google Anda untuk mengelola acara, kontrol
                  rundown live, dan galeri dokumentasi tim.
                </p>
              </div>
            </div>

            {/* Primary Google SSO Button */}
            <div className="space-y-4">
              <Button
                type="button"
                size="lg"
                disabled={isTransitioning}
                onClick={handleGoogleDemoLogin}
                className="h-12 w-full gap-3 rounded-full text-sm font-semibold shadow-sm shadow-[#0475B1]/20"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white shadow-2xs">
                  <GoogleIcon className="h-4 w-4" />
                </span>
                <span>Masuk dengan Google</span>
              </Button>

              <div className="flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setShowCustom((v) => !v)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  <span>
                    {showCustom
                      ? "Sembunyikan pengaturan akun demo"
                      : "Sesuaikan nama & email akun demo"}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 transition-transform duration-200",
                      showCustom && "rotate-180"
                    )}
                  />
                </button>
              </div>

              {showCustom && (
                <div className="space-y-3 rounded-2xl border border-border bg-muted/35 p-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="login-name" className="text-xs font-semibold">
                      Nama Lengkap
                    </Label>
                    <Input
                      id="login-name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="h-10 rounded-xl bg-background"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="login-email" className="text-xs font-semibold">
                      Email Google
                    </Label>
                    <Input
                      id="login-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="h-10 rounded-xl bg-background"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Photographer Portal Card */}
            <div className="flex flex-col gap-3 rounded-2xl border border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
                  <Camera className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-foreground">
                    Fotografer lapangan tanpa akun?
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Upload langsung via kode undangan acara
                  </p>
                </div>
              </div>

              <Link href="/join/TECHFEST26" className="shrink-0">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-9 w-full rounded-full px-4 text-xs font-semibold sm:w-auto"
                >
                  <span>Buka Portal</span>
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
