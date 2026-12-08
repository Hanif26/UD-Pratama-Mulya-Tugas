# Dokumentasi dan Bukti Pengujian

Dokumen ini berisi daftar screenshot sebagai bukti pengembangan dan pengujian aplikasi UD Pratama Mulya.

Seluruh screenshot disimpan dalam direktori `docs/screenshots/`.

## 1. Pengujian REST API

| No. | Nama File | Keterangan |
|---|---|---|
| 1 | 01-get-all-ikan.png | Mengambil seluruh data ikan |
| 2 | 02-get-katalog-filter.png | Filter katalog berdasarkan kategori |
| 3 | 03-get-one-ikan.png | Mengambil detail ikan berdasarkan ID |
| 4 | 04-error-404-not-found.png | Pengujian data yang tidak ditemukan |
| 5 | 05-post-create-ikan.png | Menambahkan data ikan |
| 6 | 06-error-409-conflict.png | Pengujian nama produk duplikat |
| 7 | 07-error-400-validation.png | Pengujian validasi data |
| 8 | 08-patch-update-ikan.png | Memperbarui data ikan |
| 9 | 09-delete-ikan.png | Menghapus data ikan |

## 2. Tampilan Frontend

| No. | Nama File | Keterangan |
|---|---|---|
| 10 | 10-frontend-admin-crud.png | Tampilan halaman admin dan pengelolaan data |
| 11 | 11-frontend-katalog.png | Tampilan katalog produk ikan |

## 3. Bukti Integrasi PostgreSQL dan Prisma ORM

Screenshot tambahan integrasi database akan didokumentasikan pada direktori yang sama, meliputi:

- Struktur model database pada Prisma Schema.
- Hasil migration PostgreSQL.
- Data ikan pada Prisma Studio.
- Pengujian koneksi NestJS dengan PostgreSQL.
- Pengujian persistensi data setelah backend dijalankan kembali.

## 4. Bukti Integrasi PostgreSQL dan Prisma ORM

| No. | Nama File | Keterangan |
|---|---|---|
| 12 | [12-prisma-schema.png](screenshots/12-prisma-schema.png) | Struktur model dan konfigurasi Prisma Schema |
| 13 | [13-prisma-migration.png](screenshots/13-prisma-migration.png) | Status migration PostgreSQL |
| 14 | [14-prisma-studio.png](screenshots/14-prisma-studio.png) | Tampilan 10 data ikan pada Prisma Studio |
| 15 | [15-postgresql-database.png](screenshots/15-postgresql-database.png) | Bukti tabel dan data pada PostgreSQL |
| 16 | [16-api-persistence.png](screenshots/16-api-persistence.png) | Pengujian persistensi data setelah backend dijalankan kembali |
