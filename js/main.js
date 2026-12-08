import { api, setAuthHandler, terkonfigurasi } from './core/api.js';
import { sesi, terapkanTema, ls } from './core/store.js';
import { jalankan, konteks, nav, parse } from './core/router.js';
import { muatBoot, cacheBoot } from './core/boot.js';
import { $, $$, html, ic, render, toast } from './core/ui.js';

window.__jpOk = true;
terapkanTema();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', terapkanTema);

const shell = $('#app'), view = $('#view'), navEl = $('#nav');

const ITEM = [
  ['beranda', 'Beranda', 'home'], ['tryout', 'Try Out', 'doc'], ['latihan', 'Latihan', 'pencil'],
  ['riwayat', 'Riwayat', 'history'], ['profil', 'Profil', 'user'],
];
render(navEl, html`${ITEM.map(([k, l, i]) => html`<a href="#/${k}" class="nav-item flex-1" data-k="${k}">${ic(i, 'h-6 w-6')}<span class="text-label-md">${l}</span></a>`)}`);
navEl.style.display = 'none';

const sebelum = (nama, meta) => {
  const tampil = meta.nav !== false && !!konteks.user && nama !== 'masuk';
  navEl.style.display = tampil ? 'flex' : 'none';
  const grup = meta.navAktif || nama;
  $$('a', navEl).forEach((a) => (a.dataset.k === grup ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  shell.classList.toggle('shell-wide', !!meta.lebar);
};
const opsi = { sebelum };
const rute = () => jalankan(view, opsi);

setAuthHandler(() => {
  if (!konteks.user) return;
  sesi.keluar(); konteks.user = null; konteks.boot = null;
  toast('Sesi berakhir. Silakan masuk lagi.', 'error');
  nav('masuk', true);
});

addEventListener('hashchange', rute);
addEventListener('offline', () => toast('Anda sedang offline. Jawaban ujian tetap tersimpan di perangkat.', '', 4500));
addEventListener('online', () => toast('Kembali online.', 'success', 2000));

async function mulai() {
  if (!terkonfigurasi()) { konteks.user = null; return rute(); }
  if (sesi.token && sesi.user) {
    konteks.user = sesi.user;
    cacheBoot();
    rute();                                   // tampil seketika dari cache
    muatBoot().catch(() => { /* offline: tetap pakai cache */ });
  } else {
    if (!parse().nama || parse().nama === 'beranda') nav('masuk', true);
    rute();
    api('ping', {}, { get: true, retry: 0, timeout: 15000 }).catch(() => {}); // bangunkan server saat pengguna mengetik
  }
}
window.__jp = { muatUlang: rute };
mulai();

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
