# Dokum MVP — Blueprint & Panduan Implementasi (Web & Mobile)

Dokumen ini berisi spesifikasi arsitektur, alur fitur inti, struktur database, dan panduan UI/UX untuk membangun prototipe (MVP) **Dokum**. Dokum dirancang dengan keseragaman fitur lintas platform agar pengguna tidak bingung saat berpindah perangkat.

---

## 1. Fokus Platform & Sinkronisasi Ekosistem

Dokum memiliki **2 fokus platform** dengan fitur dan struktur menu yang diseragamkan (*feature parity*):

1. **Mobile App (khusus pengguna HP — iOS/Android atau PWA/React Native/Capacitor):**
   * Dioptimalkan untuk mobilitas lapangan (panitia & fotografer HP).
   * Mendukung deteksi/sinkronisasi cepat dari kamera bawaan HP: saat kategori berstatus **ON**, foto/video yang diambil di HP akan otomatis diarahkan masuk ke folder kategori aktif tersebut (baik melalui integrasi *background sync* folder kamera lokal pada native/hybrid wrapper maupun *quick-import* otomatis saat membuka aplikasi).
2. **Web App (Next.js — fokus kamera DSLR/Mirrorless & manajemen admin, tetap responsif untuk HP):**
   * Dioptimalkan untuk *bulk upload* ribuan file mentah dari SD Card kamera DSLR/Mirrorless via laptop/PC.
   * Menyediakan tampilan responsif penuh (Desktop, Tablet, hingga Mobile Browser) sehingga pengguna HP tetap bisa mengakses seluruh fitur web secara identik.

---

## 2. Tech Stack & Arsitektur

* **Web Framework:** Next.js 14+ (App Router) + TypeScript
* **Mobile Wrapper / App:** Expo (React Native) atau Capacitor (membungkus Next.js agar akses *native file system* galeri kamera HP berjalan mulus dengan basis kode yang seragam)
* **Styling & UI System:** Tailwind CSS + Shadcn/UI + Lucide Icons
* **Typography (Startup-Friendly):** `Plus Jakarta Sans` (untuk *Heading* agar modern & tegas) dipadukan dengan `Inter` (untuk *Body/UI* agar bersih dan mudah dibaca)
* **Auth & Cloud Storage Integration:** NextAuth.js / Supabase Auth dengan **Google SSO** (sekaligus meminta *scope* akses **Google Drive API** agar foto/video setiap event otomatis tersimpan ke Google Drive milik user)
* **Database:** PostgreSQL (Supabase)
* **EXIF Reader:** `exifr` (membaca metadata `DateTimeOriginal` secara *client-side* untuk mencocokkan waktu foto DSLR/Mirrorless)

---

## 3. Struktur Menu & Navigasi Utama (Seragam Web & Mobile)

Tampilan menggunakan **Sidebar + Top Navbar** yang bersih dan profesional pada Desktop/Tablet, serta **Bottom Navigation Bar** pada tampilan Mobile.

### Halaman Autentikasi (`/login`)
* **Google SSO Only:** Login cepat satu klik menggunakan akun Google (mempermudah autentikasi sekaligus menghubungkan ekosistem Google Drive).

### 4 Menu Utama:
1. **Beranda (`/dashboard`):**
   * Menampilkan **3 Event Aktif Terakhir** dalam bentuk *cards* modern lengkap dengan gambar *thumbnail* event, status rundown, dan tombol aksi cepat.
   * Tombol utama **"Buat Event Baru"**.
2. **Event (`/events`):**
   * Daftar lengkap seluruh event yang ada di akun user (dilengkapi filter status: *Aktif*, *Selesai*, dan pencarian).
   * Fitur **Buat Event Baru** dengan opsi upload **Thumbnail Event** (rasio 16:9, mendukung *drag & drop* dan kompresi otomatis).
3. **Riwayat (`/history`):**
   * *Activity Log / Audit Trail* yang mencatat seluruh aktivitas di aplikasi secara kronologis (contoh: *"Andi menyalakan kategori Pembukaan pada 08:05"*, *"Budi mengunggah 145 foto ke Sesi Seminar"*, *"Sistem menyinkronkan folder ke Google Drive"*).
4. **Profil (`/profile`):**
   * Informasi akun (Foto profil, Nama, Email dari Google SSO).
   * **Manajemen Cloud Storage Terhubung:** Status koneksi **Google Drive** (kapasitas terpakai, folder root default di Drive, dan tombol hubungkan/putuskan koneksi).
   * Tombol **Logout**.

---

## 4. Logika Pembuatan Event & Tipe Rundown (Mutually Exclusive)

Saat membuat event baru, user **wajib memilih salah satu** tipe pengaturan rundown (tidak bisa keduanya sekaligus untuk mencegah konflik logika waktu):

