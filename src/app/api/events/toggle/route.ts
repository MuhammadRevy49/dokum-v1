import { NextResponse } from "next/server";

interface ToggleRequestBody {
  eventId?: string;
  categoryId?: string;
  turnOn?: boolean;
}

export async function POST(request: Request) {
  let body: ToggleRequestBody;
  try {
    body = (await request.json()) as ToggleRequestBody;
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  if (!body.eventId || !body.categoryId || typeof body.turnOn !== "boolean") {
    return NextResponse.json(
      { error: "eventId, categoryId, dan turnOn wajib diisi." },
      { status: 400 }
    );
  }

  // Note: When Firebase Admin / Firestore is connected later, update `event_categories`
  // (`isActive`, `startTime`, `endTime`) and append an `activity_logs` document here.
  return NextResponse.json({
    ok: true,
    eventId: body.eventId,
    categoryId: body.categoryId,
    turnOn: body.turnOn,
    recordedAt: new Date().toISOString(),
  });
}
