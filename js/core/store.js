// Penyimpanan lokal yang aman: tidak pernah melempar galat (mode privat / penyimpanan penuh).
const P = 'jp:';
const mem = new Map();

export const ls = {
  get(k, def = null) {
    try {
      const v = localStorage.getItem(P + k);
      if (v === null) return mem.has(k) ? mem.get(k) : def;
      return JSON.parse(v);
    } catch { return mem.has(k) ? mem.get(k) : def; }
  },
  set(k, v) {
    mem.set(k, v);
    try { localStorage.setItem(P + k, JSON.stringify(v)); return true; } catch { return false; }
  },
  del(k) {
    mem.delete(k);
    try { localStorage.removeItem(P + k); } catch { /* abaikan */ }
  },
  /** Hapus semua kunci aplikasi yang berawalan tertentu. */
  delPrefix(pre) {
    try {
      const del = [];
      for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(P + pre)) del.push(k); }
      del.forEach((k) => localStorage.removeItem(k));
    } catch { /* abaikan */ }
    [...mem.keys()].filter((k) => k.startsWith(pre)).forEach((k) => mem.delete(k));
  },
};

// ---- sesi ----
export const sesi = {
  get token() { return (ls.get('s') || {}).token || ''; },
  get user() { return (ls.get('s') || {}).user || null; },
  simpan(token, user) { ls.set('s', { token, user }); },
  perbaruiUser(user) { const s = ls.get('s'); if (s) ls.set('s', { ...s, user }); },
  keluar() { ls.del('s'); ls.delPrefix('c:'); ls.delPrefix('ans:'); },
};

// ---- tema ----
export function terapkanTema() {
  const t = ls.get('tema', 'auto');
  const r = document.documentElement;
  if (t === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', t);
  const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  const m = document.querySelector('meta[name="theme-color"]');
  if (m) m.content = dark ? '#12131B' : '#FBF8FF';
}
export function setTema(t) { ls.set('tema', t); terapkanTema(); }
