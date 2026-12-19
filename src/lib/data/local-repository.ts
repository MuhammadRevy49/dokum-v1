import type {
  ActivityActionType,
  ActivityLog,
  DokumEvent,
  EventCategory,
  EventStatus,
  MediaFile,
  RecalculateResult,
  UserProfile,
} from "@/lib/types";
import type {
  AddMediaInput,
  CreateEventInput,
  DokumRepository,
  UpsertCategoryInput,
} from "@/lib/data/repository";
import { createDemoSeedBundle, makeEventCoverSvg } from "@/lib/data/demo-seed";
import { recalculateMediaCategories, type RecalculateMode } from "@/lib/session-matcher";
import { clearAllLocalBlobs, deleteLocalBlobs } from "@/lib/storage/local-blob-store";

const STORAGE_KEY = "dokum_mvp_store_v2";
const USER_KEY = "dokum_mvp_user_v2";
export const DOKUM_SYNC_CHANNEL = "dokum_sync";

interface StoreState {
  events: DokumEvent[];
  categories: EventCategory[];
  mediaFiles: MediaFile[];
  activityLogs: ActivityLog[];
}

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function generateInviteCode(title: string): string {
  const clean = title
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);
  const suffix = Math.random().toString(36).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 4);
  return `${clean || "DOKUM"}${suffix}`;
}

function formatClock(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "--:--";
  return d.toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

function readState(): StoreState {
  if (typeof window === "undefined") {
    const seed = createDemoSeedBundle();
    return {
      events: seed.events,
      categories: seed.categories,
      mediaFiles: seed.mediaFiles,
      activityLogs: seed.activityLogs,
    };
  }

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = createDemoSeedBundle();
    const initialState: StoreState = {
      events: seed.events,
      categories: seed.categories,
      mediaFiles: seed.mediaFiles,
      activityLogs: seed.activityLogs,
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initialState));
    if (!window.localStorage.getItem(USER_KEY)) {
      window.localStorage.setItem(USER_KEY, JSON.stringify(seed.user));
    }
    return initialState;
  }

  try {
    const parsed = JSON.parse(raw) as StoreState;
    return {
      events: Array.isArray(parsed.events) ? parsed.events : [],
      categories: Array.isArray(parsed.categories) ? parsed.categories : [],
      mediaFiles: Array.isArray(parsed.mediaFiles) ? parsed.mediaFiles : [],
      activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
    };
  } catch {
    const seed = createDemoSeedBundle();
    return {
      events: seed.events,
      categories: seed.categories,
      mediaFiles: seed.mediaFiles,
      activityLogs: seed.activityLogs,
    };
  }
}

function writeState(state: StoreState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  broadcastSync();
}

export function broadcastSync(): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent("dokum-store-updated"));
  if ("BroadcastChannel" in window) {
    const channel = new BroadcastChannel(DOKUM_SYNC_CHANNEL);
    channel.postMessage({ type: "SYNC", at: Date.now() });
    channel.close();
  }
}

function createLogEntry(
  state: StoreState,
  params: {
    eventId: string;
    eventTitle: string;
    actionType: ActivityActionType;
    description: string;
    userName?: string;
  }
): ActivityLog {
  const currentUser = localRepository.getCurrentUser();
  return {
    id: generateId("log"),
    eventId: params.eventId,
    eventTitle: params.eventTitle,
    userId: currentUser?.id ?? "usr-demo-1",
    userName: params.userName ?? currentUser?.fullName ?? "Panitia Dokum",
    actionType: params.actionType,
    description: params.description,
    createdAt: new Date().toISOString(),
  };
}

