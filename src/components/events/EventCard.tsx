"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Film,
  Folder,
  Image as ImageIcon,
  MoreVertical,
  Pencil,
  Radio,
  Share2,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { DokumEvent, EventCategory, MediaFile } from "@/lib/types";
import { cn } from "@/lib/utils";

interface EventCardProps {
  event: DokumEvent;
  categories: EventCategory[];
  media: MediaFile[];
  variant?: "grid" | "row";
  onShare?: (event: DokumEvent) => void;
  onToggleStatus?: (event: DokumEvent) => void;
  onDelete?: (event: DokumEvent) => void;
}

const INDO_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

function formatIndoDate(dateStr: string): string {
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [year, month, day] = parts;
  const monthLabel = INDO_MONTHS[month - 1] ?? String(month);
  return `${day} ${monthLabel} ${year}`;
}

export function EventCard({
  event,
  categories,
  media,
  variant = "grid",
  onShare,
  onToggleStatus,
  onDelete,
}: EventCardProps) {
  const router = useRouter();
  const activeCategory = categories.find((c) => c.isActive);
  const photoCount = media.filter((m) => m.fileType === "IMAGE").length;
  const videoCount = media.filter((m) => m.fileType === "VIDEO").length;
  const dateLabel = formatIndoDate(event.eventDate);

  const handleShareClick = async () => {
    const url = `${window.location.origin}/join/${event.inviteCode}`;
    await navigator.clipboard.writeText(url).catch(() => null);
    onShare?.(event);
  };

  const renderMenu = (triggerClassName: string) => (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Menu opsi ${event.title}`}
        className={triggerClassName}
      >
        <MoreVertical className="h-4 w-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44 rounded-xl p-1.5 shadow-lg">
        <DropdownMenuItem
          onClick={() => void handleShareClick()}
          className="cursor-pointer rounded-lg px-2.5 py-2 text-sm font-medium"
        >
          <Share2 className="h-4 w-4 text-muted-foreground" />
          Bagikan
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => router.push(`/events/${event.id}/rundown`)}
          className="cursor-pointer rounded-lg px-2.5 py-2 text-sm font-medium"
        >
          <Pencil className="h-4 w-4 text-muted-foreground" />
          Ubah
        </DropdownMenuItem>
        {onToggleStatus && (
          <DropdownMenuItem
            onClick={() => onToggleStatus(event)}
            className="cursor-pointer rounded-lg px-2.5 py-2 text-sm font-medium"
          >
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
            {event.status === "ACTIVE" ? "Tandai Selesai" : "Aktifkan Lagi"}
          </DropdownMenuItem>
        )}
        {onDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onClick={() => onDelete(event)}
              className="cursor-pointer rounded-lg px-2.5 py-2 text-sm font-medium"
            >
              <Trash2 className="h-4 w-4" />
              Hapus Acara
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  const renderMetadata = (wide = false) => (
    <div
      className={cn(
        "grid grid-cols-2 gap-y-2 text-xs text-muted-foreground",
        wide ? "gap-x-8 sm:gap-x-10" : "gap-x-5"
      )}
    >
      <div className="flex items-center gap-2 min-w-0">
        <Calendar className="h-3.5 w-3.5 shrink-0 opacity-75" />
        <span className="truncate">{dateLabel}</span>
      </div>
      <div className="flex items-center gap-2 min-w-0">
        <Folder className="h-3.5 w-3.5 shrink-0 opacity-75" />
        <span className="truncate">{categories.length} Kategori</span>
      </div>
      <div className="flex items-center gap-2 min-w-0">
        <ImageIcon className="h-3.5 w-3.5 shrink-0 opacity-75" />
        <span className="truncate">{photoCount} Foto</span>
      </div>
      <div className="flex items-center gap-2 min-w-0">
        <Film className="h-3.5 w-3.5 shrink-0 opacity-75" />
        <span className="truncate">{videoCount} Video</span>
      </div>
    </div>
  );

  if (variant === "row") {
    return (
      <article className="group rounded-2xl border border-border bg-card p-4 sm:p-5 transition-all duration-200 hover:shadow-md dark:hover:border-white/15">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-stretch sm:gap-6">
          {/* Left Cover Thumbnail */}
          <Link
            href={`/events/${event.id}`}
            className="relative block aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:w-64 md:w-72"
          >
            {event.thumbnailUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={event.thumbnailUrl}
                alt={event.title}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            )}

            <div className="absolute left-2.5 top-2.5 flex flex-wrap items-center gap-1.5">
              <Badge
                className={cn(
                  "border-0 text-[10px] font-semibold shadow-xs backdrop-blur-sm",
                  event.rundownMode === "LIVE_TOGGLE"
                    ? "bg-emerald-500/90 text-white"
                    : "bg-black/55 text-white"
                )}
              >
                {event.rundownMode === "LIVE_TOGGLE" ? (
                  <>
                    <Radio className="mr-1 h-2.5 w-2.5" />
                    Live
                  </>
                ) : (
                  <>
                    <Clock className="mr-1 h-2.5 w-2.5" />
                    Terjadwal
                  </>
                )}
              </Badge>
              {event.status === "COMPLETED" && (
                <Badge className="border-0 bg-zinc-900/80 text-[10px] text-zinc-200">
                  Selesai
                </Badge>
              )}
            </div>

            {activeCategory && (
              <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center gap-1.5 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-pulse" />
                <span className="truncate">LIVE: {activeCategory.name}</span>
              </div>
            )}
          </Link>

          {/* Right Content */}
          <div className="flex min-w-0 flex-1 flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <Link href={`/events/${event.id}`}>
                  <h3 className="truncate font-heading text-lg font-bold text-foreground transition-colors hover:text-primary dark:hover:text-[#22D3EE]">
                    {event.title}
                  </h3>
                </Link>
                {event.description && (
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {event.description}
                  </p>
                )}
              </div>

              {renderMenu(
                "flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground outline-none"
              )}
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              {renderMetadata(true)}

              <Link href={`/events/${event.id}`} className="shrink-0">
                <Button className="h-10 w-full rounded-xl px-6 text-sm font-semibold sm:w-auto">
                  Lihat Acara
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:shadow-md dark:hover:border-white/15">
      {/* Top 16:9 Cover Image */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-muted">
        <Link href={`/events/${event.id}`} className="block h-full w-full">
          {event.thumbnailUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={event.thumbnailUrl}
              alt={event.title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          )}
        </Link>

        {/* Subtle Mode / Status Tag on Top Left */}
        <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          <Badge
            className={cn(
              "border-0 text-[10px] font-semibold shadow-xs backdrop-blur-sm",
              event.rundownMode === "LIVE_TOGGLE"
                ? "bg-emerald-500/90 text-white"
                : "bg-black/55 text-white"
            )}
          >
            {event.rundownMode === "LIVE_TOGGLE" ? (
              <>
                <Radio className="mr-1 h-2.5 w-2.5" />
                Live Toggle
              </>
            ) : (
              <>
                <Clock className="mr-1 h-2.5 w-2.5" />
                Terjadwal
              </>
            )}
          </Badge>
          {event.status === "COMPLETED" && (
            <Badge className="border-0 bg-zinc-900/80 text-[10px] text-zinc-200">
              Selesai
            </Badge>
          )}
        </div>

        {/* Top-Right Three-Dots Menu */}
        {renderMenu(
          "absolute right-3 top-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors hover:bg-black/70 outline-none"
        )}

        {/* Active Live Banner */}
        {activeCategory && (
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-center gap-1.5 rounded-lg bg-black/70 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-xs">
            <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-pulse" />
            <span className="truncate">LIVE: {activeCategory.name}</span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between gap-4 p-5">
        <div className="space-y-1">
          <Link href={`/events/${event.id}`}>
            <h3 className="line-clamp-1 font-heading text-lg font-bold text-foreground transition-colors hover:text-primary dark:hover:text-[#22D3EE]">
              {event.title}
            </h3>
          </Link>
          {event.description ? (
            <p className="line-clamp-1 text-sm text-muted-foreground">
              {event.description}
            </p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Kode Undangan: {event.inviteCode}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          {renderMetadata(false)}

          <Link href={`/events/${event.id}`} className="shrink-0">
            <Button className="h-10 w-full rounded-xl px-5 text-sm font-semibold sm:w-auto">
              Lihat Acara
            </Button>
          </Link>
        </div>
      </div>
    </article>
  );
}
