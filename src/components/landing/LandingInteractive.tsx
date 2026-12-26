"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Camera,
  ChevronDown,
  LayoutDashboard,
  Menu,
  X,
} from "lucide-react";
import { DokumLogo } from "@/components/brand/DokumLogo";
import { GoogleIcon } from "@/components/brand/GoogleIcons";
import { ThemeIconButton } from "@/components/theme/ThemeSwitch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { localRepository } from "@/lib/data/local-repository";
import { useDokumQuery, useDokumReady } from "@/lib/data/use-dokum-sync";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "#fitur", label: "Fitur" },
  { href: "#cara-kerja", label: "Cara Kerja" },
  { href: "#tim", label: "Skala Tim" },
  { href: "#paket", label: "Paket" },
  { href: "#faq", label: "FAQ" },
];

function subscribeScroll(listener: () => void): () => void {
  window.addEventListener("scroll", listener, { passive: true });
  return () => window.removeEventListener("scroll", listener);
}

function getScrolledSnapshot(): boolean {
  return window.scrollY > 32;
}

function getServerScrolledSnapshot(): boolean {
  return false;
}

export function LandingNavbar() {
  const ready = useDokumReady();
  const user = useDokumQuery(() => localRepository.getCurrentUser(), null);
  const isScrolled = useSyncExternalStore(
    subscribeScroll,
    getScrolledSnapshot,
    getServerScrolledSnapshot
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoggedIn = ready && Boolean(user);
  const atHero = !isScrolled;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300",
        atHero && !mobileOpen
          ? "border-b border-transparent bg-transparent"
          : "border-b border-border/70 bg-background/85 shadow-[0_4px_24px_-12px_rgba(15,23,42,0.12)] backdrop-blur-xl dark:shadow-[0_6px_28px_-12px_rgba(0,0,0,0.45)]"
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          href="#top"
          aria-label="Dokum Beranda"
          className="shrink-0 transition-opacity hover:opacity-90"
        >
          <DokumLogo lightText={atHero && !mobileOpen} />
        </a>

        <nav
          aria-label="Navigasi Utama"
          className="hidden items-center gap-8 md:flex"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={cn(
                "relative py-1.5 text-sm font-semibold transition-colors duration-200",
                "after:absolute after:bottom-0 after:left-1/2 after:h-[2px] after:w-full after:-translate-x-1/2 after:origin-center after:scale-x-0 after:rounded-full after:bg-gradient-to-r after:from-[#0475B1] after:to-[#2EBEF0] after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.22,1,0.36,1)] after:content-[''] hover:after:scale-x-100 focus-visible:after:scale-x-100",
                atHero
                  ? "text-white/95 drop-shadow-[0_1px_10px_rgba(0,0,0,0.5)] hover:text-white"
                  : "text-foreground/85 hover:text-[#0475B1] dark:text-zinc-200 dark:hover:text-[#2EBEF0]"
              )}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <ThemeIconButton
            className={cn(
              "h-9 w-9 transition-colors",
              atHero &&
                !mobileOpen &&
                "border-white/20 bg-white/10 text-white backdrop-blur-md hover:bg-white/20 hover:text-white"
            )}
          />

          <div className="hidden items-center gap-2 sm:flex">
            {isLoggedIn ? (
              <Link href="/dashboard">
                <Button
                  size="sm"
                  className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold shadow-sm shadow-[#0475B1]/30"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>Buka Dashboard</span>
                </Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button
                    variant="ghost"
                    size="sm"
                    className={cn(
                      "h-9 rounded-full px-4 text-xs font-semibold transition-colors",
                      atHero
                        ? "text-white/95 hover:bg-white/12 hover:text-white"
                        : "text-foreground hover:text-[#0475B1] dark:hover:text-[#2EBEF0]"
                    )}
                  >
                    Masuk
                  </Button>
                </Link>
                <Link href="/login">
                  <Button
                    size="sm"
                    className="h-9 gap-1.5 rounded-full px-4 text-xs font-semibold shadow-sm shadow-[#0475B1]/30"
                  >
                    <span>Mulai Gratis</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
            aria-expanded={mobileOpen}
            className={cn(
              "inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-card/85 text-foreground backdrop-blur-md transition-colors md:hidden",
              atHero &&
                !mobileOpen &&
                "border-white/20 bg-white/10 text-white hover:bg-white/20"
            )}
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-border bg-background/95 px-4 py-4 shadow-lg backdrop-blur-xl md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#0475B1] transition-colors hover:bg-muted/70 dark:text-[#2EBEF0]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="mt-3 flex flex-col gap-2.5 border-t border-border pt-3.5">
            {isLoggedIn ? (
              <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
                <Button className="h-10 w-full gap-2 rounded-full font-semibold">
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Buka Dashboard</span>
                </Button>
              </Link>
            ) : (
              <Link href="/login" onClick={() => setMobileOpen(false)}>
                <Button className="h-10 w-full gap-2 rounded-full font-semibold">
                  <span>Masuk / Daftar</span>
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            )}
            <Link href="/join/TECHFEST26" onClick={() => setMobileOpen(false)}>
              <Button
                variant="outline"
                className="h-10 w-full gap-2 rounded-full font-semibold"
              >
                <Camera className="h-4 w-4" />
                <span>Portal Fotografer</span>
              </Button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

export function HeroCtaGroup() {
  const ready = useDokumReady();
  const user = useDokumQuery(() => localRepository.getCurrentUser(), null);
  const isLoggedIn = ready && Boolean(user);

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      {isLoggedIn ? (
        <Link href="/dashboard">
          <Button
            size="lg"
            className="h-12 w-full gap-2.5 rounded-full px-7 text-sm font-semibold shadow-md shadow-[#0475B1]/25 transition-transform hover:-translate-y-0.5 sm:w-auto"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Buka Dashboard</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      ) : (
        <Link href="/login">
          <Button
            size="lg"
            className="h-12 w-full gap-3 rounded-full px-6 text-sm font-semibold shadow-md shadow-[#0475B1]/25 transition-transform hover:-translate-y-0.5 sm:w-auto"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-2xs">
              <GoogleIcon className="h-3.5 w-3.5" />
            </span>
            <span>Masuk / Daftar dengan Google</span>
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      )}

      <Link href="/join/TECHFEST26">
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-12 w-full gap-2 rounded-full border-white/25 bg-white/10 px-6 text-sm font-semibold text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white/20 hover:text-white sm:w-auto"
        >
          <Camera className="h-4 w-4 text-[#2EBEF0]" />
          <span>Portal Fotografer</span>
        </Button>
      </Link>
    </div>
  );
}

export function QuickInviteForm() {
  const router = useRouter();
  const [code, setCode] = useState("TECHFEST26");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase() || "TECHFEST26";
    router.push(`/join/${encodeURIComponent(cleaned)}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center"
    >
      <Input
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Masukkan kode acara (cth: TECHFEST26)"
        aria-label="Kode undangan acara"
        className="h-10 rounded-full bg-background/95 px-4 text-xs font-semibold uppercase tracking-wider"
      />
      <Button
        type="submit"
        size="sm"
        variant="outline"
        className="h-10 shrink-0 rounded-full px-5 text-xs font-semibold"
      >
        <span>Buka Portal</span>
        <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
      </Button>
    </form>
  );
}

const FAQ_ITEMS = [
  {
    question:
      "Bagaimana cara Dokum menyortir foto DSLR/Mirrorless secara otomatis?",
    answer:
      "Saat Anda mengunggah folder foto dari kamera profesional, Dokum langsung membaca metadata EXIF DateTimeOriginal di browser secara instan, lalu mencocokkannya dengan jam mulai dan selesai setiap sesi pada rundown acara Anda.",
  },
  {
    question:
      "Bagaimana jika jam di kamera fotografer berbeda atau meleset?",
    answer:
      "Anda dapat menyesuaikan rentang waktu tiap sesi menggunakan Time-Range Slider di galeri atau memperbarui jadwal rundown kapan saja, lalu menghitung ulang sesi tanpa perlu mengunggah ulang foto.",
  },
  {
    question:
      "Apakah tim lapangan yang memakai kamera HP harus instal aplikasi?",
    answer:
      "Tidak perlu. Cukup buka Dokum lewat browser HP, aktifkan kontrol Live ON pada sesi yang sedang berlangsung, dan hasil tangkapan kamera HP otomatis masuk ke sesi tersebut secara realtime.",
  },
  {
    question:
      "Apakah fotografer tamu/freelance wajib membuat akun Dokum?",
    answer:
      "Tidak wajib. Panitia cukup membagikan tautan atau kode undangan acara (misalnya /join/TECHFEST26) agar fotografer lapangan bisa langsung mengunggah hasil jepretannya ke acara yang tepat.",
  },
  {
    question:
      "Apakah Dokum terintegrasi dengan Google Drive & penyimpanan Cloud?",
    answer:
      "Ya. Autentikasi menggunakan Google SSO yang terhubung dengan ekosistem Google Drive, dan arsitektur Dokum siap dihubungkan ke paket Pro Cloud (Firebase & Cloudflare R2) untuk kolaborasi multi-fotografer serta arsip RAW dan video 4K.",
  },
];

export function LandingFaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-border overflow-hidden rounded-3xl border border-border bg-card shadow-xs">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.question} className="transition-colors">
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-muted/40 sm:px-7 sm:py-5"
            >
              <span className="font-heading text-sm font-semibold text-foreground sm:text-base">
                {item.question}
              </span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200",
                  isOpen && "rotate-180 text-[#0475B1] dark:text-[#2EBEF0]"
                )}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm leading-relaxed text-muted-foreground sm:px-7 sm:pb-6">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
