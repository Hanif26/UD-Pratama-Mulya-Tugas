# UD Pratama Mulya — Sistem Inventaris & Katalog Ikan

Aplikasi web *full-stack* untuk profil, katalog produk ikan segar, dan manajemen inventaris stok **UD Pratama Mulya**, menggunakan **Next.js App Router + TypeScript** (`http://localhost:3000`) dan *backend* **NestJS** (`http://localhost:4000`).

---

## Teknologi & Arsitektur

* **Frontend:** Next.js App Router, React, TypeScript, Tailwind CSS 3, serta CSS kustom untuk tampilan, animasi, dan navigasi responsif.
* **Backend:** NestJS (port `4000`) dengan struktur MVC dan endpoint utama `/ikan` serta `/ikan/katalog`.
* **Pengujian API:** REST Client (`backend/ikan.http`) dan `curl`.

---

## Struktur Folder Proyek

```text
UD-PRATAMA/
├── app/
│   ├── admin/
│   │   └── page.tsx          # Panel admin CRUD inventaris & katalog ikan
│   ├── globals.css           # Tailwind + stylesheet desain
│   ├── ikan-api.ts           # Helper pemanggilan API ke backend NestJS
│   ├── layout.tsx            # Root layout dan metadata SEO
│   ├── page.tsx              # Halaman utama / katalog
│   ├── site-content.html     # Konten halaman profil & katalog
│   └── site-interactions.tsx # Interaksi menu, filter, WhatsApp, dan animasi
├── backend/
│   ├── ikan.http             # Skenario pengujian endpoint REST Client
│   └── src/                  # Modul, Controller, Service, Entity & DTO NestJS
├── docs/
│   └── screenshots/          # Bukti tangkapan layar pengujian API & UI
└── README.md