### Opsi A: Tipe Tombol On/Off (*Live Manual Toggle*)
* Cocok untuk acara dinamis yang jamnya sering bergeser di lapangan.
* User hanya perlu membuat daftar nama kategori/sesi (misal: *Registrasi*, *Pembukaan*, *Main Event*, *Penutupan*) tanpa mengisi jam di awal.
* **Mekanisme Hari H:**
  * Ketika tombol kategori di-**ON**-kan, sistem mencatat `start_time = NOW()` dan menandai kategori tersebut sebagai `is_active = true`.
  * **Di HP:** Foto/video yang diambil melalui kamera bawaan otomatis dipetakan masuk ke kategori yang sedang berstatus **ON** ini.
  * Ketika tombol kategori di-**OFF**-kan, sistem mencatat `end_time = NOW()` (`is_active = false`).
  * Jika ada foto DSLR yang di-upload belakangan, sistem mencocokkan EXIF `taken_at` dengan rentang `start_time` dan `end_time` hasil rekaman tombol On/Off tadi.

### Opsi B: Tipe Input Waktu dari Awal (*Pre-Scheduled Rundown*)
* Cocok untuk acara terstruktur atau *post-event bulk upload* dari kamera DSLR/Mirrorless.
* User mengisi nama kategori sekaligus jam mulai (`start_time`) dan jam selesai (`end_time`) sejak awal pembuatan event.
* **Mekanisme:** Tidak ada tombol On/Off saat hari H. Sistem 100% mencocokkan waktu pengambilan foto/video (EXIF `taken_at`) dengan jadwal yang sudah ditentukan.
* **Safety Net:** Mendukung *Retroactive Time Edit* (jika acara molor, user cukup mengedit jam pada jadwal kategori, dan foto otomatis berpindah kategori).

---

## 5. Desain Skema Database (PostgreSQL / Supabase)

```sql
-- 1. Tabel Users & Cloud Storage Connection
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  email TEXT UNIQUE NOT NULL,
  avatar_url TEXT,
  gdrive_connected BOOLEAN DEFAULT FALSE,
  gdrive_refresh_token TEXT, -- Enkripsi untuk akses upload ke Google Drive user
  gdrive_root_folder_id TEXT,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Tabel Events
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  thumbnail_url TEXT, -- URL gambar thumbnail event
  event_date DATE NOT NULL,
  rundown_mode TEXT CHECK (rundown_mode IN ('LIVE_TOGGLE', 'SCHEDULED_TIME')) NOT NULL, -- Pilihan eksklusif
  status TEXT CHECK (status IN ('ACTIVE', 'COMPLETED')) DEFAULT 'ACTIVE',
  gdrive_event_folder_id TEXT, -- ID folder otomatis di Google Drive user
  invite_code TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Tabel Kategori / Sesi Rundown
CREATE TABLE event_categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  start_time TIMESTAMP WITH TIME ZONE, -- Nullable saat awal jika mode LIVE_TOGGLE
  end_time TIMESTAMP WITH TIME ZONE,   -- Nullable saat awal jika mode LIVE_TOGGLE
  is_active BOOLEAN DEFAULT FALSE,     -- Digunakan khusus mode LIVE_TOGGLE
  gdrive_category_folder_id TEXT,      -- Sub-folder kategori di Google Drive
  order_index INT DEFAULT 0
);

-- 4. Tabel Media Files
CREATE TABLE media_files (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  category_id UUID REFERENCES event_categories(id) ON DELETE SET NULL,
  uploader_id UUID REFERENCES user_profiles(id),
  file_name TEXT NOT NULL,
  file_type TEXT CHECK (file_type IN ('IMAGE', 'VIDEO')) NOT NULL,
  source_device TEXT CHECK (source_device IN ('MOBILE_CAMERA', 'WEB_BULK_UPLOAD')),
  gdrive_file_id TEXT,
  thumbnail_url TEXT,
  taken_at TIMESTAMP WITH TIME ZONE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Tabel Riwayat Aktivitas (Menu Riwayat)
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES user_profiles(id),
  action_type TEXT NOT NULL, -- Contoh: 'CATEGORY_ON', 'CATEGORY_OFF', 'BULK_UPLOAD', 'GDRIVE_SYNC'
  description TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 6. Panduan UI/UX & Design System (Clean, Modern, Startup-Friendly)

Untuk menghilangkan kesan kaku dan memastikan tampilan nyaman di Desktop, Tablet, maupun Mobile:

### A. Tipografi (`next/font/google`)
Konfigurasi di `src/app/layout.tsx`:
```typescript
import { Plus_Jakarta_Sans, Inter } from 'next/font/google';

const jakarta = Plus_Jakarta_Sans({ 
  subsets: ['latin'], 
  variable: '--font-jakarta',
  weight: ['600', '700', '800'] 
});

const inter = Inter({ 
  subsets: ['latin'], 
  variable: '--font-inter',
  weight: ['400', '500', '600'] 
});
```

### B. Palet Warna (Modern Clean SaaS)
* **Background Utama:** `#F8FAFC` (Slate 50 — lembut di mata, tidak putih menyilaukan)
* **Surface / Card / Sidebar:** `#FFFFFF` dengan border halus `#E2E8F0` (Slate 200)
* **Primary Brand Color:** `#4F46E5` (Indigo 600 — modern, enerjik, khas startup teknologi)
* **Active Live Indicator:** `#10B981` (Emerald 500 — untuk status tombol kategori sedang **ON**)
* **Text Utama:** `#0F172A` (Slate 900) & **Text Sekunder:** `#64748B` (Slate 500)

