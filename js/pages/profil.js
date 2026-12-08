import { api } from '../core/api.js';
import { konteks } from '../core/router.js';
import { sesi, ls, setTema } from '../core/store.js';
import { muatBoot, segarkanBoot } from '../core/boot.js';
import { html, render, ic, header, toast, sibuk, konfirmasi, sheet, delegasi, raw } from '../core/ui.js';

export const meta = { judul: 'Profil' };

export async function mount(root, { nav, batal }) {
  const tampil = () => {
    const u = konteks.user, s = konteks.boot?.set;
    const tema = ls.get('tema', 'auto');
    const f = (n, l, v = '', ex = '') => html`<div><label class="label" for="p-${n}">${l}</label><input class="input" id="p-${n}" name="${n}" value="${v}" ${raw2(ex)}></div>`;
    render(root, html`<div class="page">${header('Profil')}
      <div class="page-grid">
        <section class="card flex items-center gap-gutter-md"><span class="flex h-14 w-14 items-center justify-center rounded-full bg-primary-container font-headline text-headline-md text-on-primary">${(u.nama || '?')[0].toUpperCase()}</span>
          <div class="min-w-0"><p class="truncate font-title text-title-lg">${u.nama}</p><p class="truncate text-body-md text-on-surface-variant">${u.email}</p>${u.role === 'admin' ? html`<span class="chip chip-success py-0">Admin</span>` : ''}${u.isMentor ? html`<span class="chip py-0">Mentor</span>` : ''}</div></section>
        <nav class="grid grid-cols-2 gap-gutter-sm">${[['peringkat', 'trophy', 'Peringkat'], ['komunitas', 'users', 'Komunitas'], ['materi', 'upload', 'Materi saya'], ['info', 'info', 'Panduan'], ...(u.role === 'admin' ? [['admin', 'shield', 'Panel Admin']] : [])]
          .map(([k, i, l]) => html`<a class="card card-tap flex items-center gap-2 p-3" href="#/${k}"><span class="text-primary">${ic(i, 'h-5 w-5')}</span><span class="font-label text-label-lg">${l}</span></a>`)}</nav>
        <form id="pf" class="grid gap-gutter-lg" novalidate>
          <section class="card grid gap-gutter-md"><h2 class="h-section">Target saya</h2>
            <div class="grid grid-cols-3 gap-2">${f('targetTWK', 'TWK', u.targetTWK || '', 'type="number" min="0" inputmode="numeric"')}${f('targetTIU', 'TIU', u.targetTIU || '', 'type="number" min="0" inputmode="numeric"')}${f('targetTKP', 'TKP', u.targetTKP || '', 'type="number" min="0" inputmode="numeric"')}</div>
            ${f('targetHarian', 'Target soal per hari', u.targetHarian || '', 'type="number" min="0" max="500" inputmode="numeric" placeholder="' + (s ? 20 : '') + '"')}
            ${f('targetInstansi', 'Instansi tujuan', u.targetInstansi, 'maxlength="80"')}${f('targetFormasi', 'Formasi / jabatan', u.targetFormasi, 'maxlength="80"')}${f('targetProvinsi', 'Provinsi', u.targetProvinsi, 'maxlength="60"')}</section>
          <section class="card grid gap-gutter-md"><h2 class="h-section">Tentang saya</h2>${f('nama', 'Nama lengkap', u.nama, 'maxlength="60"')}${f('namaTampilan', 'Nama di peringkat (opsional)', u.namaTampilan, 'maxlength="40"')}${f('pendidikan', 'Pendidikan', u.pendidikan, 'maxlength="60"')}
            <div><label class="label" for="p-bio">Bio singkat</label><textarea class="input" id="p-bio" name="bio" maxlength="400">${u.bio}</textarea></div>
            <label class="flex items-center justify-between gap-3"><span><span class="block font-label text-label-lg">Tampil di peringkat</span><span class="text-label-md text-on-surface-variant">Matikan untuk menyembunyikan nama & skor Anda</span></span><input type="checkbox" name="tampilPeringkat" class="h-6 w-6 accent-[rgb(var(--c-primary))]" ${u.tampilPeringkat ? 'checked' : ''}></label>
            <label class="flex items-center justify-between gap-3"><span><span class="block font-label text-label-lg">Butuh waktu tambahan</span><span class="text-label-md text-on-surface-variant">+${s ? 30 : 30} menit di setiap try out (akomodasi)</span></span><input type="checkbox" name="waktuTambahan" class="h-6 w-6 accent-[rgb(var(--c-primary))]" ${u.waktuTambahan ? 'checked' : ''}></label></section>
          <button class="btn btn-primary" type="submit">Simpan perubahan</button>
        </form>
        <section class="card grid gap-gutter-md"><h2 class="h-section">Tampilan</h2>
          <div class="grid grid-cols-3 gap-1 rounded-full bg-surface-container p-1">${[['auto', 'Otomatis'], ['light', 'Terang'], ['dark', 'Gelap']].map(([k, l]) => html`<button type="button" class="btn btn-sm ${tema === k ? 'btn-primary' : ''}" data-act="tema" data-t="${k}">${l}</button>`)}</div></section>
        <section class="card grid gap-gutter-sm"><h2 class="h-section">Akun</h2>
          <button class="btn btn-outline" data-act="sandi">${ic('lock', 'h-4 w-4')} Ganti kata sandi</button>
          <button class="btn btn-outline" data-act="keluar">${ic('logout', 'h-4 w-4')} Keluar</button>
          <button class="btn btn-ghost text-error" data-act="hapus">${ic('trash', 'h-4 w-4')} Hapus akun & semua data</button></section>
        <p class="pb-2 text-center text-label-md text-outline">${s ? s.nama + ' v' + s.versi : ''}</p>
      </div></div>`);
  };
  const raw2 = raw;
  tampil();
  const kirim = (e) => {
    e.preventDefault();
    const fm = e.target, v = Object.fromEntries(new FormData(fm));
    ['targetTWK', 'targetTIU', 'targetTKP', 'targetHarian'].forEach((k) => { v[k] = v[k] === '' ? 0 : Number(v[k]); });
    v.tampilPeringkat = fm.tampilPeringkat.checked; v.waktuTambahan = fm.waktuTambahan.checked;
    sibuk(fm.querySelector('[type=submit]'), async () => {
      try { const d = await api('profilSimpan', v, { retry: 0 }); konteks.user = d.user; sesi.perbaruiUser(d.user); segarkanBoot().catch(() => {}); toast('Profil tersimpan.', 'success'); tampil(); }
      catch (er) { toast(er.message, 'error', 4500); }
    });
  };
  root.addEventListener('submit', kirim);
  const off = delegasi(root, {
    tema: (el) => { setTema(el.dataset.t); tampil(); },
    keluar: async () => { if (await konfirmasi({ judul: 'Keluar dari akun?', ok: 'Keluar' })) { sesi.keluar(); konteks.user = null; konteks.boot = null; nav('masuk', true); } },
    sandi: () => {
      const s = sheet(html`<h3 class="font-headline text-headline-md">Ganti kata sandi</h3><form id="sf" class="mt-3 grid gap-3">
        <div><label class="label" for="s1">Kata sandi lama</label><input class="input" id="s1" name="lama" type="password" autocomplete="current-password" required></div>
        <div><label class="label" for="s2">Kata sandi baru</label><input class="input" id="s2" name="baru" type="password" autocomplete="new-password" minlength="8" maxlength="72" required><p class="hint">Minimal 8 karakter, tidak hanya angka.</p></div>
        <button class="btn btn-primary" type="submit">Simpan</button></form>`);
      s.el.querySelector('#sf').addEventListener('submit', (e) => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); sibuk(e.target.querySelector('[type=submit]'), async () => { try { await api('gantiSandi', v, { retry: 0 }); s.tutup(); toast('Kata sandi diganti.', 'success'); } catch (er) { toast(er.message, 'error'); } }); });
    },
    hapus: () => {
      const s = sheet(html`<h3 class="font-headline text-headline-md text-error">Hapus akun</h3><p class="mt-2 text-body-md text-on-surface-variant">Semua riwayat, catatan, cerita, dan berkas Anda dihapus permanen dan tidak bisa dikembalikan. Komentar Anda akan dianonimkan.</p>
        <form id="hf" class="mt-3 grid gap-3"><div><label class="label" for="h1">Masukkan kata sandi untuk konfirmasi</label><input class="input" id="h1" name="sandi" type="password" autocomplete="current-password" required></div><button class="btn btn-danger" type="submit">Hapus akun saya</button></form>`);
      s.el.querySelector('#hf').addEventListener('submit', (e) => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); sibuk(e.target.querySelector('[type=submit]'), async () => { try { await api('hapusAkun', v, { retry: 0 }); s.tutup(); sesi.keluar(); konteks.user = null; konteks.boot = null; nav('masuk', true); toast('Akun dihapus.'); } catch (er) { toast(er.message, 'error'); } }); });
    },
  });
  return () => { root.removeEventListener('submit', kirim); off(); };
}
