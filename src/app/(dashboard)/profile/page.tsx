"use client";

import { useRouter } from "next/navigation";
import {
  Cloud,
  Database,
  HardDrive,
  LogOut,
  RotateCcw,
  ShieldCheck,
  User,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">
          Profil & Status Penyimpanan
        </h1>
        <p className="text-sm text-slate-500">
          Kelola akun panitia serta kesiapan koneksi database Firebase & Cloudflare R2.
        </p>
      </div>

      {/* Info Akun */}
      <Card className="border-slate-200 bg-white">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#4F46E5] text-xl font-bold text-white">
              {stats.user?.fullName?.slice(0, 2).toUpperCase() ?? (
                <User className="h-6 w-6" />
              )}
            </div>
            <div>
              <CardTitle className="font-heading text-lg">
                {ready ? stats.user?.fullName ?? "Belum Masuk" : "Memuat..."}
              </CardTitle>
              <CardDescription>
                {stats.user?.email ?? "Silakan masuk melalui halaman Login"}
              </CardDescription>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {stats.user ? (
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="mr-1.5 h-4 w-4" />
                Logout
              </Button>
            ) : (
              <Button size="sm" onClick={() => router.push("/login")}>
                Masuk
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Manajemen Penyimpanan Lokal & Kesiapan Cloud */}
      <Card className="border-slate-200 bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-heading text-base">
            <Cloud className="h-5 w-5 text-[#4F46E5]" />
            Penyimpanan Data & Integrasi Cloud
          </CardTitle>
          <CardDescription>
            Saat ini aplikasi berjalan penuh di penyimpanan lokal browser. Begitu
            kredensial Firebase & Cloudflare R2 diisi di <code>.env.local</code>,
            adapter siap dialihkan ke cloud.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Mode Aktif</span>
                <HardDrive className="h-4 w-4 text-[#10B981]" />
              </div>
              <p className="mt-1 font-heading text-sm font-bold text-slate-900">
                Lokal (Browser)
              </p>
              <p className="mt-0.5 text-[11px] text-slate-500">
                {stats.eventsCount} event • {stats.mediaCount} file (~{totalMb} MB)
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  Database & Auth
                </span>
                <Database className="h-4 w-4 text-[#4F46E5]" />
              </div>
              <p className="mt-1 font-heading text-sm font-bold text-slate-900">
                Firebase
              </p>
              <Badge variant="outline" className="mt-1 text-[10px]">
                {firebaseReady ? "Env Terkonfigurasi" : "Menunggu Setup .env"}
              </Badge>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">
                  Object Storage
                </span>
                <ShieldCheck className="h-4 w-4 text-[#4F46E5]" />
              </div>
              <p className="mt-1 font-heading text-sm font-bold text-slate-900">
                Cloudflare R2
              </p>
              <Badge variant="outline" className="mt-1 text-[10px]">
                Presigned URL Ready
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-3 text-xs text-slate-600">
            <span>
              Perlu membersihkan cache testing lokal atau kembali ke skenario demo awal?
            </span>
            <Button variant="outline" size="xs" onClick={handleResetDemo}>
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Reset Data Demo Lokal
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
