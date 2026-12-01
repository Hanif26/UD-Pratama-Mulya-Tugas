'use client';

import { useEffect } from 'react';
import { IkanAPI } from './ikan-api';

const WHATSAPP_NUMBER = '6285727058005';

interface IkanKatalogItem {
  id: number;
  nama: string;
  kategori: 'nila' | 'lele' | 'dori' | 'lainnya';
  bentuk: 'fillet' | 'potong' | 'utuh';
  hargaPerKg: number;
  stokKg: number;
  deskripsi?: string;
}

const FOTO_BY_KATEGORI: Record<string, string> = {
  nila: 'https://images.unsplash.com/photo-1510130387422-82bed34b37e9?auto=format&fit=crop&w=700&q=80',
  lele: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=80',
  dori: 'https://images.unsplash.com/photo-1535399831218-d5bd36d1a6b3?auto=format&fit=crop&w=700&q=80',
  lainnya: 'https://images.unsplash.com/photo-1510130387422-82bed34b37e9?auto=format&fit=crop&w=700&q=80',
};

function formatRupiah(value: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
}

function escapeHtml(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export default function SiteInteractions() {
  useEffect(() => {
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');
    const navMenu = document.getElementById('navMenu');
    const sidebarBackdrop = document.getElementById('sidebarBackdrop');

    const cleanups: Array<() => void> = [];

    if (menuToggle && sidebar && navMenu && sidebarBackdrop) {
      const setSidebar = (open: boolean) => {
        sidebar.classList.toggle('open', open);
        sidebarBackdrop.classList.toggle('visible', open);
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Tutup navigasi' : 'Buka navigasi');
        document.body.classList.toggle('sidebar-open', open);
      };

      const onMenuToggle = () => setSidebar(menuToggle.getAttribute('aria-expanded') !== 'true');
      const onBackdrop = () => setSidebar(false);
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') setSidebar(false);
      };
      menuToggle.addEventListener('click', onMenuToggle);
      sidebarBackdrop.addEventListener('click', onBackdrop);
      navMenu.querySelectorAll('a').forEach((link) => link.addEventListener('click', onBackdrop));
      document.addEventListener('keydown', onKeyDown);

      cleanups.push(() => {
        menuToggle.removeEventListener('click', onMenuToggle);
        sidebarBackdrop.removeEventListener('click', onBackdrop);
        navMenu.querySelectorAll('a').forEach((link) => link.removeEventListener('click', onBackdrop));
        document.removeEventListener('keydown', onKeyDown);
      });
    }

    const bindFilters = () => {
      const registerFilters = (
        buttonSelector: string,
        categorySelector: string,
        dataAttribute: 'rawFilter' | 'cookedFilter',
        cardAttribute: 'rawCategory' | 'cookedCategory',
      ) => {
        document.querySelectorAll<HTMLButtonElement>(buttonSelector).forEach((button) => {
          const handler = () => {
            document.querySelectorAll(buttonSelector).forEach((item) => item.classList.remove('active'));
            button.classList.add('active');
            const filter = button.dataset[dataAttribute] || 'all';
            document.querySelectorAll<HTMLElement>(categorySelector).forEach((card) => {
              card.classList.toggle('is-hidden', filter !== 'all' && card.dataset[cardAttribute] !== filter);
            });
          };
          button.addEventListener('click', handler);
          cleanups.push(() => button.removeEventListener('click', handler));
        });
      };

      registerFilters('[data-raw-filter]', '[data-raw-category]', 'rawFilter', 'rawCategory');
      registerFilters('[data-cooked-filter]', '[data-cooked-category]', 'cookedFilter', 'cookedCategory');
    };

    const bindProductAndMotion = () => {
      document.querySelectorAll<HTMLElement>('[data-product]').forEach((link) => {
        const handler = (event: Event) => {
          if (!link.classList.contains('product-link') && !link.classList.contains('product-arrow')) return;
          event.preventDefault();
          const product = link.dataset.product || 'produk ikan';
          const message = `Halo UD Pratama Mulya, saya ingin bertanya tentang ${product}. Mohon informasi spesifikasi, harga, dan minimum pemesanan.`;
          window.open(
            `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
            '_blank',
            'noopener,noreferrer',
          );
        };
        link.addEventListener('click', handler);
        cleanups.push(() => link.removeEventListener('click', handler));
      });

      document.querySelectorAll<HTMLElement>('.button, .nav-cta, .filter-btn, .product-arrow').forEach((control) => {
        const handler = (event: MouseEvent) => {
          control.classList.remove('tap-pulse');
          void control.offsetWidth;
          control.classList.add('tap-pulse');
          window.setTimeout(() => control.classList.remove('tap-pulse'), 420);
          const rect = control.getBoundingClientRect();
          const size = Math.max(rect.width, rect.height) * 0.6;
          const ripple = document.createElement('span');
          ripple.className = 'tap-ripple';
          ripple.style.width = `${size}px`;
          ripple.style.height = `${size}px`;
          ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
          ripple.style.top = `${event.clientY - rect.top - size / 2}px`;
          control.appendChild(ripple);
          window.setTimeout(() => ripple.remove(), 520);
        };
        control.addEventListener('click', handler);
        cleanups.push(() => control.removeEventListener('click', handler));
      });
    };

    const loadDynamicCatalog = async () => {
      const rawGrid = document.querySelector<HTMLElement>('.raw-grid');
      if (!rawGrid) return;

      try {
        const items: IkanKatalogItem[] = await IkanAPI.katalog();
        if (!Array.isArray(items) || items.length === 0) return;

        const allBtnSpan = document.querySelector<HTMLElement>('[data-raw-filter="all"] span');
        if (allBtnSpan) {
          allBtnSpan.textContent = String(items.length);
        }

        rawGrid.innerHTML = items
          .map((item, idx) => {
            const nomor = String(idx + 1).padStart(2, '0');
            const foto = FOTO_BY_KATEGORI[item.kategori] || FOTO_BY_KATEGORI.lainnya;
            const namaAman = escapeHtml(item.nama);
            const bentukAman = escapeHtml(item.bentuk.toUpperCase());
            const deskripsiAman = escapeHtml(
              item.deskripsi || `Produk ${item.nama} (${item.bentuk}) siap suplai.`,
            );
            const infoStokHarga = `${formatRupiah(item.hargaPerKg)}/kg · Stok ${item.stokKg} kg`;

            return `
              <article class="product-card" data-raw-category="${escapeHtml(item.kategori)}">
                <div class="product-photo">
                  <img src="${foto}" alt="${namaAman}" loading="lazy">
                  <span class="product-tag">${bentukAman}</span>
                  <button class="product-arrow" data-product="${namaAman}" aria-label="Tanyakan ${namaAman}">↗</button>
                </div>
                <div class="product-info">
                  <div class="product-meta">
                    <span>${escapeHtml(infoStokHarga)}</span>
                    <span>${nomor}</span>
                  </div>
                  <h3>${namaAman}</h3>
                  <p>${deskripsiAman}</p>
                  <a href="#kontak" class="product-link" data-product="${namaAman}">Tanya spesifikasi <span>→</span></a>
                </div>
              </article>
            `;
          })
          .join('');
      } catch {
        // Biarkan katalog statis bawaan tetap tampil jika server backend belum aktif
      }
    };

    loadDynamicCatalog().finally(() => {
      bindFilters();
      bindProductAndMotion();
    });

    return () => {
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return null;
}
