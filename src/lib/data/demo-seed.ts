import type {
  ActivityLog,
  DokumEvent,
  EventCategory,
  MediaFile,
  UserProfile,
} from "@/lib/types";

export function makeEventCoverSvg(params: {
  title: string;
  subtitle: string;
  accentFrom: string;
  accentTo: string;
}): string {
  const esc = (v: string) => v.replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${params.accentFrom}"/>
        <stop offset="100%" stop-color="${params.accentTo}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#bg)"/>
    <circle cx="670" cy="95" r="140" fill="#ffffff" fill-opacity="0.10"/>
    <circle cx="110" cy="390" r="170" fill="#ffffff" fill-opacity="0.08"/>
    <text x="56" y="210" fill="#ffffff" font-family="DM Sans, sans-serif" font-size="38" font-weight="800">${esc(params.title)}</text>
    <text x="56" y="255" fill="#e2e8f0" font-family="DM Sans, sans-serif" font-size="20" font-weight="500">${esc(params.subtitle)}</text>
    <rect x="56" y="290" width="110" height="6" rx="3" fill="#ffffff" fill-opacity="0.7"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function makeDemoPhotoSvg(params: {
  title: string;
  timeLabel: string;
  accent: string;
  bg: string;
  camera: string;
}): string {
  const esc = (v: string) => v.replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480" viewBox="0 0 640 480">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${params.bg}"/>
        <stop offset="100%" stop-color="#0f172a"/>
      </linearGradient>
    </defs>
    <rect width="640" height="480" fill="url(#g)"/>
    <circle cx="520" cy="96" r="110" fill="${params.accent}" fill-opacity="0.18"/>
    <rect x="28" y="28" width="584" height="424" rx="20" fill="none" stroke="#ffffff" stroke-opacity="0.14" stroke-width="2"/>
    <rect x="48" y="48" width="150" height="30" rx="15" fill="${params.accent}" fill-opacity="0.25"/>
    <text x="123" y="68" fill="#ffffff" font-family="DM Sans, sans-serif" font-size="13" font-weight="700" text-anchor="middle">${esc(params.timeLabel)} WIB</text>
    <text x="320" y="226" fill="#f8fafc" font-family="DM Sans, sans-serif" font-size="24" font-weight="700" text-anchor="middle">${esc(params.title)}</text>
    <text x="320" y="262" fill="#cbd5e1" font-family="DM Sans, sans-serif" font-size="13" text-anchor="middle">${esc(params.camera)}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function todayAt(hour: number, minute: number): string {
  const now = new Date();
  return new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hour,
    minute,
    0,
    0
  ).toISOString();
}

function todayDateStr(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export interface DemoSeedBundle {
  user: UserProfile;
  events: DokumEvent[];
  categories: EventCategory[];
  mediaFiles: MediaFile[];
  activityLogs: ActivityLog[];
}

export function createDemoSeedBundle(): DemoSeedBundle {
  const dateStr = todayDateStr();

  const user: UserProfile = {
    id: "usr-demo-1",
    fullName: "Andi Pratama",
    email: "andi.pratama@gmail.com",
    role: "organizer",
    cloudMode: "LOCAL",
    updatedAt: todayAt(7, 30),
  };

  const evt1 = "evt-techfest-2026";
  const evt2 = "evt-workshop-kreator";
  const evt3 = "evt-seminar-kampus";
  const evt4 = "evt-expo-desain";

  const events: DokumEvent[] = [
    {
      id: evt1,
      ownerId: user.id,
      title: "TechFest Kampus 2026",
      description: "Konferensi teknologi tahunan dengan 4 sesi utama & bulk DSLR upload.",
      thumbnailUrl: makeEventCoverSvg({
        title: "TechFest Kampus 2026",
        subtitle: "Scheduled Rundown • EXIF Auto-Grouping",
        accentFrom: "#0284C7",
        accentTo: "#0F172A",
      }),
      eventDate: dateStr,
      rundownMode: "SCHEDULED_TIME",
      status: "ACTIVE",
      inviteCode: "TECHFEST26",
      createdAt: todayAt(7, 30),
    },
    {
      id: evt2,
      ownerId: user.id,
      title: "Workshop Kreator Muda",
      description: "Acara lapangan dinamis menggunakan Live Manual Toggle (On/Off).",
      thumbnailUrl: makeEventCoverSvg({
        title: "Workshop Kreator Muda",
        subtitle: "Live Toggle Mode • Kamera HP & DSLR",
        accentFrom: "#0284C7",
        accentTo: "#0F172A",
      }),
      eventDate: dateStr,
      rundownMode: "LIVE_TOGGLE",
      status: "ACTIVE",
      inviteCode: "KREATOR26",
      createdAt: todayAt(8, 15),
    },
    {
      id: evt3,
      ownerId: user.id,
      title: "Seminar Nasional AI & Desain",
      description: "Dokumentasi seminar dengan jadwal tetap pembicara.",
      thumbnailUrl: makeEventCoverSvg({
        title: "Seminar Nasional AI",
        subtitle: "Scheduled Rundown • 3 Sesi",
        accentFrom: "#0284C7",
        accentTo: "#0F172A",
      }),
      eventDate: dateStr,
      rundownMode: "SCHEDULED_TIME",
      status: "ACTIVE",
      inviteCode: "SEMINAR26",
      createdAt: todayAt(6, 45),
    },
    {
      id: evt4,
      ownerId: user.id,
      title: "Expo Desain Produk (Arsip)",
      description: "Event selesai yang siap dievaluasi di menu Riwayat & Galeri.",
      thumbnailUrl: makeEventCoverSvg({
        title: "Expo Desain Produk",
        subtitle: "Selesai • Live Toggle Archive",
        accentFrom: "#0284C7",
        accentTo: "#0F172A",
      }),
      eventDate: dateStr,
      rundownMode: "LIVE_TOGGLE",
      status: "COMPLETED",
      inviteCode: "EXPO26",
      createdAt: todayAt(5, 30),
    },
  ];

  const categories: EventCategory[] = [
    // Event 1 (SCHEDULED_TIME)
    {
      id: "cat-tf-1",
      eventId: evt1,
      name: "Registrasi & Pembukaan",
      startTime: todayAt(8, 0),
      endTime: todayAt(9, 0),
      isActive: false,
      orderIndex: 1,
    },
    {
      id: "cat-tf-2",
      eventId: evt1,
      name: "Sambutan Dekan & Ketua",
      startTime: todayAt(9, 0),
      endTime: todayAt(9, 45),
      isActive: false,
      orderIndex: 2,
    },
    {
      id: "cat-tf-3",
      eventId: evt1,
      name: "Talkshow & Panel Diskusi",
      startTime: todayAt(10, 0),
      endTime: todayAt(11, 30),
      isActive: false,
      orderIndex: 3,
    },
    {
      id: "cat-tf-4",
      eventId: evt1,
      name: "Games & Penutupan",
      startTime: todayAt(11, 35),
      endTime: todayAt(12, 30),
      isActive: false,
      orderIndex: 4,
    },
    // Event 2 (LIVE_TOGGLE)
    {
      id: "cat-wk-1",
      eventId: evt2,
      name: "Registrasi Peserta",
      startTime: todayAt(8, 0),
      endTime: todayAt(8, 45),
      isActive: false,
      orderIndex: 1,
    },
    {
      id: "cat-wk-2",
      eventId: evt2,
      name: "Pembukaan & Ice Breaking",
      startTime: todayAt(8, 50),
      endTime: null,
      isActive: true,
      orderIndex: 2,
    },
    {
      id: "cat-wk-3",
      eventId: evt2,
      name: "Main Event Workshop",
      startTime: null,
      endTime: null,
      isActive: false,
      orderIndex: 3,
    },
    {
      id: "cat-wk-4",
      eventId: evt2,
      name: "Penutupan & Foto Bersama",
      startTime: null,
      endTime: null,
      isActive: false,
      orderIndex: 4,
    },
    // Event 3
    {
      id: "cat-sm-1",
      eventId: evt3,
      name: "Keynote Session",
      startTime: todayAt(9, 0),
      endTime: todayAt(11, 0),
      isActive: false,
      orderIndex: 1,
    },
  ];

  const mediaFiles: MediaFile[] = [
    {
      id: "med-1",
      eventId: evt1,
      categoryId: "cat-tf-1",
      uploaderId: user.id,
      uploaderName: "Raka (DSLR Cam A)",
      fileName: "DSC_0101.JPG",
      fileType: "IMAGE",
      sourceDevice: "WEB_BULK_UPLOAD",
      fileUrl: makeDemoPhotoSvg({
        title: "Meja Registrasi Peserta",
        timeLabel: "08:14",
        accent: "#0891B2",
        bg: "#164E63",
        camera: "Sony A7III • 35mm f/2.0",
      }),
      thumbnailUrl: makeDemoPhotoSvg({
        title: "Meja Registrasi Peserta",
        timeLabel: "08:14",
        accent: "#0891B2",
        bg: "#164E63",
        camera: "Sony A7III • 35mm f/2.0",
      }),
      fileSize: 3_400_000,
      mimeType: "image/jpeg",
      takenAt: todayAt(8, 14),
      exifSource: "exif",
      createdAt: todayAt(8, 14),
    },
    {
      id: "med-2",
      eventId: evt1,
      categoryId: "cat-tf-2",
      uploaderId: user.id,
      uploaderName: "Dina (DSLR Cam B)",
      fileName: "IMG_2021.JPG",
      fileType: "IMAGE",
      sourceDevice: "WEB_BULK_UPLOAD",
      fileUrl: makeDemoPhotoSvg({
        title: "Sambutan Ketua Panitia",
        timeLabel: "09:12",
        accent: "#6366F1",
        bg: "#312E81",
        camera: "Canon R6 • 70-200mm f/2.8",
      }),
      thumbnailUrl: makeDemoPhotoSvg({
        title: "Sambutan Ketua Panitia",
        timeLabel: "09:12",
        accent: "#6366F1",
        bg: "#312E81",
        camera: "Canon R6 • 70-200mm f/2.8",
      }),
      fileSize: 4_100_000,
      mimeType: "image/jpeg",
      takenAt: todayAt(9, 12),
      exifSource: "exif",
      createdAt: todayAt(9, 12),
    },
    {
      id: "med-3",
      eventId: evt1,
      categoryId: null, // Uncategorized boundary sample (09:52)
      uploaderId: user.id,
      uploaderName: "Dina (DSLR Cam B)",
      fileName: "IMG_2041_MOLOR.JPG",
      fileType: "IMAGE",
      sourceDevice: "WEB_BULK_UPLOAD",
      fileUrl: makeDemoPhotoSvg({
        title: "Foto Bersama Dekan (Molor)",
        timeLabel: "09:52",
        accent: "#F59E0B",
        bg: "#451A03",
        camera: "Canon R6 • 24-70mm f/2.8",
      }),
      thumbnailUrl: makeDemoPhotoSvg({
        title: "Foto Bersama Dekan (Molor)",
        timeLabel: "09:52",
        accent: "#F59E0B",
        bg: "#451A03",
        camera: "Canon R6 • 24-70mm f/2.8",
      }),
      fileSize: 3_800_000,
      mimeType: "image/jpeg",
      takenAt: todayAt(9, 52),
      exifSource: "exif",
      createdAt: todayAt(9, 52),
    },
    {
      id: "med-4",
      eventId: evt1,
      categoryId: "cat-tf-3",
      uploaderId: user.id,
      uploaderName: "Raka (DSLR Cam A)",
      fileName: "DSC_0210.JPG",
      fileType: "IMAGE",
      sourceDevice: "WEB_BULK_UPLOAD",
      fileUrl: makeDemoPhotoSvg({
        title: "Talkshow Narasumber Utama",
        timeLabel: "10:18",
        accent: "#10B981",
        bg: "#064E3B",
        camera: "Sony A7III • 85mm f/1.8",
      }),
      thumbnailUrl: makeDemoPhotoSvg({
        title: "Talkshow Narasumber Utama",
        timeLabel: "10:18",
        accent: "#10B981",
        bg: "#064E3B",
        camera: "Sony A7III • 85mm f/1.8",
      }),
      fileSize: 3_600_000,
      mimeType: "image/jpeg",
      takenAt: todayAt(10, 18),
      exifSource: "exif",
      createdAt: todayAt(10, 18),
    },
    {
      id: "med-5",
      eventId: evt2,
      categoryId: "cat-wk-2",
      uploaderId: user.id,
      uploaderName: "Bima (HP Lapangan)",
      fileName: "IMG_20261207_085500.jpg",
      fileType: "IMAGE",
      sourceDevice: "MOBILE_CAMERA",
      fileUrl: makeDemoPhotoSvg({
        title: "Suasana Pembukaan Workshop",
        timeLabel: "08:55",
        accent: "#10B981",
        bg: "#065F46",
        camera: "Kamera HP • Auto Live Route",
      }),
      thumbnailUrl: makeDemoPhotoSvg({
        title: "Suasana Pembukaan Workshop",
        timeLabel: "08:55",
        accent: "#10B981",
        bg: "#065F46",
        camera: "Kamera HP • Auto Live Route",
      }),
      fileSize: 2_100_000,
      mimeType: "image/jpeg",
      takenAt: todayAt(8, 55),
      exifSource: "filename",
      createdAt: todayAt(8, 55),
    },
  ];

  const activityLogs: ActivityLog[] = [
    {
      id: "log-1",
      eventId: evt1,
      eventTitle: "TechFest Kampus 2026",
      userId: user.id,
      userName: user.fullName,
      actionType: "EVENT_CREATED",
      description: 'Membuat event "TechFest Kampus 2026" dengan mode Terjadwal (SCHEDULED_TIME).',
      createdAt: todayAt(7, 30),
    },
    {
      id: "log-2",
      eventId: evt1,
      eventTitle: "TechFest Kampus 2026",
      userId: user.id,
      userName: "Raka (DSLR Cam A)",
      actionType: "BULK_UPLOAD",
      description: "Mengunggah 4 foto DSLR via ExifBulkUploader ke TechFest Kampus 2026.",
      createdAt: todayAt(10, 20),
    },
    {
      id: "log-3",
      eventId: evt2,
      eventTitle: "Workshop Kreator Muda",
      userId: user.id,
      userName: user.fullName,
      actionType: "CATEGORY_ON",
      description: 'Menyalakan kategori "Pembukaan & Ice Breaking" (ON) pada 08:50.',
      createdAt: todayAt(8, 50),
    },
    {
      id: "log-4",
      eventId: evt2,
      eventTitle: "Workshop Kreator Muda",
      userId: user.id,
      userName: "Bima (HP Lapangan)",
      actionType: "MOBILE_CAPTURE",
      description: 'Menangkap foto kamera HP langsung ke kategori aktif "Pembukaan & Ice Breaking".',
      createdAt: todayAt(8, 55),
    },
  ];

  return { user, events, categories, mediaFiles, activityLogs };
}
