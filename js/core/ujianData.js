// Penyimpanan lokal untuk ujian: soal paket (berversi) dan jawaban yang belum tersinkron.
import { api } from './api.js';
import { ls } from './store.js';

const LRU = 4; // maksimum paket yang disimpan di perangkat

/** Ambil soal paket: pakai salinan lokal bila versinya masih sama (tanpa jaringan), selain itu unduh. */
export async function soalPaket(paketId, verBaru) {
  const c = ls.get('soal:' + paketId);
  if (c && verBaru && c.ver === verBaru) { sentuh(paketId); return c.soal; }
  const d = await api('paketSoal', { paketId, v: c ? c.ver : undefined });
  if (d.sama && c) { sentuh(paketId); return c.soal; }
  ls.set('soal:' + paketId, { ver: d.ver, soal: d.soal });
  sentuh(paketId);
  return d.soal;
}
function sentuh(id) {
  let l = ls.get('soal:daftar', []).filter((x) => x !== id);
  l.unshift(id);
  l.slice(LRU).forEach((x) => ls.del('soal:' + x));
  l = l.slice(0, LRU);
  ls.set('soal:daftar', l);
}
/** Prefetch diam-diam saat browser menganggur. */
export function prefetchPaket(paketId, ver) {
  const f = () => soalPaket(paketId, ver).catch(() => {});
  if ('requestIdleCallback' in window) requestIdleCallback(f, { timeout: 4000 }); else setTimeout(f, 1500);
}

// ---- jawaban ----
export const ans = {
  baca(id) { return ls.get('ans:' + id) || { j: {}, d: false, t: 0 }; },
  tulis(id, j, d = true) { ls.set('ans:' + id, { j, d, t: Date.now() }); },
  tandaiSinkron(id, j) { const a = ans.baca(id); ls.set('ans:' + id, { j: a.j, d: JSON.stringify(a.j) !== JSON.stringify(j) ? a.d : false, t: Date.now() }); },
  hapus(id) { ls.del('ans:' + id); ls.del('att:' + id); ls.del('asoal:' + id); },
};
/** Ubah peta jawaban lokal ke bentuk kirim: entri yang pernah ada tetap dikirim (j:null) agar pengosongan ikut tersimpan. */
export const kemasJawaban = (j) => {
  const o = {};
  Object.keys(j).forEach((id) => { o[id] = { j: j[id].j || null, r: j[id].r ? 1 : 0 }; });
  return o;
};
