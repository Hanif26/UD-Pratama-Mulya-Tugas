# UD Pratama Mulya — Sistem Inventaris & Katalog Ikan

Aplikasi web full-stack untuk menampilkan profil usaha, katalog produk ikan, serta mengelola inventaris stok UD Pratama Mulya. Proyek ini dikembangkan menggunakan Next.js sebagai frontend dan NestJS sebagai backend, dengan PostgreSQL sebagai basis data serta Prisma ORM untuk pengelolaan data.

## 1. Teknologi yang Digunakan

### Frontend
- Next.js 15
- React 19
- TypeScript
- Tailwind CSS 3

### Backend
- NestJS 12
- TypeScript
- Prisma ORM 6
- PostgreSQL 14
- Class Validator
- REST API

### Perangkat Pendukung
- Node.js dan npm
- PostgreSQL
- Prisma Studio
- Git dan GitHub
- REST Client dan cURL untuk pengujian API

## 2. Arsitektur Aplikasi

Aplikasi menggunakan arsitektur frontend dan backend yang terpisah.

- Frontend bertanggung jawab terhadap tampilan profil usaha, katalog ikan, dan halaman admin.
- Backend menyediakan REST API untuk operasi pengelolaan data ikan.
- PostgreSQL digunakan untuk menyimpan data secara permanen.
- Prisma ORM menjadi penghubung antara aplikasi NestJS dan PostgreSQL.

Alur komunikasi aplikasi:

```text
Pengguna
   |
   v
Next.js Frontend
   |
   v
NestJS REST API
   |
   v
Prisma ORM
   |
   v
PostgreSQL Database
```

## 3. Struktur Folder Proyek

```text
UD-PRATAMA/
├── app/
│   ├── admin/
│   ├── globals.css
│   ├── ikan-api.ts
│   ├── layout.tsx
│   ├── page.tsx
│   ├── site-content.html
│   └── site-interactions.tsx
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── ikan/
│   │   │   ├── dto/
│   │   │   ├── ikan.controller.ts
│   │   │   ├── ikan.entity.ts
│   │   │   ├── ikan.module.ts
│   │   │   ├── ikan.seed.ts
│   │   │   └── ikan.service.ts
│   │   ├── prisma/
│   │   │   ├── prisma.module.ts
│   │   │   └── prisma.service.ts
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── .env.example
│   ├── .gitignore
│   ├── ikan.http
│   ├── package.json
│   └── prisma.config.ts
│
├── docs/
│   └── screenshots/
│
├── package.json
└── README.md
```

## 4. Persiapan dan Instalasi

Pastikan Node.js, npm, dan PostgreSQL sudah terpasang.

### A. Clone Repository

```bash
git clone https://github.com/Hanif26/UD-Pratama-Mulya-Tugas.git
cd UD-Pratama-Mulya-Tugas
```

### B. Instalasi Frontend

Dari direktori utama proyek:

```bash
npm install
```

Jalankan frontend:

```bash
npm run dev
```

Frontend dapat diakses melalui:

```text
http://localhost:3000
```

### C. Persiapan Database PostgreSQL

Pastikan layanan PostgreSQL sudah berjalan.

Buat database dengan nama:

```sql
CREATE DATABASE ud_pratama_mulya;
```

Periksa koneksi database:

```bash
psql -d ud_pratama_mulya
```

### D. Instalasi Backend

Masuk ke direktori backend:

```bash
cd backend
```

Instal dependensi:

```bash
npm install
```

Buat file `.env` berdasarkan template:

```bash
cp .env.example .env
```

Sesuaikan nilai `DATABASE_URL` di file `.env` dengan konfigurasi PostgreSQL lokal:

```env
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/ud_pratama_mulya?schema=public"
```

Ganti `USER` dan `PASSWORD` sesuai konfigurasi PostgreSQL masing-masing.

**Catatan:** File `.env` tidak disertakan dalam repository karena berisi konfigurasi koneksi database pribadi.

## 5. Konfigurasi Prisma dan Database

### A. Model Database

Model `Ikan` didefinisikan dalam `backend/prisma/schema.prisma`.

Atribut yang digunakan:

| Atribut | Tipe Data | Keterangan |
|---|---|---|
| id | Int | Primary key dan auto increment |
| nama | String | Nama produk dan bersifat unik |
| kategori | Enum | Kategori ikan |
| bentuk | Enum | Bentuk produk ikan |
| hargaPerKg | Int | Harga per kilogram |
| stokKg | Float | Jumlah stok dalam kilogram |
| deskripsi | String? | Deskripsi opsional |

