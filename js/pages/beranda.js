import { onBoot, muatBoot } from '../core/boot.js';
import { konteks } from '../core/router.js';
import { sesi } from '../core/store.js';
import { prefetchPaket } from '../core/ujianData.js';
import { html, render, ic, raw, skel, pctClamp, sheet, delegasi, galatBox } from '../core/ui.js';

export const meta = { judul: 'Beranda' };

const MENU = (user, aiAktif) => html`
  <h3 class="font-headline text-headline-md mb-3">Menu</h3>
  <div class="grid gap-1">
    ${[['peringkat', 'trophy', 'Peringkat & Peta Persaingan'], ['komunitas', 'users', 'Komunitas & Mentor'], ['materi', 'upload', 'Materi saya (PDF/foto)'],
       ...(aiAktif ? [['ai', 'spark', 'Tanya AI']] : []), ['flashcard', 'layers', 'Flashcard'], ['info', 'info', 'Panduan & kisi-kisi'],
       ...(user.role === 'admin' ? [['admin', 'shield', 'Panel Admin']] : [])]
      .map(([k, i, l]) => html`<a class="flex min-h-[48px] items-center gap-3 rounded-md px-3 hover:bg-surface-container-low" href="#/${k}" data-tutup>${ic(i, 'h-5 w-5 text-primary')}<span class="font-label text-label-lg">${l}</span></a>`)}
  </div>`;

function isi(b) {
  const u = konteks.user || {};
  const s = b.set, r = b.ringkas;
  const depan = (u.namaTampilan || u.nama || 'Pejuang').split(' ')[0];
  const t = r.terakhir;
  const baru = b.paket.find((p) => p.status === 'baru') || b.paket[0];
  const lanjutHtml = t
    ? html`<p class="mb-1 text-label-md text-on-primary-container">Lanjutkan dari terakhir kali</p>
        <h2 class="font-headline text-title-lg text-balance">${t.judul}</h2>
        <div class="mt-3">
          <div class="mb-1.5 flex items-center justify-between text-label-md tabular-nums"><span class="text-on-primary-container">${t.terjawab} / ${t.total} Soal</span><span>${pctClamp(t.terjawab, t.total)}%</span></div>
          <div class="bar bar-hero"><i style="width:${pctClamp(t.terjawab, t.total)}%"></i></div>
        </div>
        <a class="btn btn-light btn-sm mt-4" href="#/ujian/${t.attemptId}">Lanjutkan Ujian ${ic('arrowR', 'h-4 w-4')}</a>`
    : html`<p class="mb-1 text-label-md text-on-primary-container">Siap latihan hari ini?</p>
        <h2 class="font-headline text-title-lg text-balance">${baru ? baru.judul : 'Try Out SKD'}</h2>
        <p class="mt-1 text-body-md text-on-primary-container">${s.jumlah.twk + s.jumlah.tiu + s.jumlah.tkp} soal · ${s.durasiMenit} menit · seperti CAT BKN</p>
        <a class="btn btn-light btn-sm mt-4" href="#/tryout${baru ? '?mulai=' + baru.id : ''}">Mulai Try Out ${ic('arrowR', 'h-4 w-4')}</a>`;
  const hd = r.harian;
  return html`
  <div class="page pt-gutter-lg">
    <header class="mb-gutter-lg flex items-center justify-between gap-gutter-md">
      <div class="flex min-w-0 items-center gap-gutter-md">
        <button class="btn-icon" data-act="menu" aria-label="Buka menu">${ic('menu', 'h-5 w-5')}</button>
        <span class="truncate font-headline text-title-lg text-primary">${s.nama}</span>
      </div>
      <div class="flex items-center gap-gutter-sm">
        ${r.hariKeSKD != null ? html`<span class="chip">${ic('calendar', 'h-4 w-4')} H-${r.hariKeSKD} SKD</span>` : ''}
        <span class="chip chip-streak px-3 text-label-lg" role="status" aria-label="Streak belajar ${r.streak} hari">${ic('flame', 'h-4 w-4')}${r.streak}</span>
      </div>
    </header>
    <div class="page-grid">
      <section>
        <h1 class="font-headline text-headline-lg-mobile text-balance">Halo, ${depan}!</h1>
        <p class="mt-gutter-xs text-body-md text-on-surface-variant">Siap tembus ambang batas SKD CPNS hari ini?</p>
      </section>
      <section aria-label="Try out"><article class="card-hero">
        <div class="grid grid-cols-12 items-center gap-gutter-md">
          <div class="col-span-9">${lanjutHtml}</div>
          <div class="col-span-3 flex justify-end"><img src="img/logo-96.png" width="64" height="64" alt="" class="h-16 w-16 rounded-lg"></div>
        </div></article></section>
      <section class="grid gap-gutter-md" aria-labelledby="h-paket">
        <div class="flex items-baseline justify-between"><h2 id="h-paket" class="h-section">Paket Try Out</h2><a class="link" href="#/tryout">Lihat Semua</a></div>
        <div class="grid gap-gutter-md">${b.paket.slice(0, 3).map((p) => paketKartu(p))}</div>
      </section>
      <section class="card grid gap-gutter-sm" aria-labelledby="h-target">
        <div class="flex items-center justify-between"><h2 id="h-target" class="h-section">Target Hari Ini</h2><span class="chip chip-muted tabular-nums">${hd.jumlah} / ${hd.target} soal</span></div>
        <div class="bar"><i style="width:${pctClamp(hd.jumlah, hd.target)}%"></i></div>
        <p class="text-body-md text-on-surface-variant">${hd.jumlah >= hd.target ? 'Target hari ini tercapai. Mantap!' : `Kerjakan ${hd.target - hd.jumlah} soal lagi untuk menjaga streak.`}</p>
      </section>
      <section aria-labelledby="h-cepat" class="grid gap-gutter-md">
        <h2 id="h-cepat" class="h-section">Latihan Cepat</h2>
        <div class="grid grid-cols-4 gap-gutter-sm">
          ${tile('latihan?aksi=ulang', 'repeat', 'Ulang Salah')}${tile('flashcard', 'layers', 'Flashcard')}${tile('latihan', 'target', 'Sub-Materi')}${s.aiAktif ? tile('ai', 'spark', 'Tanya AI') : tile('peringkat', 'trophy', 'Peringkat')}
        </div>
      </section>
      ${b.lemah.length ? html`<section class="grid gap-gutter-md" aria-labelledby="h-lemah">
        <h2 id="h-lemah" class="h-section">Perlu Diperkuat</h2>
        <div class="grid gap-gutter-sm">${b.lemah.slice(0, 3).map((x) => html`
          <a class="card card-tap flex items-center gap-gutter-md" href="#/latihan?kat=${x.k}&sub=${encodeURIComponent(x.s)}">
            <span class="chip chip-muted">${x.k}</span>
            <div class="min-w-0 flex-1"><p class="truncate font-title text-title-md">${x.s}</p><div class="bar mt-1"><i style="width:${x.pct}%"></i></div></div>
            <span class="text-label-lg tabular-nums text-on-surface-variant">${Math.round(x.pct)}%</span></a>`)}</div></section>` : ''}
    </div>
  </div>`;
}

