import { api, terkonfigurasi, ApiError } from '../core/api.js';
import { sesi } from '../core/store.js';
import { konteks } from '../core/router.js';
import { muatBoot } from '../core/boot.js';
import { html, render, ic, delegasi, sibuk, raw } from '../core/ui.js';

export const meta = { judul: 'Masuk', nav: false };

export async function mount(root, { nav }) {
  let mode = 'masuk';
  const tampil = (galat = '') => {
    const daftar = mode === 'daftar';
    render(root, html`
    <div class="page flex flex-col justify-center py-8">
      <div class="mx-auto flex w-full max-w-sm flex-col gap-gutter-lg">
        <div class="flex flex-col items-center gap-2 text-center">
          <img src="img/logo-96.png" width="72" height="72" alt="" class="rounded-xl shadow-md">
          <h1 class="font-display text-display-lg-mobile text-on-surface">JalurASN Plus</h1>
          <p class="text-body-md text-on-surface-variant">Latihan SKD CPNS: try out 110 soal, timer ala CAT, pembahasan, dan peringkat.</p>
        </div>
        ${!terkonfigurasi() ? html`<div class="card border-warning/50 bg-warning-container text-on-warning-container">
          <p class="font-title text-title-md">Server belum disambungkan</p>
          <p class="mt-1 text-body-md">Buka berkas <code class="font-mono">js/config.js</code>, isi <code class="font-mono">GAS_URL</code> dengan alamat Aplikasi Web Apps Script (berakhiran <code class="font-mono">/exec</code>), lalu muat ulang.</p></div>` : ''}
        <div class="grid grid-cols-2 gap-1 rounded-full bg-surface-container p-1" role="tablist">
          <button role="tab" aria-selected="${String(!!(!daftar))}" class="btn btn-sm ${!daftar ? 'btn-primary' : ''}" data-act="mode" data-m="masuk">Masuk</button>
          <button role="tab" aria-selected="${String(!!(daftar))}" class="btn btn-sm ${daftar ? 'btn-primary' : ''}" data-act="mode" data-m="daftar">Daftar</button>
        </div>
        <form id="f" class="flex flex-col gap-gutter-md" novalidate>
          ${daftar ? html`<div><label class="label" for="nama">Nama lengkap</label><input class="input" id="nama" name="nama" autocomplete="name" maxlength="60" required></div>` : ''}
          <div><label class="label" for="email">Email</label><input class="input" id="email" name="email" type="email" inputmode="email" autocomplete="email" required></div>
          <div><label class="label" for="pw">Kata sandi</label>
            <div class="relative"><input class="input pr-12" id="pw" name="password" type="password" autocomplete="${daftar ? 'new-password' : 'current-password'}" minlength="8" maxlength="72" required>
            <button type="button" class="absolute right-1 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-on-surface-variant" data-act="lihat" aria-label="Tampilkan kata sandi">${ic('eye', 'h-5 w-5')}</button></div>
            ${daftar ? html`<p class="hint">Minimal 8 karakter, tidak boleh hanya angka.</p>` : ''}
          </div>
          <p class="err min-h-[1.25rem]" id="galat" role="alert">${galat}</p>
          <button class="btn btn-primary btn-block" type="submit">${daftar ? 'Buat akun' : 'Masuk'}</button>
        </form>
        <p class="text-center text-label-md text-on-surface-variant">Dengan masuk, Anda setuju hasil latihan Anda tersimpan di akun ini. <a class="link" href="#/info">Panduan &amp; kisi-kisi</a></p>
      </div>
    </div>`);
  };
  tampil();

  const kirim = async (e) => {
    e.preventDefault();
    const f = root.querySelector('#f');
    const btn = f.querySelector('[type=submit]');
    const g = root.querySelector('#galat');
    const v = Object.fromEntries(new FormData(f));
    g.textContent = '';
    if (!v.email || !v.password || (mode === 'daftar' && !(v.nama || '').trim())) { g.textContent = 'Lengkapi semua isian.'; return; }
    try {
      await sibuk(btn, async () => {
        const d = await api(mode, v, { retry: 0, timeout: 45000 });
        sesi.keluar();
        sesi.simpan(d.token, d.user);
        konteks.user = d.user;
        muatBoot().catch(() => {});
        nav('beranda', true);
      });
    } catch (er) { g.textContent = er instanceof ApiError ? er.message : 'Gagal. Coba lagi.'; }
  };
  root.addEventListener('submit', kirim);
  const off = delegasi(root, {
    mode: (el) => { mode = el.dataset.m; tampil(); },
    lihat: (el) => { const i = root.querySelector('#pw'); const t = i.type === 'password'; i.type = t ? 'text' : 'password'; el.innerHTML = ic(t ? 'eyeoff' : 'eye', 'h-5 w-5').toString(); },
  });
  return () => { off(); root.removeEventListener('submit', kirim); };
}
