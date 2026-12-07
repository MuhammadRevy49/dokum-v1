"use client";

import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FolderOpen,
  Images,
  Layers,
  Radio,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import type { DokumEvent, EventCategory, MediaFile } from "@/lib/types";
import { cn } from "@/lib/utils";

interface EventCardProps {
  event: DokumEvent;
  categories: EventCategory[];
  media: MediaFile[];
  onToggleStatus?: (event: DokumEvent) => void;
  onDelete?: (event: DokumEvent) => void;
}

export function EventCard({
  event,
  categories,
  media,
  onToggleStatus,
  onDelete,
}: EventCardProps) {
  const activeCategory = categories.find((c) => c.isActive);
  const uncategorizedCount = media.filter((m) => m.categoryId === null).length;

  return (
    <Card className="flex flex-col overflow-hidden border-slate-200 bg-white transition-shadow hover:shadow-md">
      {/* 16:9 Thumbnail */}
      <Link
        href={`/events/${event.id}`}
        className="relative block aspect-video w-full overflow-hidden bg-slate-900"
      >
        {event.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.thumbnailUrl}
            alt={event.title}
            className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
          />
        ) : null}

        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <Badge
            className={cn(
              "text-[11px]",
              event.status === "ACTIVE"
                ? "bg-white/95 text-slate-900 hover:bg-white"
                : "bg-slate-800/90 text-slate-200 hover:bg-slate-800"
            )}
          >
            {event.status === "ACTIVE" ? "Aktif" : "Selesai"}
          </Badge>

          <Badge
            className={cn(
              "gap-1 text-[11px]",
              event.rundownMode === "LIVE_TOGGLE"
                ? "bg-[#10B981] text-white hover:bg-[#10B981]"
                : "bg-[#4F46E5] text-white hover:bg-[#4F46E5]"
            )}
          >
            {event.rundownMode === "LIVE_TOGGLE" ? (
              <>
                <Radio className="h-3 w-3" />
                Live Toggle
              </>
            ) : (
              <>
                <Clock className="h-3 w-3" />
                Terjadwal
              </>
            )}
          </Badge>
        </div>

        {activeCategory && (
          <div className="absolute bottom-2.5 left-3 right-3 flex items-center gap-1.5 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
            <span className="h-2 w-2 rounded-full bg-[#10B981] animate-pulse" />
            <span className="truncate">LIVE: {activeCategory.name}</span>
          </div>
        )}
      </Link>

      <CardContent className="flex-1 space-y-3 p-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Calendar className="h-3.5 w-3.5" />
            <span>{event.eventDate}</span>
            <span>•</span>
            <code className="font-mono font-semibold text-slate-700">
              {event.inviteCode}
            </code>
          </div>
          <Link href={`/events/${event.id}`}>
            <h3 className="line-clamp-1 font-heading text-base font-bold text-slate-900 hover:text-[#4F46E5]">
              {event.title}
            </h3>
          </Link>
          {event.description && (
            <p className="line-clamp-2 text-xs text-slate-500">{event.description}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-slate-400" />
            <span>{categories.length} Kategori</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Images className="h-3.5 w-3.5 text-slate-400" />
            <span>{media.length} Media</span>
          </div>
        </div>

        {uncategorizedCount > 0 && (
          <p className="text-[11px] font-medium text-amber-600">
            {uncategorizedCount} file di folder Uncategorized
          </p>
        )}
      </CardContent>

      <CardFooter className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 bg-slate-50/50 px-4 py-3">
        <Link href={`/events/${event.id}`} className="flex-1">
          <Button size="sm" className="w-full gap-1.5">
            <FolderOpen className="h-3.5 w-3.5" />
            Galeri
          </Button>
        </Link>
        <Link href={`/events/${event.id}/rundown`}>
          <Button variant="outline" size="sm">
            {event.rundownMode === "LIVE_TOGGLE" ? "Kontrol Live" : "Rundown"}
          </Button>
        </Link>
        <Link href={`/join/${event.inviteCode}`} target="_blank">
          <Button variant="ghost" size="icon-sm" title="Buka Portal Fotografer">
            <ExternalLink className="h-4 w-4 text-slate-500" />
          </Button>
        </Link>
        {onToggleStatus && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onToggleStatus(event)}
            title={
              event.status === "ACTIVE" ? "Tandai Selesai" : "Aktifkan Kembali"
            }
          >
            <CheckCircle2
              className={cn(
                "h-4 w-4",
                event.status === "COMPLETED" ? "text-[#10B981]" : "text-slate-400"
              )}
            />
          </Button>
        )}
        {onDelete && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => onDelete(event)}
            title="Hapus Event"
            className="text-slate-400 hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