export const paketKartu = (p, aksi = true) => {
  const sel = p.status === 'selesai', ber = p.status === 'berlangsung';
  const pr = ber ? pctClamp(p.terjawab || 0, p.jumlah) : sel ? 100 : 0;
  const sub = ber ? `${pr}% dikerjakan · ${p.jumlah} Soal` : sel ? `Terbaik ${p.best ? p.best.total : '-'} · ${p.n}× dikerjakan` : `${p.jumlah} Soal · ${p.durasiMenit} menit`;
  return html`<a class="card card-tap flex items-center justify-between gap-gutter-md p-3.5" href="${ber ? '#/ujian/' + p.attemptId : '#/tryout?mulai=' + p.id}">
    <div class="flex min-w-0 flex-1 items-center gap-gutter-md">
      <div class="icon-box ${sel && p.best && p.best.lulus ? 'bg-success-container text-on-success-container' : ''}">${ic(sel ? 'check' : 'doc', 'h-6 w-6')}</div>
      <div class="min-w-0 flex-1"><h3 class="truncate font-title text-title-md">${p.judul}</h3>
        <p class="mb-1.5 text-body-md tabular-nums text-on-surface-variant">${sub}</p>
        <div class="bar h-1.5"><i style="width:${pr}%"></i></div></div>
    </div>${ic('chevR', 'h-5 w-5 text-on-surface-variant')}</a>`;
};
const tile = (h, i, l) => html`<a class="tile" href="#/${h}"><span class="icon-box">${ic(i, 'h-6 w-6')}</span><span class="text-label-md">${l}</span></a>`;

export async function mount(root, { batal }) {
  let ada = !!konteks.boot;
  const tampil = (b) => {
    if (!b || !b.paket) return;
    render(root, isi(b));
    const t = b.ringkas.terakhir;
    const pk = t && b.paket.find((p) => p.id === t.paketId);
    if (pk) prefetchPaket(pk.id, pk.ver);
  };
  if (ada) tampil(konteks.boot);
  else render(root, html`<div class="page pt-6"><div class="grid gap-4">${skel(1, 'h-10 w-2/3')}${skel(1, 'h-40')}${skel(3, 'h-20')}</div></div>`);

  const off = onBoot((b) => { if (!batal()) tampil(b); });
  muatBoot().catch((e) => { if (!batal() && !konteks.boot) { render(root, html`<div class="page pt-8">${galatBox(e)}</div>`); } });
  const offD = delegasi(root, {
    menu: () => { const s = sheet(MENU(konteks.user, konteks.boot?.set?.aiAktif)); },
    ulang: () => muatBoot().catch(() => {}),
  });
  return () => { off(); offD(); };
}
