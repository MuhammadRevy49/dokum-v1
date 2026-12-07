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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { localRepository } from "@/lib/data/local-repository";
import { useDokumQuery, useDokumReady } from "@/lib/data/use-dokum-sync";
import { formatFullDateTime } from "@/lib/exif-parser";
import type { ActivityActionType, ActivityLog } from "@/lib/types";

const EMPTY_LOGS: ActivityLog[] = [];

function getActionMeta(type: ActivityActionType): {
  label: string;
  icon: typeof History;
  badgeClass: string;
} {
  switch (type) {
    case "CATEGORY_ON":
      return {
        label: "Kategori ON",
        icon: Radio,
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    case "CATEGORY_OFF":
      return {
        label: "Kategori OFF",
        icon: Radio,
        badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
      };
    case "BULK_UPLOAD":
      return {
        label: "Web Bulk Upload",
        icon: UploadCloud,
        badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
      };
    case "MOBILE_CAPTURE":
      return {
        label: "Kamera HP",
        icon: Smartphone,
        badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    case "TIME_SHIFT":
      return {
        label: "Retroactive Edit",
        icon: Clock,
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
      };
    case "BULK_MOVE":
      return {
        label: "Pindah Kategori",
        icon: FolderInput,
        badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
      };
    case "EVENT_CREATED":
      return {
        label: "Event Baru",
        icon: CalendarPlus,
        badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
      };
    default:
      return {
        label: "Sinkronisasi",
        icon: History,
        badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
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
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">
          Riwayat Aktivitas (Audit Trail)
        </h1>
        <p className="text-sm text-slate-500">
          Catatan kronologis aksi panitia, tombol Live On/Off, upload DSLR, dan kamera HP.
        </p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          { key: "ALL" as const, label: "Semua Aktivitas" },
          { key: "LIVE" as const, label: "Live On/Off" },
          { key: "UPLOAD" as const, label: "Upload & Kamera HP" },
          { key: "EDIT" as const, label: "Koreksi Waktu & Pindah" },
        ].map((tab) => (
          <Button
            key={tab.key}
            size="sm"
            variant={filterGroup === tab.key ? "default" : "outline"}
            onClick={() => setFilterGroup(tab.key)}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {!ready ? (
        <Card className="py-12 text-center text-sm text-slate-500">
          Memuat riwayat aktivitas...
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="py-12 text-center text-sm text-slate-500">
          Belum ada catatan aktivitas pada filter ini.
        </Card>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((log) => {
            const meta = getActionMeta(log.actionType);
            const Icon = meta.icon;

            return (
              <Card key={log.id} className="border-slate-200 bg-white">
                <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="outline" className={meta.badgeClass}>
                          {meta.label}
                        </Badge>
                        <Link
                          href={`/events/${log.eventId}`}
                          className="text-xs font-semibold text-[#4F46E5] hover:underline"
                        >
                          {log.eventTitle}
                        </Link>
                      </div>
                      <p className="text-sm text-slate-800">
                        <strong className="font-semibold">{log.userName}</strong>:{" "}
                        {log.description}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-slate-400">
                    {formatFullDateTime(log.createdAt)}
                  </span>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
