import { api } from '../core/api.js';
import { konteks } from '../core/router.js';
import { html, render, ic, header, skel, kosong, delegasi, galatBox } from '../core/ui.js';

export const meta = { judul: 'Peringkat', navAktif: 'riwayat' };

export async function mount(root, { batal }) {
  let pid = '';
  const muat = async () => {
    render(root, html`<div class="page pt-6">${skel(5, 'h-14')}</div>`);
    let d;
    try { d = await api('peringkat', { paketId: pid }); } catch (e) { render(root, html`<div class="page pt-8">${galatBox(e, 'ulang')}</div>`); return; }
    if (batal()) return;
    const paket = konteks.boot?.paket || [];
    render(root, html`<div class="page">${header('Peringkat', { back: '#/riwayat', sub: `${d.n} peserta tampil` })}
      <div class="page-grid">
        <select class="input" data-act="paket" aria-label="Pilih paket"><option value="">Skor terbaik dari semua paket</option>${paket.map((p) => html`<option value="${p.id}" ${p.id === pid ? 'selected' : ''}>${p.judul}</option>`)}</select>
        ${d.saya ? html`<section class="card-hero flex items-center justify-between"><div><p class="text-label-md text-on-primary-container">Posisi Anda</p><p class="font-display text-display-lg-mobile">#${d.saya.rank}</p></div><div class="text-right"><p class="text-label-md text-on-primary-container">Skor terbaik</p><p class="font-display text-display-lg-mobile tabular-nums">${d.saya.total}</p></div></section>` : ''}
        <section class="grid gap-gutter-sm"><h2 class="h-section">20 teratas</h2>
          ${d.top.length ? d.top.map((r) => html`<div class="card flex items-center gap-gutter-md p-3 ${r.saya ? 'border-2 border-primary' : ''}">
            <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${r.rank <= 3 ? 'bg-warning-container text-on-warning-container' : 'bg-surface-container'} font-label text-label-lg tabular-nums">${r.rank}</span>
            <span class="min-w-0 flex-1"><span class="block truncate font-title text-title-md">${r.nama}${r.saya ? ' (Anda)' : ''}</span><span class="text-label-md tabular-nums text-on-surface-variant">TWK ${r.twk} · TIU ${r.tiu} · TKP ${r.tkp}</span></span>
            <span class="text-right"><span class="block font-headline text-title-lg tabular-nums">${r.total}</span>${r.lulus ? html`<span class="chip chip-success py-0">Lulus</span>` : ''}</span></div>`)
            : kosong('trophy', 'Belum ada peringkat', 'Selesaikan try out agar skor Anda muncul. Anda bisa menyembunyikan nama di Profil.')}</section>
        <section class="grid gap-gutter-sm"><h2 class="h-section">Peta Persaingan</h2>
          <p class="text-label-md text-on-surface-variant">Pengguna yang mengisi instansi & formasi target di Profil. Rata-rata hanya tampil bila ada minimal 3 peserta (menjaga privasi). Ini perbandingan antar pengguna aplikasi, bukan data resmi.</p>
          ${d.peta.length ? d.peta.map((g) => html`<div class="card flex items-center gap-gutter-md p-3"><span class="icon-box">${ic('map', 'h-6 w-6')}</span><span class="min-w-0 flex-1"><span class="block truncate font-title text-title-md">${g.formasi}</span><span class="block truncate text-body-md text-on-surface-variant">${g.instansi}</span></span>
            <span class="text-right text-label-md tabular-nums"><span class="block">${g.n} peserta</span>${g.rata != null ? html`<span class="block text-on-surface-variant">rata ${g.rata} · maks ${g.tertinggi}</span>` : html`<span class="block text-outline">data belum cukup</span>`}</span></div>`)
            : html`<p class="card text-center text-on-surface-variant">Belum ada data. Isi “Instansi & formasi target” di Profil.</p>`}</section>
      </div></div>`);
  };
  await muat();
  const ch = (e) => { if (e.target.dataset && e.target.dataset.act === 'paket') { pid = e.target.value; muat(); } };
  root.addEventListener('change', ch);
  const off = delegasi(root, { ulang: muat });
  return () => { root.removeEventListener('change', ch); off(); };
}
