// Router hash sederhana dengan pemuatan modul halaman secara malas (code splitting alami).
import { $, render, html, skel, galatBox, topbar, delegasi } from './ui.js';

const PETA = {
  masuk: () => import('../pages/login.js'),
  beranda: () => import('../pages/beranda.js'),
  tryout: () => import('../pages/tryout.js'),
  ujian: () => import('../pages/ujian.js'),
  hasil: () => import('../pages/hasil.js'),
  latihan: () => import('../pages/latihan.js'),
  flashcard: () => import('../pages/flashcard.js'),
  riwayat: () => import('../pages/riwayat.js'),
  peringkat: () => import('../pages/peringkat.js'),
  komunitas: () => import('../pages/komunitas.js'),
  ai: () => import('../pages/ai.js'),
  materi: () => import('../pages/materi.js'),
  profil: () => import('../pages/profil.js'),
  info: () => import('../pages/info.js'),
  admin: () => import('../pages/admin.js'),
};
export const adaRute = (n) => n in PETA;

let cleanup = null, seq = 0, aktif = '';
export const konteks = { user: null, boot: null };

export function parse(hash = location.hash) {
  const [path, qs = ''] = hash.replace(/^#\/?/, '').split('?');
  const [nama = '', ...params] = path.split('/').filter(Boolean).length ? path.split('/').filter(Boolean) : [''];
  return { nama: nama || 'beranda', params: params.map(decodeURIComponent), q: Object.fromEntries(new URLSearchParams(qs)) };
}
export const nav = (h, ganti = false) => {
  const target = '#/' + h.replace(/^#?\/?/, '');
  if (ganti) location.replace(target); else location.hash = target;
};

export async function jalankan(root, opsi) {
  const my = ++seq;
  const { nama, params, q } = parse();
  if (cleanup) { try { cleanup(); } catch { /* abaikan */ } cleanup = null; }
  if (!adaRute(nama)) return nav('beranda', true);
  const wajibMasuk = nama !== 'masuk' && nama !== 'info';
  if (wajibMasuk && !konteks.user) return nav('masuk', true);
  if (nama === 'masuk' && konteks.user) return nav('beranda', true);
  aktif = nama;
  topbar(true);
  try {
    const mod = await PETA[nama]();
    if (my !== seq) return;
    const meta = mod.meta || {};
    opsi.sebelum(nama, meta);
    root.scrollTop = 0; window.scrollTo(0, 0);
    document.title = (meta.judul ? meta.judul + ' · ' : '') + (konteks.boot?.set?.nama || 'JalurASN Plus');
    const r = await mod.mount(root, { params, q, user: konteks.user, boot: konteks.boot, nav, batal: () => my !== seq });
    if (my === seq && typeof r === 'function') cleanup = r; else if (typeof r === 'function') r();
  } catch (e) {
    if (my !== seq) return;
    console.error(e);
    opsi.sebelum(nama, {});
    render(root, html`<div class="page pt-8">${galatBox(e, 'muat-ulang')}</div>`);
    delegasi(root, { 'muat-ulang': () => jalankan(root, opsi) });
  } finally { topbar(false); }
}
export const halamanAktif = () => aktif;
