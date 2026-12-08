// Utilitas tampilan: template HTML aman (auto-escape), ikon, toast, sheet, format.
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

class Raw { constructor(s) { this.s = s; } toString() { return this.s; } }
export const raw = (s) => new Raw(String(s ?? ''));
const hasil = (v) => {
  if (v == null || v === false || v === true) return '';
  if (v instanceof Raw) return v.s;
  if (Array.isArray(v)) return v.map(hasil).join('');
  return esc(v);
};
/** Tagged template: semua nilai yang disisipkan di-escape kecuali dibungkus raw() / hasil html``. */
export const html = (strs, ...vals) => {
  let o = strs[0];
  for (let i = 0; i < vals.length; i++) o += hasil(vals[i]) + strs[i + 1];
  return new Raw(o);
};
export const render = (el, v) => { el.innerHTML = hasil(v); };

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// ---------------- ikon (gambar sendiri, garis 24×24) ----------------
const I = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  doc: 'M7 3h8l4 4v14H7z M15 3v4h4 M10 12h6 M10 16h6',
  pencil: 'M4 20l1-4L16 5l3 3L8 19z M14 7l3 3',
  history: 'M12 7v5l3 2 M3 12a9 9 0 1 0 3-6.7 M3 4v4h4',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c0-4 4-6 8-6s8 2 8 6',
  menu: 'M4 6h16M4 12h16M4 18h16',
  flame: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-6 1-9z',
  chevL: 'M15 5l-7 7 7 7', chevR: 'M9 5l7 7-7 7', chevD: 'M5 9l7 7 7-7', chevU: 'M5 15l7-7 7 7',
  check: 'M5 12l5 5L20 7', x: 'M6 6l12 12M18 6L6 18',
  flag: 'M5 21V4 M5 4h11l-2 4 2 4H5',
  bookmark: 'M7 4h10v17l-5-4-5 4z',
  spark: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M18 16l.8 2.2L21 19l-2.2.8L18 22l-.8-2.2L15 19l2.2-.8z',
  repeat: 'M17 2l4 4-4 4 M3 11V9a3 3 0 0 1 3-3h15 M7 22l-4-4 4-4 M21 13v2a3 3 0 0 1-3 3H3',
  layers: 'M12 3l9 4.5-9 4.5-9-4.5z M3 12l9 4.5 9-4.5 M3 16.5l9 4.5 9-4.5',
  target: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0z M8 6H4v1a4 4 0 0 0 4 4 M16 6h4v1a4 4 0 0 1-4 4 M12 13v4 M8 21h8 M10 17h4',
  users: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5 M17 4.5a3.5 3.5 0 0 1 0 7 M19 14.7c2 .7 3 2.4 3 5.3',
  message: 'M4 5h16v11H9l-5 4z',
  upload: 'M12 16V4 M7 9l5-5 5 5 M4 16v4h16v-4',
  download: 'M12 4v12 M7 11l5 5 5-5 M4 20h16',
  trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 11v6 M14 11v6',
  plus: 'M12 5v14M5 12h14',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20 20l-4-4',
  sliders: 'M13 6a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M5 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M12 18a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M4 6h9 M17 6h3 M4 12h1 M9 12h11 M4 18h8 M16 18h4',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M9 12l2 2 4-4',
  logout: 'M10 4H5v16h5 M15 8l4 4-4 4 M19 12H9',
  info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 11v6 M12 7.5v.01',
  alert: 'M12 4l10 17H2z M12 10v5 M12 18v.01',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
  sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5L19 19 M19 5l-1.5 1.5 M6.5 17.5L5 19',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  eyeoff: 'M3 3l18 18 M10.6 6.2A9.6 9.6 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.7 M6.5 7.6A17 17 0 0 0 2 12s4 7 10 7a9.5 9.5 0 0 0 4-.9',
  send: 'M21 3L10 14 M21 3l-7 18-4-7-7-4z',
  play: 'M7 4l13 8-13 8z',
  lock: 'M6 11h12v9H6z M8 11V8a4 4 0 0 1 8 0v3',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
  chart: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
  grid: 'M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z',
  mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
  image: 'M3 4h18v16H3z M3 16l5-5 5 5 3-3 5 5 M9 9.5v.01',
  thumb: 'M7 11v9H3v-9z M7 11l4-8c2 0 3 1 3 3v3h6l-2 11H7',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z M9 4v14 M15 6v14',
  list: 'M8 6h13M8 12h13M8 18h13 M3.5 6v.01 M3.5 12v.01 M3.5 18v.01',
  calendar: 'M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4',
  bulb: 'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z',
  cloud: 'M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.5 4.5 0 0 1-1 9z',
  more: 'M5 12v.01M12 12v.01M19 12v.01',
  arrowR: 'M5 12h14M13 6l6 6-6 6',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2',
  wifioff: 'M3 3l18 18 M8.5 16.4a5 5 0 0 1 7 0 M5 12.9a10 10 0 0 1 3.2-2 M12 20v.01 M2 8.8a15 15 0 0 1 4.5-2.6 M10 5.1a15 15 0 0 1 12 3.7',
};
export const ic = (n, cls = 'h-6 w-6') => raw(
  `<svg class="${cls} shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${I[n] || I.info}"/></svg>`);

