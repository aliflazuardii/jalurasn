import { GAS_URL } from '../config.js';
import { sesi } from './store.js';

export class ApiError extends Error {
  constructor(code, message, extra) { super(message); this.code = code; Object.assign(this, extra || {}); }
}

/** Selisih jam server - jam perangkat (ms). Dipakai agar hitung mundur ujian akurat. */
export const srv = { offset: 0 };
let onAuth = () => {};
export const setAuthHandler = (f) => { onAuth = f; };
export const terkonfigurasi = () => /^https:\/\/script\.google(usercontent)?\.com\//.test(GAS_URL);

async function kirim(url, init, timeout) {
  const ac = new AbortController();
  const tm = setTimeout(() => ac.abort(), timeout);
  try { return await fetch(url, { ...init, signal: ac.signal, redirect: 'follow', credentials: 'omit' }); }
  finally { clearTimeout(tm); }
}

/**
 * Panggil aksi backend.
 * opt.timeout (ms, default 30000) · opt.retry (jumlah ulang saat jaringan putus, default 1; 0 untuk aksi yang tidak aman diulang)
 * opt.get = true untuk GET publik · opt.keepalive untuk pengiriman saat halaman ditutup
 */
export async function api(action, data = {}, opt = {}) {
  if (!terkonfigurasi()) throw new ApiError('CONFIG', 'Alamat server belum diisi. Buka js/config.js dan isi GAS_URL.');
  const retry = opt.retry ?? 1;
  const timeout = opt.timeout ?? 30000;
  let galat;
  for (let i = 0; i <= retry; i++) {
    const t0 = Date.now();
    try {
      let res;
      if (opt.get) {
        res = await kirim(GAS_URL + '?action=' + encodeURIComponent(action), { method: 'GET' }, timeout);
      } else {
        const body = JSON.stringify({ action, token: sesi.token || undefined, ...data });
        // text/plain = "simple request" → tanpa preflight CORS (GAS tidak menjawab OPTIONS)
        res = await kirim(GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, keepalive: !!opt.keepalive }, timeout);
      }
      if (!res.ok) throw new ApiError('NET', 'Server menjawab dengan kode ' + res.status + '.');
      let j;
      try { j = await res.json(); } catch { throw new ApiError('NET', 'Jawaban server tidak terbaca. Pastikan alamat /exec benar dan akses diset "Siapa saja".'); }
      const t1 = Date.now();
      if (j.t) srv.offset = j.t - (t0 + (t1 - t0) / 2);
      if (!j.success) {
        if (j.code === 'AUTH') onAuth();
        throw new ApiError(j.code || 'SERVER', j.message || 'Terjadi kesalahan.');
      }
      return j.data;
    } catch (e) {
      if (e instanceof ApiError && e.code !== 'NET') throw e;
      galat = e instanceof ApiError ? e : new ApiError('NET', e && e.name === 'AbortError' ? 'Server terlalu lama menjawab.' : 'Tidak ada koneksi internet.');
      if (i < retry) await new Promise((r) => setTimeout(r, 700 * (i + 1)));
    }
  }
  throw galat;
}

export const sekarang = () => Date.now() + srv.offset;

// ---- cache stale-while-revalidate ----
import { ls } from './store.js';
/**
 * Tampilkan data lama (jika ada) segera lewat onData, lalu ambil yang baru.
 * Mengembalikan promise data segar. Cache disimpan per pengguna di localStorage.
 */
export async function swr(kunci, ambil, onData, maxUmur = 6 * 3600e3) {
  const c = ls.get('c:' + kunci);
  if (c && Date.now() - c.t < maxUmur && onData) onData(c.d, true);
  const d = await ambil();
  ls.set('c:' + kunci, { t: Date.now(), d });
  if (onData) onData(d, false);
  return d;
}
