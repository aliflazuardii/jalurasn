import { api } from '../core/api.js';
import { ls } from '../core/store.js';
import { konteks } from '../core/router.js';
import { muatBoot } from '../core/boot.js';
import { html, render, ic, header, skel, sheet, toast, sibuk, delegasi, galatBox, pctClamp } from '../core/ui.js';

export const meta = { judul: 'Latihan' };

export async function mount(root, { q, nav, batal }) {
  let kat = ['TWK', 'TIU', 'TKP'].includes(q.kat) ? q.kat : 'TWK';
  let salah = null;
  const boot = () => konteks.boot;

  const mulai = async (body, btn) => sibuk(btn, async () => {
    try {
      const m = await api('mulai', body, { retry: 0, timeout: 45000 });
      ls.set('att:' + m.attempt.id, m.attempt);
      if (m.soal) ls.set('asoal:' + m.attempt.id, m.soal);
      nav('ujian/' + m.attempt.id);
    } catch (e) { toast(e.message, 'error', 4500); }
  });

  const pilihJumlah = (judul, body) => {
    const s = sheet(html`<h3 class="font-headline text-headline-md">${judul}</h3><p class="mt-1 text-body-md text-on-surface-variant">Pilih jumlah soal. Hasil & pembahasan muncul setelah selesai.</p>
      <div class="mt-4 grid grid-cols-3 gap-2">${[10, 20, 30].map((n) => html`<button class="btn btn-outline" data-n="${n}">${n} soal</button>`)}</div>`);
    s.el.addEventListener('click', (e) => { const b = e.target.closest('[data-n]'); if (b) mulai({ ...body, jumlah: Number(b.dataset.n) }, b).then(() => s.tutup()); });
  };

  const tampil = () => {
    const b = boot();
    const subs = ((b && b.sub) || []).filter((x) => x.k === kat);
    const lemah = Object.fromEntries(((b && b.lemah) || []).map((x) => [x.k + '|' + x.s, x.pct]));
    render(root, html`<div class="page">
      ${header('Latihan', { sub: 'Per sub-materi, soal salah, dan flashcard' })}
      <div class="page-grid">
        <section class="card grid gap-gutter-sm ${q.aksi === 'ulang' ? 'border-primary' : ''}">
          <div class="flex items-center gap-gutter-md"><span class="icon-box">${ic('repeat', 'h-6 w-6')}</span><div class="min-w-0 flex-1"><h2 class="font-title text-title-md">Ulang Soal Salah</h2>
            <p class="text-body-md text-on-surface-variant">${salah ? (salah.belumKuasai ? `${salah.belumKuasai} soal belum dikuasai` : 'Belum ada soal salah. Kerjakan latihan dulu.') : 'Memuat…'}</p></div></div>
          ${salah && salah.perSub.length ? html`<div class="flex flex-wrap gap-1.5">${salah.perSub.slice(0, 5).map((x) => html`<span class="chip chip-muted">${x.k} · ${x.s} (${x.n})</span>`)}</div>` : ''}
          <button class="btn btn-primary btn-sm self-start" data-act="ulang" ${salah && salah.belumKuasai ? '' : 'disabled'}>Mulai mengulang</button>
          <p class="text-label-md text-on-surface-variant">Soal dianggap dikuasai setelah dijawab benar 2 kali berturut-turut.</p>
        </section>
        <section class="grid gap-gutter-md"><h2 class="h-section">Latihan per sub-materi</h2>
          <div class="grid grid-cols-3 gap-1 rounded-full bg-surface-container p-1" role="tablist">${['TWK', 'TIU', 'TKP'].map((k) => html`<button role="tab" aria-selected="${String(!!(k === kat))}" class="btn btn-sm ${k === kat ? 'btn-primary' : ''}" data-act="kat" data-k="${k}">${k}</button>`)}</div>
          <div class="grid gap-gutter-sm">
            <button class="card card-tap flex items-center gap-gutter-md text-left" data-act="sub" data-s="">${'' }<span class="icon-box">${ic('list', 'h-6 w-6')}</span><span class="min-w-0 flex-1"><span class="block font-title text-title-md">Campuran ${kat}</span><span class="text-body-md text-on-surface-variant">Acak dari semua sub-materi</span></span>${ic('chevR', 'h-5 w-5 text-on-surface-variant')}</button>
            ${subs.length ? subs.map((x) => { const p = lemah[x.k + '|' + x.s]; return html`<button class="card card-tap flex items-center gap-gutter-md text-left" data-act="sub" data-s="${x.s}">
              <span class="icon-box">${ic('target', 'h-6 w-6')}</span><span class="min-w-0 flex-1"><span class="block truncate font-title text-title-md">${x.s}</span><span class="text-body-md text-on-surface-variant">${x.n} soal${p != null ? ` · akurasi Anda ${Math.round(p)}%` : ''}</span></span>${ic('chevR', 'h-5 w-5 text-on-surface-variant')}</button>`; })
              : html`<p class="py-4 text-center text-on-surface-variant">${b ? 'Belum ada sub-materi.' : 'Memuat…'}</p>`}
          </div></section>
        <a class="card card-tap flex items-center gap-gutter-md" href="#/flashcard"><span class="icon-box">${ic('layers', 'h-6 w-6')}</span><span class="min-w-0 flex-1"><span class="block font-title text-title-md">Flashcard</span><span class="text-body-md text-on-surface-variant">Hafalkan rumus, pasal, dan istilah penting</span></span>${ic('chevR', 'h-5 w-5 text-on-surface-variant')}</a>
      </div></div>`);
  };
  render(root, html`<div class="page pt-6">${skel(3, 'h-24')}</div>`);
  if (!boot()) await muatBoot().catch(() => {});
  if (batal()) return;
  tampil();
  api('soalSalah').then((d) => { salah = d; if (!batal()) tampil(); }).catch(() => {});
  return delegasi(root, {
    kat: (el) => { kat = el.dataset.k; tampil(); },
    sub: (el) => pilihJumlah(el.dataset.s || 'Campuran ' + kat, { mode: 'sub', kat, sub: el.dataset.s }),
    ulang: () => pilihJumlah('Ulang Soal Salah', { mode: 'ulang' }),
  });
}