// ---------------- format ----------------
const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
export const fmtTgl = (ms) => { const d = new Date(ms); return `${d.getDate()} ${BLN[d.getMonth()]} ${d.getFullYear()}`; };
export const fmtTglJam = (ms) => { const d = new Date(ms); return `${fmtTgl(ms)}, ${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`; };
export const fmtJam = (det) => {
  det = Math.max(0, Math.floor(det));
  const h = Math.floor(det / 3600), m = Math.floor((det % 3600) / 60), s = det % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(s).padStart(2, '0');
};
export const fmtDurLabel = (det) => { if (det < 60) return Math.round(det) + ' dtk'; const m = Math.round(det / 60); return m >= 60 ? `${Math.floor(m / 60)} j ${m % 60} mnt` : `${m} mnt`; };
export const fmtWaktuLalu = (ms) => {
  const d = (Date.now() - ms) / 1000;
  if (d < 60) return 'baru saja'; if (d < 3600) return Math.floor(d / 60) + ' menit lalu';
  if (d < 86400) return Math.floor(d / 3600) + ' jam lalu'; if (d < 86400 * 30) return Math.floor(d / 86400) + ' hari lalu';
  return fmtTgl(ms);
};
export const fmtBytes = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
export const pctClamp = (a, b) => (b ? Math.max(0, Math.min(100, Math.round((a * 100) / b))) : 0);
export const HURUF = ['A', 'B', 'C', 'D', 'E'];

// ---------------- komponen kecil ----------------
export const skel = (n = 3, h = 'h-20') => raw(Array.from({ length: n }, () => `<div class="skel ${h}"></div>`).join(''));

export const kosong = (ikon, judul, teks, aksi = '') => html`
  <div class="flex flex-col items-center gap-2 px-6 py-10 text-center">
    <div class="icon-box h-14 w-14 rounded-full">${ic(ikon, 'h-7 w-7')}</div>
    <p class="font-title text-title-md text-on-surface">${judul}</p>
    <p class="text-body-md text-on-surface-variant">${teks}</p>
    ${raw(aksi)}
  </div>`;

export const galatBox = (e, act = 'ulang') => html`
  <div class="card flex flex-col items-center gap-3 py-8 text-center">
    <div class="text-error">${ic(e && e.code === 'NET' ? 'wifioff' : 'alert', 'h-8 w-8')}</div>
    <p class="text-body-md text-on-surface">${(e && e.message) || 'Terjadi kesalahan.'}</p>
    <button class="btn btn-tonal btn-sm" data-act="${act}">${ic('repeat', 'h-4 w-4')} Coba lagi</button>
  </div>`;

// ---------------- toast ----------------
let tBox;
export function toast(pesan, jenis = '', ms = 3200) {
  if (!tBox) {
    tBox = document.createElement('div');
    tBox.className = 'pointer-events-none fixed inset-x-0 bottom-24 z-[70] flex flex-col items-center gap-2 px-4';
    tBox.setAttribute('role', 'status'); tBox.setAttribute('aria-live', 'polite');
    document.body.appendChild(tBox);
  }
  const el = document.createElement('div');
  el.className = 'toast' + (jenis ? ' toast-' + jenis : '');
  el.textContent = pesan;
  tBox.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = 'opacity .2s'; setTimeout(() => el.remove(), 220); }, ms);
}

// ---------------- sheet (modal bawah) ----------------
export function sheet(isi, { judul = '', onTutup, lebar } = {}) {
  const bd = document.createElement('div');
  bd.className = 'backdrop';
  bd.innerHTML = `<div class="sheet ${lebar || ''}" role="dialog" aria-modal="true" ${judul ? 'aria-label="' + esc(judul) + '"' : ''}></div>`;
  const box = bd.firstChild;
  render(box, isi);
  const prev = document.activeElement;
  const tutup = (v) => { bd.remove(); document.removeEventListener('keydown', esk); document.body.style.overflow = ''; if (prev && prev.focus) prev.focus(); onTutup && onTutup(v); };
  const esk = (e) => { if (e.key === 'Escape') tutup(); };
  bd.addEventListener('click', (e) => { if (e.target === bd) tutup(); });
  box.addEventListener('click', (e) => { if (e.target.closest('[data-tutup]')) tutup(); });
  document.addEventListener('keydown', esk);
  document.body.style.overflow = 'hidden';
  document.body.appendChild(bd);
  const f = box.querySelector('[autofocus],input,textarea,button'); if (f) f.focus({ preventScroll: true });
  return { el: box, tutup, set: (v) => render(box, v) };
}

