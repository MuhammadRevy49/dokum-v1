import type { EventCategory, MediaFile, RecalculateResult } from "@/lib/types";

/**
 * Match a photo/video capture timestamp against an event's categories.
 * Categories without recorded/scheduled `startTime` or `endTime` are skipped.
 * Returns `null` when the timestamp falls outside all category windows ("Uncategorized").
 */
export function matchTimestampToCategory(
  takenAtIso: string,
  categories: EventCategory[]
): EventCategory | null {
  const takenMs = new Date(takenAtIso).getTime();
  if (Number.isNaN(takenMs) || categories.length === 0) return null;

  const sorted = [...categories].sort((a, b) => a.orderIndex - b.orderIndex);

  const candidates = sorted.filter((cat) => {
    if (!cat.startTime || !cat.endTime) return false;
    const startMs = new Date(cat.startTime).getTime();
    const endMs = new Date(cat.endTime).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) return false;
    return takenMs >= startMs && takenMs <= endMs;
  });

  if (candidates.length === 0) return null;
  const activeMatch = candidates.find((c) => c.isActive);
  return activeMatch ?? candidates[0];
}

export type RecalculateMode = "target-range" | "all-categories";

/**
 * Retroactive Time Edit (Time-Boundary Shifting):
 * - `target-range`: moves all media files whose `takenAt` falls in `targetCategory`
 *   to that category, and re-matches files that left its range.
 * - `all-categories`: recalculates all event media against every category window.
 */
export function recalculateMediaCategories(
  mediaFiles: MediaFile[],
  categories: EventCategory[],
  options?: {
    targetCategoryId?: string;
    mode?: RecalculateMode;
  }
): RecalculateResult {
  const mode = options?.mode ?? "all-categories";
  const targetCategory = options?.targetCategoryId
    ? categories.find((c) => c.id === options.targetCategoryId)
    : undefined;

  let movedCount = 0;
  let uncategorizedCount = 0;

  const updatedMedia = mediaFiles.map((item) => {
    let nextCategoryId: string | null = item.categoryId;

    if (
      mode === "target-range" &&
      targetCategory &&
      targetCategory.startTime &&
      targetCategory.endTime
    ) {
      const takenMs = new Date(item.takenAt).getTime();
      const startMs = new Date(targetCategory.startTime).getTime();
      const endMs = new Date(targetCategory.endTime).getTime();

      if (!Number.isNaN(takenMs) && takenMs >= startMs && takenMs <= endMs) {
        nextCategoryId = targetCategory.id;
      } else if (item.categoryId === targetCategory.id) {
        const fallback = matchTimestampToCategory(item.takenAt, categories);
        nextCategoryId = fallback ? fallback.id : null;
      }
    } else {
      const matched = matchTimestampToCategory(item.takenAt, categories);
      nextCategoryId = matched ? matched.id : null;
    }

    if (nextCategoryId !== item.categoryId) {
      movedCount += 1;
    }
    if (nextCategoryId === null) {
      uncategorizedCount += 1;
    }

    return nextCategoryId === item.categoryId
      ? item
      : { ...item, categoryId: nextCategoryId };
  });

  return {
    movedCount,
    uncategorizedCount,
    updatedMedia,
  };
}

/**
 * Count how many media files would shift if a category's time range changes.
 */
export function previewCategoryTimeShiftImpact(
  mediaFiles: MediaFile[],
  categories: EventCategory[],
  updatedCategory: EventCategory
): { incoming: number; outgoing: number } {
  if (!updatedCategory.startTime || !updatedCategory.endTime) {
    return { incoming: 0, outgoing: 0 };
  }

  const nextCategories = categories.map((c) =>
    c.id === updatedCategory.id ? updatedCategory : c
  );
  const startMs = new Date(updatedCategory.startTime).getTime();
  const endMs = new Date(updatedCategory.endTime).getTime();

  let incoming = 0;
  let outgoing = 0;

  for (const item of mediaFiles) {
    const takenMs = new Date(item.takenAt).getTime();
    if (Number.isNaN(takenMs)) continue;

    const inUpdatedRange = takenMs >= startMs && takenMs <= endMs;
    if (inUpdatedRange && item.categoryId !== updatedCategory.id) {
      incoming += 1;
    } else if (!inUpdatedRange && item.categoryId === updatedCategory.id) {
      const fallback = matchTimestampToCategory(item.takenAt, nextCategories);
      if (fallback?.id !== updatedCategory.id) {
        outgoing += 1;
      }
    }
  }

  return { incoming, outgoing };
}
