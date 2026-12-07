import { NextResponse } from "next/server";
import { isR2Configured } from "@/lib/storage/r2-presigned";

interface PresignedRequestBody {
  eventId?: string;
  fileName?: string;
  contentType?: string;
}

export async function POST(request: Request) {
  let body: PresignedRequestBody;
  try {
    body = (await request.json()) as PresignedRequestBody;
  } catch {
    return NextResponse.json({ error: "Payload JSON tidak valid." }, { status: 400 });
  }

  const eventId = body.eventId?.trim();
  const fileName = body.fileName?.trim();
  const contentType = body.contentType?.trim() || "application/octet-stream";

  if (!eventId || !fileName) {
    return NextResponse.json(
      { error: "eventId dan fileName wajib diisi." },
      { status: 400 }
    );
  }

  const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, "_");
  const objectKey = `events/${eventId}/${crypto.randomUUID()}-${safeName}`;

  if (!isR2Configured()) {
    return NextResponse.json({
      mode: "local",
      uploadUrl: "",
      objectKey: `local/${objectKey}`,
      publicUrl: "",
      contentType,
    });
  }

  // Note: When connecting Cloudflare R2 later, install `@aws-sdk/client-s3` and
  // `@aws-sdk/s3-request-presigner`, sign a PutObjectCommand for `objectKey`,
  // and return `mode: "r2"` with the signed `uploadUrl` and `publicUrl`.
  return NextResponse.json(
    {
      error:
        "Variabel R2 terdeteksi tetapi SDK @aws-sdk/client-s3 belum dipasang pada handler ini.",
    },
    { status: 501 }
  );
}
