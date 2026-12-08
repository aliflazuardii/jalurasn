import { api, swr } from '../core/api.js';
import { konteks } from '../core/router.js';
import { html, render, ic, header, skel, kosong, delegasi, galatBox, fmtTglJam, garisTren } from '../core/ui.js';

export const meta = { judul: 'Riwayat' };

export async function mount(root, { batal }) {
  render(root, html`<div class="page pt-6">${skel(1, 'h-40')}${skel(4, 'h-16')}</div>`);
  const tampil = (d) => {
    if (batal()) return;
    const amb = konteks.boot?.set?.ambang;
    const ambTotal = amb ? amb.twk + amb.tiu + amb.tkp : 0;
    render(root, html`<div class="page">${header('Riwayat', { sub: 'Perkembangan skor dan hasil latihan' })}
      <div class="page-grid">
        ${d.tren.length ? html`<section class="card"><h2 class="h-section">Tren skor Try Out</h2><p class="mb-1 text-label-md text-on-surface-variant">Garis hijau putus-putus: total ambang (${ambTotal})</p>${garisTren(d.tren, { ambang: ambTotal, maks: konteks.boot?.set?.maks?.total || 550 })}</section>` : ''}
        ${d.lemah.length ? html`<section class="card grid gap-2"><h2 class="h-section">Materi terlemah</h2>${d.lemah.slice(0, 5).map((x) => html`<a class="flex items-center gap-2" href="#/latihan?kat=${x.k}&sub=${encodeURIComponent(x.s)}"><span class="chip chip-muted w-12 justify-center">${x.k}</span><span class="min-w-0 flex-1 truncate text-body-md">${x.s}</span><span class="w-16"><span class="bar block h-1.5"><i style="width:${x.pct}%"></i></span></span><span class="w-10 text-right text-label-md tabular-nums">${Math.round(x.pct)}%</span></a>`)}</section>` : ''}
        <section class="grid gap-gutter-sm"><h2 class="h-section">Semua percobaan</h2>
          ${d.items.length ? d.items.map((r) => html`<a class="card card-tap flex items-center gap-gutter-md p-3.5" href="#/hasil/${r.id}">
            <span class="icon-box ${r.lulus ? 'bg-success-container text-on-success-container' : ''}">${ic(r.mode === 'paket' ? 'doc' : 'pencil', 'h-6 w-6')}</span>
            <span class="min-w-0 flex-1"><span class="block truncate font-title text-title-md">${r.judul}</span><span class="text-body-md text-on-surface-variant">${fmtTglJam(r.selesai)}${r.mode === 'paket' ? ` · TWK ${r.twk} · TIU ${r.tiu} · TKP ${r.tkp}` : ''}</span></span>
            <span class="text-right"><span class="block font-headline text-title-lg tabular-nums">${r.total}</span>${r.lulus != null ? html`<span class="chip ${r.lulus ? 'chip-success' : 'chip-warning'} py-0">${r.lulus ? 'Lulus' : 'Belum'}</span>` : ''}</span></a>`)
            : kosong('history', 'Belum ada riwayat', 'Selesaikan satu try out atau latihan, hasilnya muncul di sini.', '<a class="btn btn-primary btn-sm mt-2" href="#/tryout">Mulai Try Out</a>')}
        </section></div></div>`);
  };
  swr('riwayat', () => api('riwayat'), (d) => tampil(d), 24 * 3600e3).catch((e) => { if (!batal()) render(root, html`<div class="page pt-8">${galatBox(e, 'ulang')}</div>`); });
  return delegasi(root, { ulang: () => window.__jp.muatUlang() });
}