### C. Layout Responsif (Sidebar & Navbar)
* **Desktop (`lg:` ke atas):**
  * **Left Sidebar (Fixed `260px`):** Logo Dokum di atas, diikuti 4 menu utama (*Beranda*, *Event*, *Riwayat*, *Profil*) dengan indikator aktif berupa pil lembut berwarna Indigo muda.
  * **Top Navbar (`64px`):** Breadcrumb judul halaman di kiri, tombol cepat `+ Buat Event` dan avatar profil user di kanan.
* **Tablet (`md:`):**
  * Sidebar dapat di-collapse menjadi mode ikon saja (*mini-sidebar*) untuk memberi ruang lebih luas pada galeri foto.
* **Mobile (`< md`):**
  * Sidebar disembunyikan dan digantikan oleh **Bottom Navigation Bar** berisi 4 menu utama (*Beranda*, *Event*, *Riwayat*, *Profil*) agar mudah dijangkau satu ibu jari saat panitia bergerak di lapangan.

---

## 7. Struktur Folder Next.js (App Router)

```text
src/
├── app/
│   ├── (auth)/
│   │   └── login/page.tsx               # Halaman Login Google SSO
│   ├── (dashboard)/
│   │   ├── layout.tsx                   # Wrapper Responsive Sidebar + Navbar + BottomNav
│   │   ├── page.tsx                     # Menu 1: Beranda (3 Event Aktif Terakhir)
│   │   ├── events/
│   │   │   ├── page.tsx                 # Menu 2: Daftar Semua Event + Modal Buat Event
│   │   │   └── [eventId]/
│   │   │       ├── page.tsx             # Detail Event: Galeri per Kategori & Bulk Upload
│   │   │       └── rundown/page.tsx     # Kontrol Live On/Off atau Edit Jadwal Waktu
│   │   ├── history/page.tsx             # Menu 3: Riwayat Aktivitas
│   │   └── profile/page.tsx             # Menu 4: Profil & Koneksi Google Drive
│   └── api/
│       ├── auth/[...nextauth]/route.ts  # Konfigurasi Google SSO + Drive Scope
│       ├── gdrive/sync/route.ts         # Endpoint pembuatan folder & upload ke Google Drive
│       └── events/toggle/route.ts       # Endpoint catat start_time & end_time tombol On/Off
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx                  # Sidebar Desktop/Tablet
│   │   ├── Navbar.tsx                   # Top Navbar
│   │   └── MobileBottomNav.tsx          # Navigasi Bawah Khusus Mobile
│   ├── events/
│   │   ├── EventCard.tsx                # Card Event dengan Thumbnail 16:9
│   │   ├── CreateEventModal.tsx         # Form Buat Event (Upload Thumbnail & Pilih Tipe Rundown)
│   │   └── CategoryToggleCard.tsx       # UI Tombol On/Off Kategori Real-time
│   └── media/
│       ├── ExifBulkUploader.tsx         # Uploader DSLR/Mirrorless (Web)
│       └── MobileCameraWatcher.tsx      # Handler auto-upload kamera HP saat kategori ON
└── lib/
    ├── google-drive.ts                  # Helper Google Drive API (Create Folder & Upload)
    └── exif-parser.ts                   # Helper pembaca timestamp EXIF
```

---

## 8. Roadmap Eksekusi R&D (Prototipe Siap Uji)

1. **Fase 1 — Setup UI Shell & Auth:**
   * Inisialisasi Next.js dengan font `Plus Jakarta Sans` & `Inter`.
   * Implementasi layout responsif (*Sidebar*, *Navbar*, *MobileBottomNav*) dan halaman `/login` dengan Google SSO.
2. **Fase 2 — Manajemen Event & Google Drive Sync:**
   * Bangun halaman *Beranda* (3 event aktif terakhir) dan *Event* (semua event + upload *thumbnail*).
   * Implementasi pilihan eksklusif tipe rundown (`LIVE_TOGGLE` vs `SCHEDULED_TIME`) yang otomatis membuat folder induk & sub-folder di Google Drive user.
3. **Fase 3 — Core Workflow (Web Bulk Upload & Mobile On/Off):**
   * Implementasi tombol **On/Off** kategori yang merekam `start_time` & `end_time` sekaligus menyalurkan hasil tangkapan kamera HP ke kategori aktif.
   * Implementasi `ExifBulkUploader` di Web untuk menguji *upload* ribuan foto DSLR/Mirrorless.
4. **Fase 4 — Riwayat & Uji Coba Lapangan:**
   * Lengkapi halaman *Riwayat* dan *Profil*, lalu jalankan uji coba langsung bersama 5–10 panitia event/fotografer untuk mengumpulkan data kecepatan kerja dan masukan UX.