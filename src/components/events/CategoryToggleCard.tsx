"use client";

import { Clock, Images, Power, Radio, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatShortTime } from "@/lib/exif-parser";
import type { EventCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CategoryToggleCardProps {
  category: EventCategory;
  index: number;
  mediaCount: number;
  onToggle: (category: EventCategory, turnOn: boolean) => void;
  onDelete?: (category: EventCategory) => void;
}

export function CategoryToggleCard({
  category,
  index,
  mediaCount,
  onToggle,
  onDelete,
}: CategoryToggleCardProps) {
  const isOn = category.isActive;

  return (
    <Card
      className={cn(
        "border transition-all",
        isOn
          ? "border-[#10B981] bg-emerald-50/60 shadow-sm"
          : "border-slate-200 bg-white"
      )}
    >
      <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs text-slate-400">#{index + 1}</span>
            <h3 className="font-heading text-base font-bold text-slate-900">
              {category.name}
            </h3>
            {isOn ? (
              <Badge className="gap-1 bg-[#10B981] text-white hover:bg-[#10B981]">
                <Radio className="h-3 w-3 animate-pulse" />
                ON (Kamera HP Aktif)
              </Badge>
            ) : (
              <Badge variant="outline" className="text-slate-500">
                OFF
              </Badge>
            )}
            <Badge variant="secondary" className="gap-1 text-xs">
              <Images className="h-3 w-3" />
              {mediaCount} file
            </Badge>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" />
            {category.startTime ? (
              <span>
                Mulai {formatShortTime(category.startTime)}
                {category.endTime
                  ? ` — Selesai ${formatShortTime(category.endTime)} WIB`
                  : " — Sedang berjalan"}
              </span>
            ) : (
              <span>Belum pernah dinyalakan (klik ON saat sesi mulai)</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant={isOn ? "destructive" : "default"}
            onClick={() => onToggle(category, !isOn)}
            className={cn(
              "min-w-[140px] gap-1.5",
              !isOn && "bg-[#10B981] text-white hover:bg-emerald-600"
            )}
          >
            <Power className="h-4 w-4" />
            {isOn ? "Matikan (OFF)" : "Nyalakan (ON)"}
          </Button>

          {onDelete && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => onDelete(category)}
              disabled={isOn}
              title={isOn ? "Matikan sesi sebelum menghapus" : "Hapus kategori"}
              className="text-slate-400 hover:text-destructive"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
