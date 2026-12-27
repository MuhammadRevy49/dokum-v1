import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";
import { DokumLogo } from "@/components/brand/DokumLogo";

export const metadata: Metadata = {
  title: "404 - Halaman Tidak Ditemukan",
  description: "Halaman yang Anda cari tidak tersedia di Dokum.",
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background px-4 py-12 sm:px-6">
      {/* Subtle Ambient Background Accents */}
      <div className="pointer-events-none fixed -left-32 -top-32 h-96 w-96 rounded-full bg-[#0475B1]/10 blur-3xl dark:bg-[#0475B1]/20" />
      <div className="pointer-events-none fixed -bottom-32 -right-32 h-96 w-96 rounded-full bg-[#2EBEF0]/10 blur-3xl dark:bg-[#2EBEF0]/15" />

      <div className="relative z-10 flex w-full max-w-lg flex-col items-center rounded-3xl border border-border bg-card p-8 text-center shadow-xl sm:p-10">
        <Link
          href="/"
          aria-label="Dokum Beranda"
          className="mb-6 transition-opacity hover:opacity-85"
        >
          <DokumLogo />
        </Link>

        <div className="animate-dokum-float-slow">
          <Image
            src="/images/momo/momo-404.svg"
            alt="Momo bingung — Halaman 404 tidak ditemukan"
            width={220}
            height={220}
            priority
            className="h-44 w-44 object-contain select-none sm:h-52 sm:w-52"
          />
        </div>

        <span className="mt-4 inline-flex items-center rounded-full border border-[#0475B1]/25 bg-[#0475B1]/8 px-3.5 py-1 text-xs font-bold tracking-wide text-[#0475B1] dark:border-[#2EBEF0]/30 dark:bg-[#2EBEF0]/12 dark:text-[#2EBEF0]">
          ERROR 404
        </span>

        <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Halaman Tidak Ditemukan
        </h1>

        <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
          Maaf, halaman yang Anda tuju tidak tersedia, telah dipindahkan, atau alamat
          URL kurang tepat.
        </p>

        <div className="mt-7 flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center sm:justify-center">
          <Link
            href="/dashboard"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#0475B1] to-[#2EBEF0] px-6 text-sm font-semibold text-white shadow-sm transition-all hover:brightness-105"
          >
            <Home className="h-4 w-4" />
            <span>Ke Dashboard</span>
          </Link>

          <Link
            href="/"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-background px-6 text-sm font-semibold text-foreground transition-colors hover:bg-muted dark:border-input dark:bg-input/30 dark:hover:bg-input/50"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Halaman Utama</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
