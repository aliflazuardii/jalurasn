// Data "bootstrap": satu panggilan server berisi semua yang dibutuhkan Beranda & Try Out.
import { api, swr } from './api.js';
import { ls, sesi } from './store.js';
import { konteks } from './router.js';

const dengar = new Set();
export const onBoot = (f) => { dengar.add(f); return () => dengar.delete(f); };

function pasang(d, dariCache) {
  konteks.boot = d;
  if (d && d.user) { konteks.user = d.user; if (!dariCache) sesi.perbaruiUser(d.user); }
  dengar.forEach((f) => { try { f(d, dariCache); } catch (e) { console.error(e); } });
}

/** Muat bootstrap: tampilkan cache dulu (tanpa menunggu), lalu segarkan dari server. */
export function muatBoot() {
  return swr('boot', () => api('bootstrap'), pasang, 24 * 3600e3);
}

/** Ambil ulang dari server (setelah selesai ujian, simpan profil, dll). */
export async function segarkanBoot() {
  const d = await api('bootstrap');
  ls.set('c:boot', { t: Date.now(), d });
  pasang(d, false);
  return d;
}

export function cacheBoot() {
  const c = ls.get('c:boot');
  if (c && c.d) { konteks.boot = c.d; return c.d; }
  return null;
}
