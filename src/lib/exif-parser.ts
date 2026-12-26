import exifr from "exifr";
import type { ExifExtractionResult, ExifSource } from "@/lib/types";

const FILENAME_TIMESTAMP_PATTERNS: RegExp[] = [
  // WhatsApp / ISO-like: "WhatsApp Image 2026-12-07 at 09.15.00.jpeg" or "2026-12-07_09-15-00.jpg"
  /(?:^|[^\d])(20\d{2})[-_.](\d{2})[-_.](\d{2})(?:\s+at\s+|[\sT_-]+)(\d{2})[:._-](\d{2})[:._-](\d{2})(?:[^\d]|$)/i,
  // Android / Pixel / Screenshot: "IMG_20261207_091500.jpg", "PXL_20261207_091500123.jpg", "Screenshot_20261207-091500.png"
  /(?:^|[^\d])(20\d{2})(\d{2})(\d{2})[_-](\d{2})(\d{2})(\d{2})(?:\d{0,3})(?:[^\d]|$)/,
];

/**
 * Parse a local capture timestamp from common camera, phone, screenshot, or WhatsApp filenames.
 */
export function parseTimestampFromFilename(fileName: string): Date | null {
  for (const pattern of FILENAME_TIMESTAMP_PATTERNS) {
    const match = fileName.match(pattern);
    if (!match) continue;

    const [, yStr, mStr, dStr, hStr, minStr, sStr] = match;
    const year = Number(yStr);
    const month = Number(mStr);
    const day = Number(dStr);
    const hour = Number(hStr);
    const minute = Number(minStr);
    const second = Number(sStr);

    if (
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > 31 ||
      hour > 23 ||
      minute > 59 ||
      second > 59
    ) {
      continue;
    }

    const candidate = new Date(year, month - 1, day, hour, minute, second, 0);
    if (
      !Number.isNaN(candidate.getTime()) &&
      candidate.getFullYear() === year &&
      candidate.getMonth() === month - 1 &&
      candidate.getDate() === day
    ) {
      return candidate;
    }
  }
  return null;
}

export function formatExifSourceLabel(source: ExifSource): string {
  switch (source) {
    case "exif":
      return "EXIF";
    case "filename":
      return "Nama File";
    case "lastModified":
      return "Fallback";
    case "manual":
      return "Manual";
  }
}

/**
 * Extract original capture timestamp directly in the browser via `exifr`.
 * Fallback order: EXIF -> filename timestamp -> `file.lastModified`.
 */
export async function extractTakenAt(file: File): Promise<ExifExtractionResult> {
  try {
    if (file.type.startsWith("image/") || /\.(jpe?g|heic|heif|tiff?|webp|png)$/i.test(file.name)) {
      const metadata = await exifr.parse(file, {
        pick: ["DateTimeOriginal", "CreateDate", "ModifyDate"],
      });

      const rawDate =
        metadata?.DateTimeOriginal ?? metadata?.CreateDate ?? metadata?.ModifyDate;

      if (rawDate instanceof Date && !Number.isNaN(rawDate.getTime())) {
        return {
          takenAt: rawDate,
          takenAtIso: rawDate.toISOString(),
          source: "exif",
        };
      }

      if (typeof rawDate === "string") {
        const parsed = new Date(rawDate);
        if (!Number.isNaN(parsed.getTime())) {
          return {
            takenAt: parsed,
            takenAtIso: parsed.toISOString(),
            source: "exif",
          };
        }
      }
    }
  } catch {
    // Gracefully fall through to filename / lastModified fallbacks when EXIF parsing fails.
  }

  const fromFilename = parseTimestampFromFilename(file.name);
  if (fromFilename) {
    return {
      takenAt: fromFilename,
      takenAtIso: fromFilename.toISOString(),
      source: "filename",
    };
  }

  const fallbackMs = file.lastModified || Date.now();
  const fallbackDate = new Date(fallbackMs);
  return {
    takenAt: fallbackDate,
    takenAtIso: fallbackDate.toISOString(),
    source: "lastModified",
  };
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

export function formatIndoDate(dateStr: string): string {
  const parts = dateStr.split("-").map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return dateStr;
  const [year, month, day] = parts;
  const monthLabel = INDO_MONTHS[month - 1] ?? String(month);
  return `${day} ${monthLabel} ${year}`;
}

export function formatShortTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "--:--";
  return date.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function formatFullDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

/**
 * Format an ISO timestamp for `<input type="datetime-local">` in the user's local timezone.
 */
export function toDateTimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

export function fromDateTimeLocalValue(localValue: string): string {
  const parsed = new Date(localValue);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString();
  }
  return parsed.toISOString();
}
