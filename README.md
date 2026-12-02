# 🍳 DapurTikTok - TikTok-style Cooking Video & Recipe Platform

Monorepo arsitektur modern menggunakan **NestJS**, **Prisma ORM**, dan **pnpm Workspaces** untuk platform video tutorial resep masak vertikal ala TikTok. Platform ini memungkinkan kreator membagikan video tutorial masak, melampirkan **foto bahan-bahan**, navigasi langkah memasak berdasarkan **detik video (timestamp)**, interaksi komentar berutas (threaded comments), like, bookmark, dan sistem follow kreator.

---

## 🏗️ Struktur Monorepo (pnpm Workspaces)

```text
├── apps/
│   ├── api/                    # NestJS Backend API
│   │   ├── src/
│   │   │   ├── auth/           # Google OAuth & Registrasi via Kode OTP
│   │   │   ├── recipes/        # Postingan video TikTok & foto bahan
│   │   │   ├── comments/       # Komentar video & nested replies
│   │   │   ├── users/          # Profil kreator, follow/unfollow, bookmarks
│   │   │   ├── uploads/        # Upload video MP4 & foto bahan JPG/PNG
│   │   │   ├── mail/           # Pengiriman email kode OTP (Nodemailer)
│   │   │   ├── prisma/         # Prisma Database Service global
│   │   │   └── common/         # Guards, Decorators, Exception Filters
│   │   └── package.json
│   │
│   └── web/                    # Frontend (siap dihubungkan)
│       └── package.json
│
├── packages/
│   └── database/               # Prisma Schema, Migrations, Client & Seeders
│       ├── prisma/
│       │   └── schema.prisma   # Model Database Lengkap
│       ├── src/
│       │   ├── index.ts        # Prisma Client Export
│       │   └── seed.ts         # Sample Data Realistis (Chef & Resep Viral)
│       └── package.json
│
├── pnpm-workspace.yaml         # Definisi workspace pnpm
├── .env.example                # Template variabel lingkungan
└── package.json                # Root scripts
```

---

## 🗄️ Struktur Data (Prisma Schema)

Struktur data dirancang khusus untuk pengalaman interaksi video resep ala TikTok:

1. **`User`**
   - Mendukung login ganda: **Google OAuth 2.0** (`googleId`) dan Akun Lokal.
   - Aturan khusus: Akun Google hanya bisa login jika sudah terdaftar sebelumnya di sistem.
   - Kolom: `email`, `username` (@handle), `displayName`, `bio`, `avatarUrl`, `coverUrl`, `role`, `isEmailVerified`.
2. **`OtpVerification`**
   - Menyimpan kode OTP 6 digit untuk proses pendaftaran akun baru.
   - Memiliki masa berlaku (`expiresAt`, default 5 menit), batas percobaan (`attempts`), dan status penggunaan (`isUsed`).
3. **`Recipe` (Postingan Video Resep)**
   - Format video vertikal TikTok (`9:16`), URL video tutorial, durasi detik, thumbnail cover.
   - Detail kuliner: waktu persiapan, waktu memasak, tingkat kesulitan (`EASY`, `MEDIUM`, `HARD`), porsi, dan kategori resep.
   - Counter performa denormalisasi: `viewCount`, `likeCount`, `commentCount`, `bookmarkCount`, `shareCount`.
4. **`RecipeIngredient` (Bahan Masakan + Foto)**
   - Mendukung kebutuhan utama: **Posting foto bahan-bahannya** (`photoUrl`), nama bahan, takaran (`amount`), satuan (`unit` seperti gram/sdm/siung), dan catatan persiapan.
5. **`RecipeIngredientGallery`**
   - Foto galeri persiapan menyeluruh (*mise en place*) atau foto meja bahan.
6. **`RecipeStep` (Sinkronisasi Detik Video)**
   - Langkah instruksi memasak yang terhubung langsung ke titik detik video (`videoTimestamp`). Saat penonton mengklik langkah, pemutar video melompat ke detik yang sesuai.
7. **`Comment` & `CommentLike`**
   - Komentar video dengan dukungan komentar pada detik tertentu (`videoTimestamp`), balasan bertingkat (*threaded replies* / `parentId`), dan like komentar.
8. **`PostLike` & `Bookmark`**
   - Fitur suka (*double tap heart*) dan simpan resep ke folder koleksi favorit.
9. **`Follow`**
   - Relasi pengikut & yang diikuti (*TikTok Following Feed*).
10. **`Tag` & `RecipeTag`**
    - Hashtags resep untuk pencarian dan rekomendasi algoritma FYP (`#resepviral`, `#masakmudah`).

---

## 🔐 Alur Autentikasi

### 1. Registrasi Akun Baru Menggunakan Kode OTP
1. **Langkah 1 (Kirim OTP)**:
   - Endpoint: `POST /api/auth/register/request-otp`
   - Body: `{ email, username, displayName, password? }`
   - Server mengecek ketersediaan email & username, membuat kode OTP 6 digit, dan mengirimkannya ke email pendaftar.
2. **Langkah 2 (Aktivasi Akun)**:
   - Endpoint: `POST /api/auth/register/verify-otp`
   - Body: `{ email, otpCode, username, displayName, password? }`
   - Server memvalidasi kode OTP. Jika cocok dan belum kedaluwarsa, akun pengguna langsung dibuat dengan status `isEmailVerified: true` dan menerbitkan token JWT.

### 2. Login Google OAuth (Hanya Akun yang Sudah Terdaftar)
Sesuai instruksi: **"dia login pakai akun google yg udah kedaftar bukan asal isi"**:
- **Alur Redirect Web**:
  - `GET /api/auth/google` -> Dialihkan ke Google Consent.
  - `GET /api/auth/google/callback` -> Google Strategy memvalidasi apakah email Google tersebut sudah ada di tabel `User`. Jika belum ada, server langsung menolak dengan pesan: *"Akun Google belum terdaftar. Silakan lakukan registrasi dengan OTP terlebih dahulu"*.
- **Alur Frontend SPA / Next.js**:
  - `POST /api/auth/google/token`
  - Body: `{ idToken }`
  - Server memvalidasi ke Google API, memeriksa apakah akun sudah terdaftar di database, lalu mengembalikan token JWT.

---

## 🚀 Panduan Memulai Cepat

### 1. Salin File Konfigurasi Lingkungan (`.env`)
Salin file `.env.example` menjadi `.env` di root direktori:
```bash
cp .env.example .env
```
Isi konfigurasi database (PostgreSQL), kredensial Google OAuth, dan SMTP email (opsional, jika kosong OTP akan otomatis tampil di terminal konsol).

### 2. Install Dependensi
```bash
pnpm install
```

### 3. Generate Prisma & Migrasi Database
```bash
# Generate Prisma Client
pnpm db:generate

# Dorong schema langsung ke database (Development)
pnpm db:push

# Atau jalankan migrasi formal
pnpm db:migrate

# Isi database dengan data demo realistis (Chef Devina & Nasi Goreng Solaria)
pnpm db:seed
```

### 4. Menjalankan Server Backend API
```bash
pnpm dev
```
- API Base URL: `http://localhost:4000/api`
- Dokumentasi Interaktif (Swagger UI): `http://localhost:4000/api/docs`

