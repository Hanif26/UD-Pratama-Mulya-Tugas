-- CreateEnum
CREATE TYPE "KategoriIkan" AS ENUM ('nila', 'lele', 'dori', 'lainnya');

-- CreateEnum
CREATE TYPE "BentukIkan" AS ENUM ('fillet', 'potong', 'utuh');

-- CreateTable
CREATE TABLE "Ikan" (
    "id" SERIAL NOT NULL,
    "nama" TEXT NOT NULL,
    "kategori" "KategoriIkan" NOT NULL,
    "bentuk" "BentukIkan" NOT NULL,
    "hargaPerKg" INTEGER NOT NULL,
    "stokKg" DOUBLE PRECISION NOT NULL,
    "deskripsi" TEXT,

    CONSTRAINT "Ikan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Ikan_nama_key" ON "Ikan"("nama");
