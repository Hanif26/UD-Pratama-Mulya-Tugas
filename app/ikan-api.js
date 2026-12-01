// Salin file ini ke folder frontend kamu (misal src/services/ikan-api.js).
// Berisi semua pemanggilan API backend; halaman/komponen cukup memanggil fungsi di bawah.

const BASE_URL = 'http://localhost:4000/ikan';

async function request(path = '', options = {}) {
  const res = await fetch(BASE_URL + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    // class-validator mengirim message berupa array
    const pesan = Array.isArray(data?.message)
      ? data.message.join(', ')
      : data?.message || 'Terjadi kesalahan pada server';
    throw new Error(pesan);
  }
  return data;
}

export const IkanAPI = {
  list: (kategori) => request(kategori ? `?kategori=${kategori}` : ''),
  katalog: (kategori) => request(`/katalog${kategori ? `?kategori=${kategori}` : ''}`),
  get: (id) => request(`/${id}`),
  create: (payload) => request('', { method: 'POST', body: JSON.stringify(payload) }),
  update: (id, payload) => request(`/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  remove: (id) => request(`/${id}`, { method: 'DELETE' }),
};

/* Contoh pemakaian:

import { IkanAPI } from './ikan-api.js';

await IkanAPI.create({
  nama: 'Gurame Utuh', kategori: 'lainnya', bentuk: 'utuh', hargaPerKg: 45000,
  stokKg: 40, kebutuhanPasarKg: 50, tanggalMasuk: '2026-11-26',
});
await IkanAPI.update(1, { stokKg: 100 });
await IkanAPI.remove(1);
const produk = await IkanAPI.katalog();
*/
