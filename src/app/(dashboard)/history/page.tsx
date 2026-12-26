"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarPlus,
  Clock,
  FolderInput,
  History,
  Radio,
  Smartphone,
  UploadCloud,
} from "lucide-react";
import { DokumLoading } from "@/components/common/DokumLoading";
import { Badge } from "@/components/ui/badge";
import { localRepository } from "@/lib/data/local-repository";
import { useDokumQuery, useDokumReady } from "@/lib/data/use-dokum-sync";
import { formatFullDateTime } from "@/lib/exif-parser";
import type { ActivityActionType, ActivityLog } from "@/lib/types";
import { cn } from "@/lib/utils";

const EMPTY_LOGS: ActivityLog[] = [];

function getActionMeta(type: ActivityActionType): {
  label: string;
  icon: typeof History;
  badgeClass: string;
  iconBgClass: string;
} {
  switch (type) {
    case "CATEGORY_ON":
      return {
        label: "Kategori ON",
        icon: Radio,
        badgeClass:
          "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        iconBgClass: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
      };
    case "CATEGORY_OFF":
      return {
        label: "Kategori OFF",
        icon: Radio,
        badgeClass: "border-border bg-muted text-muted-foreground",
        iconBgClass: "bg-muted text-muted-foreground",
      };
    case "BULK_UPLOAD":
      return {
        label: "Web Bulk Upload",
        icon: UploadCloud,
        badgeClass:
          "border-[#0475B1]/30 bg-[#0475B1]/10 text-[#0475B1] dark:text-[#2EBEF0]",
        iconBgClass:
          "bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]",
      };
    case "MOBILE_CAPTURE":
      return {
        label: "Kamera HP",
        icon: Smartphone,
        badgeClass:
          "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        iconBgClass: "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400",
      };
    case "TIME_SHIFT":
      return {
        label: "Retroactive Edit",
        icon: Clock,
        badgeClass:
          "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        iconBgClass: "bg-amber-500/12 text-amber-600 dark:text-amber-400",
      };
    case "BULK_MOVE":
      return {
        label: "Pindah Kategori",
        icon: FolderInput,
        badgeClass:
          "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
        iconBgClass: "bg-sky-500/12 text-sky-600 dark:text-sky-400",
      };
    case "EVENT_CREATED":
      return {
        label: "Acara Baru",
        icon: CalendarPlus,
        badgeClass:
          "border-[#0475B1]/30 bg-[#0475B1]/10 text-[#0475B1] dark:text-[#2EBEF0]",
        iconBgClass:
          "bg-gradient-to-br from-[#0475B1]/15 to-[#2EBEF0]/20 text-[#0475B1] dark:text-[#2EBEF0]",
      };
    default:
      return {
        label: "Sinkronisasi",
        icon: History,
        badgeClass: "border-border bg-muted text-muted-foreground",
        iconBgClass: "bg-muted text-muted-foreground",
      };
  }
}

export default function HistoryPage() {
  const ready = useDokumReady();
  const [filterGroup, setFilterGroup] = useState<"ALL" | "LIVE" | "UPLOAD" | "EDIT">(
    "ALL"
  );

  const logs = useDokumQuery<ActivityLog[]>(
    () => localRepository.getActivityLogs(),
    EMPTY_LOGS
  );

  const filtered = useMemo(() => {
    return logs.filter((log) => {
      if (filterGroup === "LIVE") {
        return log.actionType === "CATEGORY_ON" || log.actionType === "CATEGORY_OFF";
      }
      if (filterGroup === "UPLOAD") {
        return (
          log.actionType === "BULK_UPLOAD" || log.actionType === "MOBILE_CAPTURE"
        );
      }
      if (filterGroup === "EDIT") {
        return log.actionType === "TIME_SHIFT" || log.actionType === "BULK_MOVE";
      }
      return true;
    });
  }, [filterGroup, logs]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-[26px]">
            Aktifitas Tim
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Catatan kronologis tombol Live On/Off, upload DSLR, kamera HP, dan pemindahan
            kategori.
          </p>
        </div>

        <span className="text-xs font-medium text-muted-foreground">
          {ready ? `${filtered.length} catatan aktifitas` : ""}
        </span>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "ALL" as const, label: "Semua Aktifitas" },
          { key: "LIVE" as const, label: "Live On/Off" },
          { key: "UPLOAD" as const, label: "Upload & Kamera HP" },
          { key: "EDIT" as const, label: "Koreksi Waktu & Pindah" },
        ].map((tab) => {
          const active = filterGroup === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilterGroup(tab.key)}
              className={cn(
                "h-9 cursor-pointer rounded-full px-4 text-xs font-semibold transition-all",
                active
                  ? "bg-dokum-gradient text-white shadow-xs"
                  : "border border-border bg-card text-muted-foreground hover:text-foreground"
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {!ready ? (
        <DokumLoading label="Memuat riwayat aktifitas..." />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card py-14 text-center text-sm text-muted-foreground">
          Belum ada catatan aktifitas pada filter ini.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((log) => {
            const meta = getActionMeta(log.actionType);
            const Icon = meta.icon;

            return (
              <div
                key={log.id}
                className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-all hover:shadow-xs sm:flex-row sm:items-center sm:justify-between sm:px-5"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <span
                    className={cn(
                      "mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                      meta.iconBgClass
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="outline" className={cn("text-[11px]", meta.badgeClass)}>
                        {meta.label}
                      </Badge>
                      <Link
                        href={`/events/${log.eventId}`}
                        className="truncate text-xs font-semibold text-[#0475B1] hover:underline dark:text-[#2EBEF0]"
                      >
                        {log.eventTitle}
                      </Link>
                    </div>
                    <p className="text-sm text-foreground">
                      <strong className="font-semibold">{log.userName}</strong>{" "}
                      <span className="text-muted-foreground">— {log.description}</span>
                    </p>
                  </div>
                </div>
                <span className="shrink-0 tabular-nums text-xs text-muted-foreground sm:text-right">
                  {formatFullDateTime(log.createdAt)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
