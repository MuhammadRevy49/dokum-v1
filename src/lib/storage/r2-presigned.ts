import type { PresignedUploadResponse } from "@/lib/types";

export interface R2StorageConfig {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicBaseUrl: string;
}

export function isR2Configured(): boolean {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET_NAME
  );
}

/**
 * Request a Presigned Upload URL from `/api/upload/presigned`.
 * In local mode, returns `mode: "local"` so the uploader persists blobs to IndexedDB.
 */
export async function requestPresignedUpload(params: {
  eventId: string;
  fileName: string;
  contentType: string;
}): Promise<PresignedUploadResponse> {
  const response = await fetch("/api/upload/presigned", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    throw new Error("Gagal meminta Presigned Upload URL.");
  }

  return response.json() as Promise<PresignedUploadResponse>;
}
