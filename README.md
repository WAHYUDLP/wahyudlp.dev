# Portfolio Full-Stack — Wahyu Dwi Laksana Putri

Website portofolio pribadi berbasis **Laravel (REST API + Sanctum + Media Storage)** dan **React + Vite + Tailwind CSS**, dilengkapi **Admin Panel** untuk mengunggah dan mengelola proyek (cover, galeri multi-gambar, video demo upload/embed, serta case study Markdown) dan siap di-deploy ke **VPS Ubuntu + Nginx**.

---

## Struktur Proyek

```text
portfolio-baru/
├── backend/      # Laravel REST API, Sanctum Auth, MySQL/MariaDB, Media Storage
├── frontend/     # React 19 + Vite + Tailwind CSS (Halaman Publik Anti-Slop UI + Admin Panel)
└── deploy/       # Konfigurasi Nginx, PHP-FPM, skrip deploy.sh, dan panduan DEPLOY_VPS.md
```

---

## Fitur Utama

- **Halaman Publik (Anti-Slop UI)**:
  - Desain editorial minimalis yang bersih (Light & Dark Mode) dengan tipografi `Plus Jakarta Sans`, `Inter`, dan `JetBrains Mono`.
  - Seluruh konten (Hero, Skills, Experience & Education, Projects, Writings, Contact) dimuat dinamis dari API Laravel.
  - Filter kategori & pencarian proyek + halaman detail `/projects/:slug` dengan **Lightbox Galeri** dan **Video Demo Player** (HTML5 video untuk file upload MP4/WebM atau iframe responsif untuk YouTube, Loom, Vimeo, dan Google Drive).
- **Admin Panel (`/admin`)**:
  - Login aman menggunakan **Laravel Sanctum** (token auth + rate limiting).
  - **Project Manager**: CRUD proyek, upload cover, multi-upload galeri gambar + reorder + hapus, upload video demo MP4/WebM dengan progress bar **atau** tempel embed URL, editor Markdown dengan live preview, toggle cepat `Published/Draft` & `Featured`.
  - **Content Manager**: CRUD `Skills`, `Experiences`, `Writings`, serta `Site Settings` (foto profil, bio, status availability, tautan sosial, dan upload PDF CV).

---

## Menjalankan di Lokal (Windows + Laragon MySQL)

### Prasyarat
- **PHP 8.2+** (Laragon PHP 8.4 sudah kompatibel) + **Composer**
- **MySQL** (Laragon)
- **Node.js 20+** & **npm**

### 1. Setup Backend (`backend/`)

Pastikan service **MySQL** di Laragon sudah menyala, lalu buat database `portfolio_baru` (dan `portfolio_baru_test` untuk menjalankan automated test):

```powershell
cd backend
copy .env.example .env
composer install
php artisan key:generate
php artisan storage:link
php artisan migrate:fresh --seed
php artisan serve
```

Backend berjalan di `http://127.0.0.1:8000`.

> **Akun Admin Default (dari `backend/.env`):**
> - Email: `admin@wahyudlp.dev`
> - Password: `password123` *(wajib diganti di produksi!)*

### 2. Setup Frontend (`frontend/`)

Buka terminal baru:

```powershell
cd frontend
copy .env.example .env
npm install
npm run dev
```

Frontend berjalan di `http://localhost:5173` (Vite otomatis mem-proxy `/api` dan `/storage` ke `http://127.0.0.1:8000`).
- Halaman publik: `http://localhost:5173`
- Admin Panel: `http://localhost:5173/admin/login`

---

## Pengujian Otomatis

```powershell
# Backend Laravel Feature Tests (Auth, Public API, CRUD & Upload/Cleanup)
cd backend
php artisan test

# Frontend Lint & Production Build
cd frontend
npm run lint
npm run build
```

---

## Ringkasan API Endpoint

| Method | Endpoint | Akses | Deskripsi |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/portfolio` | Publik | Bundle settings, skills, experiences, writings, & published projects |
| `GET` | `/api/projects` | Publik | Daftar proyek published (filter `category`, `search`, `featured`) |
| `GET` | `/api/projects/{slug}` | Publik | Detail proyek published beserta galeri media |
| `POST` | `/api/admin/login` | Publik | Login admin (rate-limited), mengembalikan Sanctum Bearer token |
| `GET` | `/api/admin/me` | Sanctum | Cek sesi admin aktif |
| `POST` | `/api/admin/logout` | Sanctum | Hapus token sesi aktif |
| `GET` | `/api/admin/dashboard` | Sanctum | Statistik konten & proyek terbaru |
| `CRUD` | `/api/admin/projects` | Sanctum | Kelola proyek, cover image, dan video demo |
| `POST/PATCH/DELETE` | `/api/admin/projects/{id}/media` | Sanctum | Multi-upload, reorder, dan hapus galeri proyek |
| `CRUD` | `/api/admin/skills`, `/experiences`, `/writings` | Sanctum | Kelola skills, pengalaman, dan tulisan |
| `GET/POST` | `/api/admin/settings` | Sanctum | Kelola profil, bio, social links, foto profil, dan file CV |

---

## Deploy ke VPS Ubuntu (Nginx + PHP-FPM)

Lihat panduan lengkap langkah demi langkah di [deploy/DEPLOY_VPS.md](deploy/DEPLOY_VPS.md).