export const localRepository: DokumRepository = {
  getCurrentUser(): UserProfile | null {
    if (typeof window === "undefined") return null;
    readState();
    const raw = window.localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as UserProfile;
    } catch {
      return null;
    }
  },

  loginGoogleDemo(fullName = "Andi Pratama", email = "andi.pratama@dokum.id"): UserProfile {
    const user: UserProfile = {
      id: generateId("usr"),
      fullName: fullName.trim() || "Andi Pratama",
      email: email.trim() || "andi.pratama@dokum.id",
      role: "organizer",
      cloudMode: "LOCAL",
      updatedAt: new Date().toISOString(),
    };
    if (typeof window !== "undefined") {
      window.localStorage.setItem(USER_KEY, JSON.stringify(user));
      broadcastSync();
    }
    return user;
  },

  logout(): void {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem(USER_KEY);
      broadcastSync();
    }
  },

  getEvents(): DokumEvent[] {
    return [...readState().events].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  getEventById(eventId: string): DokumEvent | null {
    return readState().events.find((e) => e.id === eventId) ?? null;
  },

  getEventByInviteCode(inviteCode: string): DokumEvent | null {
    const normalized = inviteCode.trim().toUpperCase();
    return (
      readState().events.find((e) => e.inviteCode.toUpperCase() === normalized) ?? null
    );
  },

  createEvent(input: CreateEventInput): DokumEvent {
    const state = readState();
    const user = this.getCurrentUser();
    const eventId = generateId("evt");
    const thumbnailUrl =
      input.thumbnailUrl ||
      makeEventCoverSvg({
        title: input.title.trim(),
        subtitle:
          input.rundownMode === "LIVE_TOGGLE"
            ? "Live Manual Toggle (On/Off)"
            : "Pre-Scheduled Rundown (EXIF)",
        accentFrom: input.rundownMode === "LIVE_TOGGLE" ? "#059669" : "#0891B2",
        accentTo: "#0F172A",
      });

    const newEvent: DokumEvent = {
      id: eventId,
      ownerId: user?.id ?? "usr-demo-1",
      title: input.title.trim(),
      description: input.description?.trim() || undefined,
      thumbnailUrl,
      eventDate: input.eventDate,
      rundownMode: input.rundownMode,
      status: "ACTIVE",
      inviteCode: generateInviteCode(input.title),
      createdAt: new Date().toISOString(),
    };

    const categories: EventCategory[] = input.categories
      .filter((c) => c.name.trim())
      .map((c, idx) => ({
        id: generateId("cat"),
        eventId,
        name: c.name.trim(),
        startTime: input.rundownMode === "SCHEDULED_TIME" ? c.startTime ?? null : null,
        endTime: input.rundownMode === "SCHEDULED_TIME" ? c.endTime ?? null : null,
        isActive: false,
        orderIndex: idx + 1,
      }));

    const log = createLogEntry(state, {
      eventId,
      eventTitle: newEvent.title,
      actionType: "EVENT_CREATED",
      description: `Membuat event "${newEvent.title}" (${
        newEvent.rundownMode === "LIVE_TOGGLE" ? "Live Toggle On/Off" : "Pre-Scheduled Time"
      }) dengan ${categories.length} kategori.`,
    });

    writeState({
      ...state,
      events: [newEvent, ...state.events],
      categories: [...state.categories, ...categories],
      activityLogs: [log, ...state.activityLogs],
    });
    return newEvent;
  },

  updateEventStatus(eventId: string, status: EventStatus): DokumEvent | null {
    const state = readState();
    let updated: DokumEvent | null = null;
    const events = state.events.map((e) => {
      if (e.id !== eventId) return e;
      updated = { ...e, status };
      return updated;
    });
    writeState({ ...state, events });
    return updated;
  },

  regenerateInviteCode(eventId: string): DokumEvent | null {
    const state = readState();
    let updated: DokumEvent | null = null;
    const events = state.events.map((evt) => {
      if (evt.id !== eventId) return evt;
      updated = { ...evt, inviteCode: generateInviteCode(evt.title) };
      return updated;
    });
    writeState({ ...state, events });
    return updated;
  },

  deleteEvent(eventId: string): void {
    const state = readState();
    const removedBlobs = state.mediaFiles
      .filter((m) => m.eventId === eventId && m.blobKey)
      .map((m) => m.blobKey as string);
    void deleteLocalBlobs(removedBlobs);

    writeState({
      events: state.events.filter((e) => e.id !== eventId),
      categories: state.categories.filter((c) => c.eventId !== eventId),
      mediaFiles: state.mediaFiles.filter((m) => m.eventId !== eventId),
      activityLogs: state.activityLogs.filter((l) => l.eventId !== eventId),
    });
  },

  getCategories(eventId: string): EventCategory[] {
    return readState()
      .categories.filter((c) => c.eventId === eventId)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  },

  upsertCategory(input: UpsertCategoryInput): EventCategory {
    const state = readState();
    const existing = input.id
      ? state.categories.find((c) => c.id === input.id)
      : undefined;

    if (existing) {
      const updated: EventCategory = {
        ...existing,
        name: input.name.trim(),
        startTime: input.startTime,
        endTime: input.endTime,
        isActive: input.isActive ?? existing.isActive,
        orderIndex: input.orderIndex ?? existing.orderIndex,
      };
      writeState({
        ...state,
        categories: state.categories.map((c) => (c.id === existing.id ? updated : c)),
      });
      return updated;
    }

    const eventCats = state.categories.filter((c) => c.eventId === input.eventId);
    const maxOrder = eventCats.reduce((acc, c) => Math.max(acc, c.orderIndex), 0);

    const created: EventCategory = {
      id: generateId("cat"),
      eventId: input.eventId,
      name: input.name.trim(),
      startTime: input.startTime,
      endTime: input.endTime,
      isActive: input.isActive ?? false,
      orderIndex: input.orderIndex ?? maxOrder + 1,
    };

    writeState({
      ...state,
      categories: [...state.categories, created],
    });
    return created;
  },

  deleteCategory(categoryId: string): void {
    const state = readState();
    writeState({
      ...state,
      categories: state.categories.filter((c) => c.id !== categoryId),
      mediaFiles: state.mediaFiles.map((m) =>
        m.categoryId === categoryId ? { ...m, categoryId: null } : m
      ),
    });
  },

  toggleCategoryLive(
    eventId: string,
    categoryId: string,
    turnOn: boolean
  ): EventCategory[] {
    const state = readState();
    const event = state.events.find((e) => e.id === eventId);
    const target = state.categories.find((c) => c.id === categoryId);
    if (!event || !target) return [];

    const nowIso = new Date().toISOString();
    const nextCategories = state.categories.map((c) => {
      if (c.eventId !== eventId) return c;
      if (c.id === categoryId) {
        if (turnOn) {
          return {
            ...c,
            isActive: true,
            startTime: nowIso,
            endTime: null,
          };
        }
        return {
          ...c,
          isActive: false,
          endTime: nowIso,
        };
      }
      // If turning on a new category, automatically close any currently active one
      if (turnOn && c.isActive) {
        return {
          ...c,
          isActive: false,
          endTime: nowIso,
        };
      }
      return c;
    });

    const log = createLogEntry(state, {
      eventId,
      eventTitle: event.title,
      actionType: turnOn ? "CATEGORY_ON" : "CATEGORY_OFF",
      description: turnOn
        ? `Menyalakan kategori "${target.name}" (ON) pada ${formatClock(nowIso)}.`
        : `Mematikan kategori "${target.name}" (OFF) pada ${formatClock(nowIso)}.`,
    });

    writeState({
      ...state,
      categories: nextCategories,
      activityLogs: [log, ...state.activityLogs],
    });

    return nextCategories
      .filter((c) => c.eventId === eventId)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  },

  recalculateEventMedia(
    eventId: string,
    options?: { targetCategoryId?: string; mode?: RecalculateMode }
  ): RecalculateResult {
    const state = readState();
    const event = state.events.find((e) => e.id === eventId);
    const eventCategories = state.categories.filter((c) => c.eventId === eventId);
    const eventMedia = state.mediaFiles.filter((m) => m.eventId === eventId);
    const otherMedia = state.mediaFiles.filter((m) => m.eventId !== eventId);

    const result = recalculateMediaCategories(eventMedia, eventCategories, options);
    const log = createLogEntry(state, {
      eventId,
      eventTitle: event?.title ?? "Event",
      actionType: "TIME_SHIFT",
      description: `Retroactive Time Edit memindahkan ${result.movedCount} file (${result.uncategorizedCount} Uncategorized).`,
    });

    writeState({
      ...state,
      mediaFiles: [...otherMedia, ...result.updatedMedia],
      activityLogs: [log, ...state.activityLogs],
    });
    return result;
  },

  getMediaFiles(eventId: string): MediaFile[] {
    return readState()
      .mediaFiles.filter((m) => m.eventId === eventId)
      .sort((a, b) => new Date(a.takenAt).getTime() - new Date(b.takenAt).getTime());
  },

  addMediaFiles(items: AddMediaInput[]): MediaFile[] {
    if (items.length === 0) return [];
    const state = readState();
    const nowIso = new Date().toISOString();
    const created: MediaFile[] = items.map((item) => ({
      ...item,
      id: generateId("med"),
      createdAt: nowIso,
    }));

    const first = items[0];
    const event = state.events.find((e) => e.id === first.eventId);
    const isMobile = first.sourceDevice === "MOBILE_CAMERA";
    const categoryName = first.categoryId
      ? state.categories.find((c) => c.id === first.categoryId)?.name ?? "Kategori"
      : "Uncategorized";

    const log = createLogEntry(state, {
      eventId: first.eventId,
      eventTitle: event?.title ?? "Event",
      userName: first.uploaderName,
      actionType: isMobile ? "MOBILE_CAPTURE" : "BULK_UPLOAD",
      description: isMobile
        ? `Mengambil ${created.length} file dari kamera HP langsung ke "${categoryName}".`
        : `Mengunggah ${created.length} file via Web Bulk Upload ke "${event?.title ?? "Event"}".`,
    });

    writeState({
      ...state,
      mediaFiles: [...state.mediaFiles, ...created],
      activityLogs: [log, ...state.activityLogs],
    });
    return created;
  },

  bulkMoveMedia(mediaIds: string[], targetCategoryId: string | null): void {
    if (mediaIds.length === 0) return;
    const idSet = new Set(mediaIds);
    const state = readState();
    const sample = state.mediaFiles.find((m) => idSet.has(m.id));
    const event = sample ? state.events.find((e) => e.id === sample.eventId) : null;
    const targetName = targetCategoryId
      ? state.categories.find((c) => c.id === targetCategoryId)?.name ?? "Kategori"
      : "Uncategorized";

    const log = event
      ? createLogEntry(state, {
          eventId: event.id,
          eventTitle: event.title,
          actionType: "BULK_MOVE",
          description: `Memindahkan ${mediaIds.length} file terpilih ke "${targetName}".`,
        })
      : null;

    writeState({
      ...state,
      mediaFiles: state.mediaFiles.map((m) =>
        idSet.has(m.id) ? { ...m, categoryId: targetCategoryId } : m
      ),
      activityLogs: log ? [log, ...state.activityLogs] : state.activityLogs,
    });
  },

  deleteMediaFiles(mediaIds: string[]): void {
    if (mediaIds.length === 0) return;
    const idSet = new Set(mediaIds);
    const state = readState();
    const removedBlobs = state.mediaFiles
      .filter((m) => idSet.has(m.id) && m.blobKey)
      .map((m) => m.blobKey as string);
    void deleteLocalBlobs(removedBlobs);

    writeState({
      ...state,
      mediaFiles: state.mediaFiles.filter((m) => !idSet.has(m.id)),
    });
  },

  getActivityLogs(eventId?: string): ActivityLog[] {
    const logs = readState().activityLogs;
    const filtered = eventId ? logs.filter((l) => l.eventId === eventId) : logs;
    return [...filtered].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  resetDemoData(): void {
    if (typeof window === "undefined") return;
    void clearAllLocalBlobs();
    const seed = createDemoSeedBundle();
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        events: seed.events,
        categories: seed.categories,
        mediaFiles: seed.mediaFiles,
        activityLogs: seed.activityLogs,
      })
    );
    window.localStorage.setItem(USER_KEY, JSON.stringify(seed.user));
    broadcastSync();
  },
};
