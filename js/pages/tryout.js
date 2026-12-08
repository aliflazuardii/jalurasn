import { api } from '../core/api.js';
import { onBoot, muatBoot, segarkanBoot } from '../core/boot.js';
import { konteks } from '../core/router.js';
import { ls } from '../core/store.js';
import { soalPaket, prefetchPaket } from '../core/ujianData.js';
import { html, render, ic, header, skel, sheet, toast, sibuk, delegasi, pctClamp, fmtTgl, galatBox } from '../core/ui.js';
import { paketKartu } from './beranda.js';

export const meta = { judul: 'Try Out' };

function daftar(b) {
  const s = b.set;
  return html`<div class="page">
    ${header('Try Out', { sub: `${s.jumlah.twk + s.jumlah.tiu + s.jumlah.tkp} soal · ${s.durasiMenit} menit · format CAT BKN` })}
    <div class="page-grid">
      <section class="card grid gap-gutter-sm">
        <p class="font-title text-title-md">Ambang batas SKD</p>
        <div class="grid grid-cols-3 gap-gutter-sm text-center">
          ${[['TWK', s.ambang.twk, s.maks.twk], ['TIU', s.ambang.tiu, s.maks.tiu], ['TKP', s.ambang.tkp, s.maks.tkp]].map(([k, a, m]) => html`
            <div class="rounded-md bg-surface-container-low py-2"><p class="text-label-md text-on-surface-variant">${k}</p><p class="font-headline text-headline-md tabular-nums text-primary">${a}</p><p class="text-label-sm text-outline">dari ${m}</p></div>`)}
        </div>
        <p class="text-label-md text-on-surface-variant">Angka dapat disesuaikan oleh pengelola mengikuti ketentuan terbaru. Selalu cek pengumuman resmi BKN/KemenPAN-RB.</p>
      </section>
      <section class="grid gap-gutter-md">${b.paket.map((p) => paketKartu(p))}</section>
    </div></div>`;
}

function lembarMulai(p, b, { nav }) {
  const s = b.set, u = konteks.user;
  const lanjut = p.status === 'berlangsung';
  const sh = sheet(html`
    <h3 class="font-headline text-headline-md">${p.judul}</h3>
    <ul class="mt-3 grid gap-2 text-body-md">
      ${[['clock', `Waktu ${p.durasiMenit} menit${u.waktuTambahan ? ' (sudah termasuk waktu tambahan)' : ''}. Timer dihitung server dan tetap berjalan walau aplikasi ditutup.`],
         ['list', `${p.jumlah} soal: TWK ${s.jumlah.twk}, TIU ${s.jumlah.tiu}, TKP ${s.jumlah.tkp}.`],
         ['cloud', 'Jawaban tersimpan otomatis di perangkat dan disinkronkan berkala. Aman bila koneksi putus sebentar.'],
         ['target', `Skor: benar = 5 (TWK/TIU), TKP 1–5 sesuai pilihan. Ambang: TWK ${s.ambang.twk}, TIU ${s.ambang.tiu}, TKP ${s.ambang.tkp}.`]]
        .map(([i, t]) => html`<li class="flex gap-3"><span class="text-primary">${ic(i, 'h-5 w-5')}</span><span>${t}</span></li>`)}
    </ul>
    ${p.status === 'selesai' ? html`<p class="mt-3 rounded-md bg-surface-container-low p-3 text-body-md">Anda sudah mengerjakan paket ini ${p.n}× (terbaik ${p.best ? p.best.total : '-'}). Mengulang tetap dihitung, peringkat memakai skor terbaik.</p>` : ''}
    <div class="mt-5 flex gap-2"><button class="btn btn-outline flex-1" data-tutup>Nanti</button>
      <button class="btn btn-primary flex-1" id="go">${lanjut ? 'Lanjutkan' : 'Mulai Sekarang'}</button></div>`);
  sh.el.querySelector('#go').addEventListener('click', (e) => sibuk(e.currentTarget, async () => {
    try {
      // server membuat percobaan SEKALIGUS soal diunduh (atau diambil dari perangkat bila versinya sama)
      const [m] = await Promise.all([api('mulai', { mode: 'paket', paketId: p.id }, { retry: 0, timeout: 45000 }), soalPaket(p.id, p.ver)]);
      ls.set('att:' + m.attempt.id, m.attempt);
      sh.tutup();
      segarkanBoot().catch(() => {});
      nav('ujian/' + m.attempt.id);
    } catch (er) { toast(er.message, 'error', 4500); }
  }));
}

export async function mount(root, { q, nav, batal }) {
  let dibuka = false;
  const tampil = (b) => {
    if (!b || !b.paket) return;
    render(root, daftar(b));
    const p = b.paket.find((x) => x.status !== 'selesai') || b.paket[0];
    if (p) prefetchPaket(p.id, p.ver);
    if (q.mulai && !dibuka) {
      const pk = b.paket.find((x) => x.id === q.mulai);
      if (pk) { dibuka = true; lembarMulai(pk, b, { nav }); }
    }
  };
  if (konteks.boot) tampil(konteks.boot);
  else render(root, html`<div class="page pt-6">${skel(4, 'h-20')}</div>`);
  const off = onBoot((b) => { if (!batal()) tampil(b); });
  muatBoot().catch((e) => { if (!konteks.boot) render(root, html`<div class="page pt-8">${galatBox(e)}</div>`); });
  const offD = delegasi(root, { ulang: () => muatBoot().catch(() => {}) });
  return () => { off(); offD(); };
}