Kategori ikan:
- nila
- lele
- dori
- lainnya

Bentuk produk:
- fillet
- potong
- utuh

### B. Menjalankan Migration

Dari direktori `backend`:

```bash
npx prisma migrate dev
```

Perintah ini digunakan untuk menerapkan migration dan menyinkronkan struktur database berdasarkan schema Prisma.

### C. Mengisi Data Awal (Seeding)

Jalankan:

```bash
npx ts-node prisma/seed.ts
```

Proses seeding memasukkan 10 data awal produk ikan ke dalam database. Seeding menggunakan `skipDuplicates` agar data dengan nama yang sudah terdaftar tidak dimasukkan kembali.

### D. Membuka Prisma Studio

Untuk melihat dan mengelola data database melalui antarmuka visual:

```bash
npx prisma studio
```

Prisma Studio dapat digunakan untuk memeriksa data pada tabel `Ikan`.

## 6. Menjalankan Backend

Pastikan terminal berada di direktori `backend`, kemudian jalankan:

```bash
npm run dev
```

Backend berjalan pada:

```text
http://localhost:4000
```

Biarkan backend tetap berjalan ketika frontend atau pengujian API digunakan.

## 7. Dokumentasi REST API

Base URL:

```text
http://localhost:4000
```

| Metode | Endpoint | Fungsi |
|---|---|---|
| GET | `/ikan` | Mengambil seluruh data ikan |
| GET | `/ikan?kategori=nila` | Mengambil data berdasarkan kategori |
| GET | `/ikan/katalog` | Mengambil data katalog |
| GET | `/ikan/:id` | Mengambil detail ikan berdasarkan ID |
| POST | `/ikan` | Menambahkan data ikan |
| PATCH | `/ikan/:id` | Memperbarui data ikan |
| DELETE | `/ikan/:id` | Menghapus data ikan |

### Contoh Request POST

```json
{
  "nama": "Ikan Nila Premium",
  "kategori": "nila",
  "bentuk": "fillet",
  "hargaPerKg": 55000,
  "stokKg": 20,
  "deskripsi": "Ikan nila fillet berkualitas."
}
```

### Contoh Request PATCH

```json
{
  "hargaPerKg": 60000,
  "stokKg": 25
}
```

### Penanganan Kesalahan

Backend menerapkan validasi dan penanganan kesalahan, antara lain:

- HTTP 400: Data request tidak memenuhi validasi.
- HTTP 404: Data ikan tidak ditemukan.
- HTTP 409: Nama produk sudah terdaftar.

## 8. Pengujian Aplikasi

Pengujian dilakukan menggunakan cURL dan REST Client.

Fungsi yang telah diuji:

1. GET untuk mengambil seluruh data ikan.
2. GET dengan filter kategori.
3. GET berdasarkan ID.
4. POST untuk menambahkan data.
5. PATCH untuk memperbarui data.
6. DELETE untuk menghapus data.
7. Validasi data yang tidak sesuai.
8. Penanganan data duplikat.
9. Pengujian persistensi data setelah backend dihentikan dan dijalankan kembali.

Hasil pengujian menunjukkan bahwa operasi CRUD telah terhubung dengan PostgreSQL melalui Prisma ORM dan data tersimpan secara permanen di database.

## 9. Dokumentasi Screenshot

Bukti pengembangan dan pengujian aplikasi tersedia pada direktori:

```text
docs/screenshots/
```

Dokumentasi meliputi:
- Pengujian endpoint GET.
- Filter katalog berdasarkan kategori.
- Pengambilan detail ikan.
- Penanganan kesalahan 404.
- Pengujian POST.
- Penanganan duplikasi data.
- Validasi request.
- Pengujian PATCH.
- Pengujian DELETE.
- Tampilan halaman admin.
- Tampilan katalog frontend.
- Bukti tambahan integrasi Prisma dan PostgreSQL.

## 10. Branch Pengembangan

Branch yang digunakan untuk pengerjaan integrasi PostgreSQL dan Prisma ORM:

```text
feat/bab10-prisma-postgresql
```

Repository GitHub:

https://github.com/Hanif26/UD-Pratama-Mulya-Tugas

---

**Proyek UD Pratama Mulya — Sistem Inventaris & Katalog Ikan**
Pengembangan aplikasi web menggunakan Next.js, NestJS, PostgreSQL, dan Prisma ORM.