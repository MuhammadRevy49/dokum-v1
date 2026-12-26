"use client";

import { useMemo, useState } from "react";
import { Clock, CheckSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { formatShortTime } from "@/lib/exif-parser";
import type { MediaFile } from "@/lib/types";

interface TimeRangeSliderProps {
  media: MediaFile[];
  onSelectRange: (mediaIds: string[]) => void;
}

export function TimeRangeSlider({ media, onSelectRange }: TimeRangeSliderProps) {
  const bounds = useMemo(() => {
    if (media.length === 0) return null;
    const times = media
      .map((m) => new Date(m.takenAt).getTime())
      .filter((t) => !Number.isNaN(t));
    if (times.length === 0) return null;
    const min = Math.min(...times);
    const max = Math.max(...times);
    return { min, max: max === min ? min + 60_000 : max };
  }, [media]);

  const [rangePercent, setRangePercent] = useState<[number, number]>([0, 100]);

  if (!bounds) return null;

  const span = bounds.max - bounds.min;
  const startMs = bounds.min + Math.round((rangePercent[0] / 100) * span);
  const endMs = bounds.min + Math.round((rangePercent[1] / 100) * span);

  const matchingIds = media
    .filter((m) => {
      const t = new Date(m.takenAt).getTime();
      return t >= startMs && t <= endMs;
    })
    .map((m) => m.id);

  return (
    <div className="space-y-2.5 rounded-2xl border border-border bg-card p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1.5 font-semibold text-foreground">
          <Clock className="h-3.5 w-3.5 text-[#0475B1] dark:text-[#2EBEF0]" />
          <span>Time-Range Slider (Seleksi Cepat Berdasarkan Jam)</span>
        </div>
        <div className="tabular-nums text-muted-foreground">
          {formatShortTime(new Date(startMs).toISOString())} —{" "}
          {formatShortTime(new Date(endMs).toISOString())} ({matchingIds.length} foto)
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1 px-1">
          <Slider
            min={0}
            max={100}
            step={1}
            value={rangePercent}
            onValueChange={(val) => {
              if (Array.isArray(val) && val.length === 2) {
                setRangePercent([val[0], val[1]]);
              }
            }}
          />
        </div>
        <Button
          size="xs"
          variant="secondary"
          onClick={() => onSelectRange(matchingIds)}
          disabled={matchingIds.length === 0}
          className="h-8 shrink-0 rounded-full px-3.5"
        >
          <CheckSquare className="mr-1.5 h-3.5 w-3.5" />
          Pilih {matchingIds.length} Foto di Rentang Ini
        </Button>
      </div>
    </div>
  );
}
