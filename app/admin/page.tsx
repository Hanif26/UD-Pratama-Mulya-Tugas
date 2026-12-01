'use client';

import Link from 'next/link';
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import { IkanAPI } from '../ikan-api';

type KategoriIkan = 'nila' | 'lele' | 'dori' | 'lainnya';
type BentukIkan = 'fillet' | 'potong' | 'utuh';

interface IkanData {
  id: number;
  nama: string;
  kategori: KategoriIkan;
  bentuk: BentukIkan;
  hargaPerKg: number;
  stokKg: number;
  deskripsi?: string;
}

const INITIAL_FORM = {
  nama: '',
  kategori: 'nila' as KategoriIkan,
  bentuk: 'fillet' as BentukIkan,
  hargaPerKg: '',
  stokKg: '',
  deskripsi: '',
};

const PAGE_SIZE = 9;

function formatRupiah(value: number) {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  return `Rp${safe.toLocaleString('id-ID')}`;
}

function formatAngka(value: number) {
  const safe = Number.isFinite(value) ? Math.round(value) : 0;
  return safe.toLocaleString('id-ID');
}

export default function AdminIkanPage() {
  const [items, setItems] = useState<IkanData[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>('Baru saja');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'semua' | KategoriIkan>('semua');
  const [currentPage, setCurrentPage] = useState(1);

  const [form, setForm] = useState(INITIAL_FORM);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    nama: '',
    kategori: 'nila' as KategoriIkan,
    bentuk: 'fillet' as BentukIkan,
    hargaPerKg: '',
    stokKg: '',
    deskripsi: '',
  });

  const stampNow = () => {
    const now = new Date();
    const jam = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
    setLastUpdated(`Hari ini, ${jam} WIB`);
  };

  const fetchItems = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await IkanAPI.list();
      setItems(Array.isArray(data) ? data : []);
      stampNow();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal memuat data ikan dari backend.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const stats = useMemo(() => {
    const totalJenis = items.length;
    const totalStok = items.reduce((acc, item) => acc + (Number(item.stokKg) || 0), 0);
    const rataRataHarga =
      totalJenis > 0
        ? Math.round(items.reduce((acc, item) => acc + (Number(item.hargaPerKg) || 0), 0) / totalJenis)
        : 0;
    const stokKritis = items.filter((item) => (Number(item.stokKg) || 0) < 20).length;

    return {
      totalJenis,
      totalStok,
      rataRataHarga,
      stokKritis,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchCategory = selectedCategory === 'semua' || item.kategori === selectedCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      return (
        item.nama.toLowerCase().includes(q) ||
        item.kategori.toLowerCase().includes(q) ||
        item.bentuk.toLowerCase().includes(q) ||
        (item.deskripsi ?? '').toLowerCase().includes(q)
      );
    });
  }, [items, searchQuery, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredItems.slice(start, start + PAGE_SIZE);
  }, [filteredItems, safePage]);

  const startIndexDisplay = filteredItems.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIndexDisplay = Math.min(safePage * PAGE_SIZE, filteredItems.length);

  const fillQuickForm = () => {
    setForm({
      nama: 'Gurame Fillet Segar',
      kategori: 'lainnya',
      bentuk: 'fillet',
      hargaPerKg: '56000',
      stokKg: '25',
      deskripsi: 'Fillet ikan gurame segar pilihan tanpa duri utama.',
    });
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const payload: Record<string, unknown> = {
        nama: form.nama.trim(),
        kategori: form.kategori,
        bentuk: form.bentuk,
        hargaPerKg: Number(form.hargaPerKg),
        stokKg: Number(form.stokKg),
      };
      if (form.deskripsi.trim()) {
        payload.deskripsi = form.deskripsi.trim();
      }

      const created: IkanData = await IkanAPI.create(payload);
      setItems((prev) => [...prev, created]);
      setForm(INITIAL_FORM);
      stampNow();
      setSuccessMsg(`Produk "${created.nama}" berhasil ditambahkan (ID #${created.id}).`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menambah data ikan.');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (item: IkanData) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setEditingId(item.id);
    setEditForm({
      nama: item.nama,
      kategori: item.kategori,
      bentuk: item.bentuk,
      hargaPerKg: String(item.hargaPerKg),
      stokKg: String(item.stokKg),
      deskripsi: item.deskripsi ?? '',
    });
  };

  const handleUpdate = async (id: number) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const payload: Record<string, unknown> = {
        nama: editForm.nama.trim(),
        kategori: editForm.kategori,
        bentuk: editForm.bentuk,
        hargaPerKg: Number(editForm.hargaPerKg),
        stokKg: Number(editForm.stokKg),
        deskripsi: editForm.deskripsi.trim(),
      };

      const updated: IkanData = await IkanAPI.update(id, payload);
      setItems((prev) => prev.map((item) => (item.id === id ? updated : item)));
      setEditingId(null);
      stampNow();
      setSuccessMsg(`Produk "${updated.nama}" (ID #${id}) berhasil diperbarui.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal mengubah data ikan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item: IkanData) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      await IkanAPI.remove(item.id);
      setItems((prev) => prev.filter((row) => row.id !== item.id));
      if (editingId === item.id) {
        setEditingId(null);
      }
      stampNow();
      setSuccessMsg(`Produk "${item.nama}" (ID #${item.id}) berhasil dihapus.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal menghapus data ikan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ backgroundColor: '#f8fafc', color: '#0f172a' }} className="min-h-screen flex flex-col">
      <nav style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0' }} className="sticky top-0 z-20 border-b">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div
              style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe', color: '#0284c7' }}
              className="flex h-9 w-9 items-center justify-center rounded-xl border text-sm font-bold"
            >
              🐟
            </div>
            <div>
              <p style={{ color: '#0284c7' }} className="text-[11px] font-bold uppercase tracking-wider">
                UD Pratama Mulya
              </p>
              <p style={{ color: '#0f172a' }} className="text-sm font-semibold leading-tight">
                Manajemen Inventaris &amp; Katalog
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              style={{ backgroundColor: '#f0fdf4', borderColor: '#bbf7d0', color: '#15803d' }}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              NestJS API: localhost:4000/ikan
            </span>

            <button
              type="button"
              onClick={fetchItems}
              style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#334155' }}
              className="rounded-lg border px-3 py-1.5 text-xs font-medium transition hover:bg-slate-50"
            >
              ↻ Muat Ulang Data
            </button>

            <Link
              href="/"
              style={{ backgroundColor: '#0284c7', color: '#ffffff' }}
              className="rounded-lg px-3.5 py-1.5 text-xs font-semibold transition hover:opacity-95"
            >
              Lihat Katalog Beranda →
            </Link>
          </div>
        </div>
      </nav>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-7 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p style={{ color: '#0284c7' }} className="text-xs font-bold uppercase tracking-wider">
              UD Pratama Mulya · Manajemen Inventaris
            </p>
            <h1 style={{ color: '#0f172a' }} className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Panel Admin Katalog &amp; Stok Ikan
            </h1>
            <p style={{ color: '#64748b' }} className="mt-1 text-sm">
              Terhubung ke backend NestJS (
              <code style={{ backgroundColor: '#eff6ff', color: '#0369a1' }} className="rounded px-1.5 py-0.5 text-xs">
                http://localhost:4000/ikan
              </code>
              ).
            </p>
          </div>

          <div
            style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#64748b' }}
            className="rounded-lg border px-3 py-1.5 text-xs"
          >
            Pembaruan Terakhir:{' '}
            <strong suppressHydrationWarning style={{ color: '#334155' }}>
              {lastUpdated}
            </strong>
          </div>
        </div>

        {errorMsg && (
          <div
            style={{ backgroundColor: '#fef2f2', borderColor: '#fecaca', color: '#b91c1c' }}
            className="rounded-xl border px-4 py-3 text-sm font-medium"
          >
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div
            style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe', color: '#0369a1' }}
            className="rounded-xl border px-4 py-3 text-sm font-medium"
          >
            {successMsg}
          </div>
        )}

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div
            style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0' }}
            className="flex items-start justify-between rounded-xl border p-4 shadow-2xs"
          >
            <div>
              <p style={{ color: '#64748b' }} className="text-xs font-medium">
                Total Jenis Ikan
              </p>
              <p suppressHydrationWarning style={{ color: '#0f172a' }} className="mt-1.5 text-2xl font-bold">
                {stats.totalJenis}{' '}
                <span style={{ color: '#64748b' }} className="text-sm font-normal">
                  Varian
                </span>
              </p>
            </div>
            <div
              style={{ backgroundColor: '#eff6ff', color: '#0284c7' }}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold"
            >
              📦
            </div>
          </div>

          <div
            style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0' }}
            className="flex items-start justify-between rounded-xl border p-4 shadow-2xs"
          >
            <div>
              <p style={{ color: '#64748b' }} className="text-xs font-medium">
                Total Estimasi Stok
              </p>
              <p suppressHydrationWarning style={{ color: '#0f172a' }} className="mt-1.5 text-2xl font-bold">
                {formatAngka(stats.totalStok)}{' '}
                <span style={{ color: '#64748b' }} className="text-sm font-normal">
                  Kg
                </span>
              </p>
            </div>
            <div
              style={{ backgroundColor: '#f0fdf4', color: '#16a34a' }}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold"
            >
              ⚖️
            </div>
          </div>

          <div
            style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0' }}
            className="flex items-start justify-between rounded-xl border p-4 shadow-2xs"
          >
            <div>
              <p style={{ color: '#64748b' }} className="text-xs font-medium">
                Rata-rata Harga
              </p>
              <p suppressHydrationWarning style={{ color: '#0f172a' }} className="mt-1.5 text-2xl font-bold">
                {formatRupiah(stats.rataRataHarga)}{' '}
                <span style={{ color: '#64748b' }} className="text-xs font-normal">
                  /kg
                </span>
              </p>
            </div>
            <div
              style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold"
            >
              💲
            </div>
          </div>

          <div
            style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0' }}
            className="flex items-start justify-between rounded-xl border p-4 shadow-2xs"
          >
            <div>
              <p style={{ color: '#64748b' }} className="text-xs font-medium">
                Status Stok Kritis
              </p>
              <p suppressHydrationWarning style={{ color: '#0f172a' }} className="mt-1.5 text-2xl font-bold">
                {stats.stokKritis}{' '}
                <span style={{ color: '#64748b' }} className="text-xs font-normal">
                  Item (&lt;20kg)
                </span>
              </p>
            </div>
            <div
              style={{ backgroundColor: '#fffbeb', color: '#d97706' }}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-semibold"
            >
              ⚠️
            </div>
          </div>
        </section>

        <section
          style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0' }}
          className="rounded-xl border p-5 shadow-2xs sm:p-6"
        >
          <div
            className="flex flex-wrap items-center justify-between gap-2 border-b pb-4"
            style={{ borderColor: '#f1f5f9' }}
          >
            <div className="flex items-center gap-2.5">
              <span
                style={{ backgroundColor: '#eff6ff', color: '#0284c7' }}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-sm font-bold"
              >
                +
              </span>
              <div>
                <h2 style={{ color: '#0f172a' }} className="text-base font-semibold">
                  Tambah Data Ikan Baru
                </h2>
                <p style={{ color: '#64748b' }} className="text-xs">
                  Endpoint: <code className="font-mono">POST /ikan</code>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={fillQuickForm}
              style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#475569' }}
              className="rounded-lg border px-3 py-1.5 text-xs font-medium transition hover:bg-slate-100"
            >
              Formulir Cepat
            </button>
          </div>

          <form onSubmit={handleCreate} className="mt-4 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <label style={{ color: '#334155' }} className="mb-1.5 block text-xs font-semibold">
                  Nama Ikan <span style={{ color: '#0284c7' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Gurame Fillet"
                  value={form.nama}
                  onChange={(e) => setForm({ ...form, nama: e.target.value })}
                  style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
                  className="w-full rounded-lg border px-3 py-2 text-sm placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="lg:col-span-2">
                <label style={{ color: '#334155' }} className="mb-1.5 block text-xs font-semibold">
                  Kategori <span style={{ color: '#0284c7' }}>*</span>
                </label>
                <select
                  value={form.kategori}
                  onChange={(e) => setForm({ ...form, kategori: e.target.value as KategoriIkan })}
                  style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                >
                  <option value="nila">Nila</option>
                  <option value="lele">Lele</option>
                  <option value="dori">Dori</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <label style={{ color: '#334155' }} className="mb-1.5 block text-xs font-semibold">
                  Bentuk <span style={{ color: '#0284c7' }}>*</span>
                </label>
                <select
                  value={form.bentuk}
                  onChange={(e) => setForm({ ...form, bentuk: e.target.value as BentukIkan })}
                  style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
                  className="w-full rounded-lg border px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                >
                  <option value="fillet">Fillet</option>
                  <option value="potong">Potong</option>
                  <option value="utuh">Utuh</option>
                </select>
              </div>

              <div className="lg:col-span-2">
                <label style={{ color: '#334155' }} className="mb-1.5 block text-xs font-semibold">
                  Harga / Kg (Rp) <span style={{ color: '#0284c7' }}>*</span>
                </label>
                <div className="relative">
                  <span
                    style={{ color: '#94a3b8' }}
                    className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-xs"
                  >
                    Rp
                  </span>
                  <input
                    type="number"
                    min={0}
                    required
                    placeholder="55000"
                    value={form.hargaPerKg}
                    onChange={(e) => setForm({ ...form, hargaPerKg: e.target.value })}
                    style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
                    className="w-full rounded-lg border py-2 pr-3 pl-8 text-sm placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="lg:col-span-2">
                <label style={{ color: '#334155' }} className="mb-1.5 block text-xs font-semibold">
                  Stok (Kg) <span style={{ color: '#0284c7' }}>*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    required
                    placeholder="25"
                    value={form.stokKg}
                    onChange={(e) => setForm({ ...form, stokKg: e.target.value })}
                    style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
                    className="w-full rounded-lg border py-2 pr-8 pl-3 text-sm placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                  />
                  <span
                    style={{ color: '#94a3b8' }}
                    className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs"
                  >
                    kg
                  </span>
                </div>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-9">
                <label style={{ color: '#334155' }} className="mb-1.5 block text-xs font-semibold">
                  Deskripsi (Opsional)
                </label>
                <input
                  type="text"
                  placeholder="Keterangan kesegaran, ukuran, atau spesifikasi"
                  value={form.deskripsi}
                  onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                  style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
                  className="w-full rounded-lg border px-3 py-2 text-sm placeholder:text-slate-400 focus:border-sky-500 focus:outline-none"
                />
              </div>

              <div className="lg:col-span-3">
                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: '#0284c7', color: '#ffffff' }}
                  className="w-full rounded-lg px-4 py-2.5 text-sm font-semibold shadow-2xs transition hover:opacity-95 disabled:opacity-50"
                >
                  {submitting ? 'Menyimpan...' : '+ Tambah Ikan'}
                </button>
              </div>
            </div>
          </form>
        </section>

        <section
          style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0' }}
          className="rounded-xl border shadow-2xs"
        >
          <div
            style={{ borderColor: '#e2e8f0' }}
            className="flex flex-wrap items-center justify-between gap-4 border-b p-5 sm:px-6"
          >
            <div className="flex items-center gap-2.5">
              <h2 style={{ color: '#0f172a' }} className="text-base font-semibold">
                Daftar Inventaris Ikan
              </h2>
              <span
                suppressHydrationWarning
                style={{ backgroundColor: '#eff6ff', color: '#0369a1' }}
                className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
              >
                {filteredItems.length} item
              </span>
              <span style={{ color: '#64748b' }} className="hidden text-xs sm:inline">
                Kelola data stok fisik, modifikasi rincian, dan perbarui harga
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Cari nama atau kategori ikan..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#0f172a' }}
                  className="w-56 rounded-lg border py-1.5 pr-3 pl-8 text-xs placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
                />
                <span
                  style={{ color: '#94a3b8' }}
                  className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-xs"
                >
                  🔍
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-1">
                {(['semua', 'nila', 'lele', 'dori', 'lainnya'] as const).map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setCurrentPage(1);
                      }}
                      style={
                        active
                          ? { backgroundColor: '#0284c7', color: '#ffffff' }
                          : { backgroundColor: '#ffffff', color: '#475569', borderColor: '#e2e8f0' }
                      }
                      className={`rounded-lg px-2.5 py-1.5 text-xs font-medium capitalize transition ${
                        active ? 'font-semibold' : 'border hover:bg-slate-50'
                      }`}
                    >
                      {cat === 'semua' ? 'Semua' : cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {loading ? (
            <p style={{ color: '#64748b' }} className="p-6 text-sm">
              Memuat data ikan...
            </p>
          ) : paginatedItems.length === 0 ? (
            <p style={{ color: '#64748b' }} className="p-6 text-sm">
              Tidak ada data ikan yang cocok dengan filter saat ini.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr
                    style={{ backgroundColor: '#f8fafc', borderColor: '#e2e8f0', color: '#64748b' }}
                    className="border-b text-[11px] font-semibold uppercase tracking-wider"
                  >
                    <th className="px-4 py-3 sm:pl-6">ID</th>
                    <th className="px-4 py-3">Nama</th>
                    <th className="px-4 py-3">Kategori</th>
                    <th className="px-4 py-3">Bentuk</th>
                    <th className="px-4 py-3">Harga / Kg</th>
                    <th className="px-4 py-3">Stok</th>
                    <th className="px-4 py-3">Deskripsi</th>
                    <th className="px-4 py-3 text-right sm:pr-6">Aksi</th>
                  </tr>
                </thead>
                <tbody style={{ borderColor: '#f1f5f9' }} className="divide-y">
                  {paginatedItems.map((item) => {
                    const isEditing = editingId === item.id;
                    const isCritical = (Number(item.stokKg) || 0) < 20;

                    return (
                      <tr
                        key={item.id}
                        style={{ backgroundColor: '#ffffff' }}
                        className="align-middle transition hover:bg-sky-50/40"
                      >
                        <td
                          style={{ color: '#94a3b8' }}
                          className="px-4 py-3.5 font-mono text-xs sm:pl-6"
                        >
                          #{item.id}
                        </td>

                        <td
                          style={{ color: '#0f172a' }}
                          className="px-4 py-3.5 font-semibold"
                        >
                          {isEditing ? (
                            <input
                              type="text"
                              value={editForm.nama}
                              onChange={(e) => setEditForm({ ...editForm, nama: e.target.value })}
                              style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
                              className="w-40 rounded-md border px-2 py-1 text-sm"
                            />
                          ) : (
                            item.nama
                          )}
                        </td>

                        <td className="px-4 py-3.5">
                          {isEditing ? (
                            <select
                              value={editForm.kategori}
                              onChange={(e) =>
                                setEditForm({ ...editForm, kategori: e.target.value as KategoriIkan })
                              }
                              style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
                              className="rounded-md border px-2 py-1 text-xs"
                            >
                              <option value="nila">nila</option>
                              <option value="lele">lele</option>
                              <option value="dori">dori</option>
                              <option value="lainnya">lainnya</option>
                            </select>
                          ) : (
                            <span
                              style={{ backgroundColor: '#eff6ff', color: '#0284c7', borderColor: '#dbeafe' }}
                              className="inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium"
                            >
                              {item.kategori}
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3.5">
                          {isEditing ? (
                            <select
                              value={editForm.bentuk}
                              onChange={(e) =>
                                setEditForm({ ...editForm, bentuk: e.target.value as BentukIkan })
                              }
                              style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
                              className="rounded-md border px-2 py-1 text-xs"
                            >
                              <option value="fillet">fillet</option>
                              <option value="potong">potong</option>
                              <option value="utuh">utuh</option>
                            </select>
                          ) : (
                            <span
                              style={{ backgroundColor: '#f8fafc', color: '#475569', borderColor: '#e2e8f0' }}
                              className="inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium"
                            >
                              {item.bentuk}
                            </span>
                          )}
                        </td>

                        <td
                          style={{ color: '#0f172a' }}
                          className="px-4 py-3.5 font-semibold whitespace-nowrap"
                        >
                          {isEditing ? (
                            <input
                              type="number"
                              min={0}
                              value={editForm.hargaPerKg}
                              onChange={(e) =>
                                setEditForm({ ...editForm, hargaPerKg: e.target.value })
                              }
                              style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
                              className="w-28 rounded-md border px-2 py-1 text-sm"
                            />
                          ) : (
                            formatRupiah(item.hargaPerKg)
                          )}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {isEditing ? (
                            <input
                              type="number"
                              min={0}
                              value={editForm.stokKg}
                              onChange={(e) => setEditForm({ ...editForm, stokKg: e.target.value })}
                              style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
                              className="w-20 rounded-md border px-2 py-1 text-sm"
                            />
                          ) : (
                            <span
                              style={
                                isCritical
                                  ? { backgroundColor: '#fffbeb', color: '#b45309', borderColor: '#fde68a' }
                                  : { backgroundColor: '#f0fdf4', color: '#15803d', borderColor: '#bbf7d0' }
                              }
                              className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold"
                            >
                              <span
                                className="h-1.5 w-1.5 rounded-full"
                                style={{ backgroundColor: isCritical ? '#f59e0b' : '#22c55e' }}
                              />
                              {item.stokKg} kg
                            </span>
                          )}
                        </td>

                        <td
                          style={{ color: '#64748b' }}
                          className="max-w-xs truncate px-4 py-3.5 text-xs"
                          title={item.deskripsi || '-'}
                        >
                          {isEditing ? (
                            <input
                              type="text"
                              value={editForm.deskripsi}
                              onChange={(e) =>
                                setEditForm({ ...editForm, deskripsi: e.target.value })
                              }
                              style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#0f172a' }}
                              className="w-44 rounded-md border px-2 py-1 text-xs"
                            />
                          ) : (
                            item.deskripsi || '-'
                          )}
                        </td>

                        <td className="px-4 py-3.5 text-right whitespace-nowrap sm:pr-6">
                          {isEditing ? (
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => handleUpdate(item.id)}
                                style={{ backgroundColor: '#0284c7', color: '#ffffff' }}
                                className="rounded-md px-2.5 py-1 text-xs font-semibold transition hover:opacity-90 disabled:opacity-50"
                              >
                                Simpan
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', color: '#475569' }}
                                className="rounded-md border px-2.5 py-1 text-xs font-medium transition hover:bg-slate-50"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex gap-1.5">
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => startEdit(item)}
                                style={{ backgroundColor: '#eff6ff', borderColor: '#bfdbfe', color: '#0369a1' }}
                                className="rounded-md border px-2.5 py-1 text-xs font-semibold transition hover:opacity-90 disabled:opacity-50"
                              >
                                Ubah
                              </button>
                              <button
                                type="button"
                                disabled={submitting}
                                onClick={() => handleDelete(item)}
                                style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#475569' }}
                                className="rounded-md border px-2.5 py-1 text-xs font-medium transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                              >
                                Hapus
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <div
            style={{ borderColor: '#e2e8f0', color: '#64748b' }}
            className="flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3.5 text-xs sm:px-6"
          >
            <div>
              Menampilkan <strong style={{ color: '#0f172a' }}>{startIndexDisplay}</strong> sampai{' '}
              <strong style={{ color: '#0f172a' }}>{endIndexDisplay}</strong> dari{' '}
              <strong style={{ color: '#0f172a' }}>{filteredItems.length}</strong> total data ikan
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#475569' }}
                className="rounded-lg border px-3 py-1.5 text-xs font-medium transition hover:bg-slate-50 disabled:opacity-40"
              >
                Sebelumnya
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
                const isCurrent = pageNum === safePage;
                return (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    style={
                      isCurrent
                        ? { backgroundColor: '#0284c7', color: '#ffffff' }
                        : { backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#475569' }
                    }
                    className={`h-7 w-7 rounded-lg text-xs font-semibold transition ${
                      isCurrent ? '' : 'border hover:bg-slate-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#475569' }}
                className="rounded-lg border px-3 py-1.5 text-xs font-medium transition hover:bg-slate-50 disabled:opacity-40"
              >
                Selanjutnya
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer
        style={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', color: '#64748b' }}
        className="border-t"
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3.5 text-xs sm:px-6">
          <span>© 2026 UD Pratama Mulya. Sistem Informasi Manajemen Inventaris Ikan Segar.</span>
          <span className="inline-flex items-center gap-1.5 font-medium" style={{ color: '#15803d' }}>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Backend API Siap (Port 4000) · Versi 1.4.2
          </span>
        </div>
      </footer>
    </div>
  );
}