export function konfirmasi({ judul, teks = '', ok = 'Ya', batal = 'Batal', bahaya = false }) {
  return new Promise((res) => {
    let hasilV = false;
    const s = sheet(html`
      <h3 class="font-headline text-headline-md">${judul}</h3>
      <p class="mt-2 text-body-md text-on-surface-variant">${teks}</p>
      <div class="mt-5 flex gap-2">
        <button class="btn btn-outline flex-1" data-tutup>${batal}</button>
        <button class="btn ${bahaya ? 'btn-danger' : 'btn-primary'} flex-1" data-ya>${ok}</button>
      </div>`, { judul, onTutup: () => res(hasilV) });
    s.el.querySelector('[data-ya]').addEventListener('click', () => { hasilV = true; s.tutup(); });
  });
}

// ---------------- bilah progres atas ----------------
let tp, tpN = 0;
export function topbar(on) {
  if (!tp) { tp = document.createElement('div'); tp.className = 'topbar-progress'; document.body.appendChild(tp); }
  tpN = Math.max(0, tpN + (on ? 1 : -1));
  if (on && tpN === 1) { tp.className = 'topbar-progress'; void tp.offsetWidth; tp.className = 'topbar-progress on'; }
  if (!on && tpN === 0) { tp.className = 'topbar-progress done'; }
}

/** Jalankan fungsi async sambil menonaktifkan tombol + spinner kecil. */
export async function sibuk(btn, fn) {
  if (!btn || btn.disabled) return;
  const isi = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></span>';
  try { return await fn(); } finally { btn.disabled = false; btn.innerHTML = isi; }
}

export const debounce = (f, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => f(...a), ms); }; };

/** Pasang delegasi klik: elemen dengan data-act="nama" memanggil aksi[nama](elemen, event). */
export function delegasi(root, aksi, tipe = 'click') {
  const h = (e) => {
    const t = e.target.closest('[data-act]');
    if (!t || !root.contains(t)) return;
    const f = aksi[t.dataset.act];
    if (f) f(t, e);
  };
  root.addEventListener(tipe, h);
  return () => root.removeEventListener(tipe, h);
}

// ---------------- grafik SVG kecil ----------------
export function garisTren(titik, { w = 320, h = 120, maks = 550, ambang = 0 } = {}) {
  if (!titik.length) return raw('');
  const px = 14, py = 12;
  const x = (i) => px + (titik.length === 1 ? (w - 2 * px) / 2 : (i * (w - 2 * px)) / (titik.length - 1));
  const y = (v) => h - py - (Math.min(v, maks) / maks) * (h - 2 * py);
  const d = titik.map((t, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(t.total).toFixed(1)).join(' ');
  const dot = titik.map((t, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(t.total).toFixed(1)}" r="3.5" fill="rgb(var(--c-primary))"/>`).join('');
  const am = ambang ? `<line x1="${px}" x2="${w - px}" y1="${y(ambang).toFixed(1)}" y2="${y(ambang).toFixed(1)}" stroke="rgb(var(--c-success))" stroke-dasharray="4 4" stroke-width="1.5"/>` : '';
  return raw(`<svg viewBox="0 0 ${w} ${h}" class="w-full" role="img" aria-label="Grafik tren skor">${am}<path d="${d}" fill="none" stroke="rgb(var(--c-primary))" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${dot}</svg>`);
}

/** Bilah judul halaman (lengket di atas). back = '#/rute' atau true untuk history.back(). */
export function header(judul, { back = '', aksi = '', sub = '' } = {}) {
  const b = back
    ? html`<a class="btn-icon" href="${back === true ? 'javascript:history.back()' : back}" aria-label="Kembali">${ic('chevL', 'h-5 w-5')}</a>`
    : '';
  return html`<header class="sticky top-0 z-30 -mx-page-margin mb-gutter-lg flex items-center gap-gutter-md border-b border-outline-variant/40 bg-surface/90 px-page-margin py-gutter-md backdrop-blur">
    ${b}
    <div class="min-w-0 flex-1">
      <h1 class="truncate font-headline text-headline-md text-on-surface">${judul}</h1>
      ${sub ? html`<p class="truncate text-label-md text-on-surface-variant">${sub}</p>` : ''}
    </div>
    ${raw(aksi)}
  </header>`;
}
