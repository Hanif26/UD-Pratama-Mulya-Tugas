export type KategoriIkan = 'nila' | 'lele' | 'dori' | 'lainnya';
export type BentukIkan = 'fillet' | 'potong' | 'utuh';

export class IkanEntity {
  id: number;
  nama: string;
  kategori: KategoriIkan;
  bentuk: BentukIkan;
  hargaPerKg: number;
  stokKg: number;
  deskripsi?: string;
}
