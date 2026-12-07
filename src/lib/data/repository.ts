import type {
  ActivityLog,
  DokumEvent,
  EventCategory,
  EventStatus,
  MediaFile,
  MediaFileType,
  MediaSourceDevice,
  RecalculateResult,
  RundownMode,
  UserProfile,
} from "@/lib/types";
import type { RecalculateMode } from "@/lib/session-matcher";

export interface CreateCategorySeedInput {
  name: string;
  startTime?: string | null;
  endTime?: string | null;
}

export interface CreateEventInput {
  title: string;
  description?: string;
  thumbnailUrl?: string;
  eventDate: string;
  rundownMode: RundownMode;
  categories: CreateCategorySeedInput[];
}

export interface UpsertCategoryInput {
  id?: string;
  eventId: string;
  name: string;
  startTime: string | null;
  endTime: string | null;
  isActive?: boolean;
  orderIndex?: number;
}

export interface AddMediaInput {
  eventId: string;
  categoryId: string | null;
  uploaderId: string;
  uploaderName: string;
  fileName: string;
  fileType: MediaFileType;
  sourceDevice: MediaSourceDevice;
  fileUrl: string;
  thumbnailUrl: string;
  blobKey?: string;
  fileSize: number;
  mimeType: string;
  takenAt: string;
  exifSource: MediaFile["exifSource"];
}

/**
 * Repository contract tailored for Dokum MVP.
 * Implemented locally (localStorage + IndexedDB) and structured for direct migration
 * to Firebase (Auth + Firestore) & Cloudflare R2.
 */
export interface DokumRepository {
  getCurrentUser(): UserProfile | null;
  loginGoogleDemo(fullName?: string, email?: string): UserProfile;
  logout(): void;

  getEvents(): DokumEvent[];
  getEventById(eventId: string): DokumEvent | null;
  getEventByInviteCode(inviteCode: string): DokumEvent | null;
  createEvent(input: CreateEventInput): DokumEvent;
  updateEventStatus(eventId: string, status: EventStatus): DokumEvent | null;
  regenerateInviteCode(eventId: string): DokumEvent | null;
  deleteEvent(eventId: string): void;

  getCategories(eventId: string): EventCategory[];
  upsertCategory(input: UpsertCategoryInput): EventCategory;
  deleteCategory(categoryId: string): void;
  toggleCategoryLive(
    eventId: string,
    categoryId: string,
    turnOn: boolean
  ): EventCategory[];
  recalculateEventMedia(
    eventId: string,
    options?: { targetCategoryId?: string; mode?: RecalculateMode }
  ): RecalculateResult;

  getMediaFiles(eventId: string): MediaFile[];
  addMediaFiles(items: AddMediaInput[]): MediaFile[];
  bulkMoveMedia(mediaIds: string[], targetCategoryId: string | null): void;
  deleteMediaFiles(mediaIds: string[]): void;

  getActivityLogs(eventId?: string): ActivityLog[];

  resetDemoData(): void;
}
