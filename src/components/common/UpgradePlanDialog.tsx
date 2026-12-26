"use client";

import Link from "next/link";
import { Check, Crown, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface UpgradePlanDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  showProfileLink?: boolean;
}

const PRO_FEATURES = [
  "Penyimpanan Cloud Cloudflare R2 berkecepatan tinggi",
  "Sinkronisasi multi-fotografer realtime antar perangkat",
  "Kapasitas arsip foto RAW & video 4K tanpa batas lokal",
];

export function UpgradePlanDialog({
  open,
  onOpenChange,
  showProfileLink = true,
}: UpgradePlanDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]">
            <Crown className="h-5 w-5" />
          </div>
          <DialogTitle className="font-heading text-lg font-bold pt-1">
            Paket Dokum Basic & Pro Cloud
          </DialogTitle>
          <DialogDescription>
            Saat ini workspace Anda berjalan di paket <strong>Basic (Mode Lokal)</strong>.
            Siap dihubungkan ke Firebase & Cloudflare R2 untuk kolaborasi tim skala besar.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5 rounded-xl border border-border bg-muted/40 p-3.5 text-xs">
          <p className="flex items-center gap-2 font-semibold text-foreground">
            <Sparkles className="h-3.5 w-3.5 text-[#0475B1] dark:text-[#2EBEF0]" />
            Keuntungan Upgrade ke Pro Cloud:
          </p>
          <ul className="space-y-1.5 text-muted-foreground">
            {PRO_FEATURES.map((feature) => (
              <li key={feature} className="flex items-start gap-2">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0475B1] dark:text-[#2EBEF0]" />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="rounded-full"
          >
            Tutup
          </Button>
          {showProfileLink && (
            <Link href="/profile" onClick={() => onOpenChange(false)}>
              <Button className="w-full rounded-full sm:w-auto">
                Cek Status Cloud di Profil
              </Button>
            </Link>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
