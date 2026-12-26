"use client";

import { Clock, Images, Power, Radio, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
    <div
      className={cn(
        "flex flex-col gap-4 rounded-2xl border p-4 transition-all sm:flex-row sm:items-center sm:justify-between sm:px-5",
        isOn
          ? "border-emerald-500/60 bg-emerald-500/10 shadow-xs"
          : "border-border bg-card"
      )}
    >
      <div className="space-y-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="tabular-nums text-xs text-muted-foreground">#{index + 1}</span>
          <h3 className="font-heading text-base font-bold text-foreground">
            {category.name}
          </h3>
          {isOn ? (
            <Badge className="gap-1 bg-emerald-500 text-white hover:bg-emerald-500">
              <Radio className="h-3 w-3 animate-pulse" />
              ON (Kamera HP Aktif)
            </Badge>
          ) : (
            <Badge variant="outline" className="text-muted-foreground">
              OFF
            </Badge>
          )}
          <Badge variant="secondary" className="gap-1 text-xs">
            <Images className="h-3 w-3" />
            {mediaCount} file
          </Badge>
        </div>

        <div className="flex items-center gap-1.5 tabular-nums text-xs text-muted-foreground">
          <Clock className="h-3.5 w-3.5 shrink-0" />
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

      <div className="flex items-center gap-2 shrink-0">
        <Button
          type="button"
          size="sm"
          variant={isOn ? "destructive" : "default"}
          onClick={() => onToggle(category, !isOn)}
          className={cn(
            "h-9 min-w-[144px] gap-1.5 rounded-full font-semibold",
            !isOn && "bg-emerald-600 text-white hover:bg-emerald-700"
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
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
