import { NextResponse } from "next/server";
import {
  recalculateMediaCategories,
  type RecalculateMode,
} from "@/lib/session-matcher";
import type { EventCategory, MediaFile } from "@/lib/types";

interface RecalculateRequestBody {
  eventId?: string;
  targetCategoryId?: string;
  mode?: RecalculateMode;
  categories?: EventCategory[];
  mediaFiles?: MediaFile[];
}

export async function POST(request: Request) {
  let body: RecalculateRequestBody;
  try {
    body = (await request.json()) as RecalculateRequestBody;
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  if (!body.eventId) {
    return NextResponse.json({ error: "eventId wajib diisi." }, { status: 400 });
  }

  const categories = Array.isArray(body.categories) ? body.categories : [];
  const mediaFiles = Array.isArray(body.mediaFiles) ? body.mediaFiles : [];

  const result = recalculateMediaCategories(mediaFiles, categories, {
    targetCategoryId: body.targetCategoryId,
    mode: body.mode ?? "target-range",
  });

  return NextResponse.json({
    eventId: body.eventId,
    movedCount: result.movedCount,
    uncategorizedCount: result.uncategorizedCount,
    updatedMedia: result.updatedMedia,
  });
}
