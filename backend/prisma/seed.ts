import {
  PrismaClient,
  KategoriIkan,
  BentukIkan,
} from '@prisma/client';

import { IKAN_SEED } from '../src/ikan/ikan.seed';

const prisma = new PrismaClient();

async function main() {
  const result = await prisma.ikan.createMany({
    data: IKAN_SEED.map((item) => ({
      nama: item.nama,
      kategori: item.kategori as KategoriIkan,
      bentuk: item.bentuk as BentukIkan,
      hargaPerKg: item.hargaPerKg,
      stokKg: item.stokKg,
      deskripsi: item.deskripsi,
    })),
    skipDuplicates: true,
  });

  console.log(`${result.count} data ikan berhasil dimasukkan.`);
}

main()
  .catch((error) => {
    console.error('Gagal melakukan seeding:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
