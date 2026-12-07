export type ExifSource = "exif" | "filename" | "lastModified" | "manual";

export type RundownMode = "LIVE_TOGGLE" | "SCHEDULED_TIME";
export type EventStatus = "ACTIVE" | "COMPLETED";
export type MediaFileType = "IMAGE" | "VIDEO";
export type MediaSourceDevice = "MOBILE_CAMERA" | "WEB_BULK_UPLOAD";

export type ActivityActionType =
  | "EVENT_CREATED"
  | "CATEGORY_ON"
  | "CATEGORY_OFF"
  | "BULK_UPLOAD"
  | "MOBILE_CAPTURE"
  | "TIME_SHIFT"
  | "BULK_MOVE"
  | "CLOUD_SYNC";

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  avatarUrl?: string;
  role: "organizer" | "photographer";
  cloudMode: "LOCAL" | "FIREBASE_R2";
  updatedAt: string;
}

export interface DokumEvent {
  id: string;
  ownerId: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  eventDate: string; // YYYY-MM-DD
  rundownMode: RundownMode;
  status: EventStatus;
  inviteCode: string;
  createdAt: string;
}

export interface EventCategory {
  id: string;
  eventId: string;
  name: string;
  startTime: string | null; // Nullable initially in LIVE_TOGGLE mode
  endTime: string | null;   // Nullable initially in LIVE_TOGGLE mode
  isActive: boolean;        // Used in LIVE_TOGGLE mode
  orderIndex: number;
}

export interface MediaFile {
  id: string;
  eventId: string;
  categoryId: string | null; // null => "Uncategorized"
  uploaderId: string;
  uploaderName: string;
  fileName: string;
  fileType: MediaFileType;
  sourceDevice: MediaSourceDevice;
  fileUrl: string;
  thumbnailUrl: string;
  blobKey?: string; // IndexedDB key in local mode; R2 object key in production
  fileSize: number;
  mimeType: string;
  takenAt: string; // ISO string
  exifSource: ExifSource;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  eventId: string;
  eventTitle: string;
  userId: string;
  userName: string;
  actionType: ActivityActionType;
  description: string;
  createdAt: string;
}

export interface ExifExtractionResult {
  takenAt: Date;
  takenAtIso: string;
  source: ExifSource;
}

export interface RecalculateResult {
  movedCount: number;
  uncategorizedCount: number;
  updatedMedia: MediaFile[];
}

export interface PresignedUploadResponse {
  mode: "local" | "r2";
  uploadUrl: string;
  objectKey: string;
  publicUrl: string;
}
