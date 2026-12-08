import { api } from '../core/api.js';
import { ls } from '../core/store.js';
import { konteks } from '../core/router.js';
import { html, render, ic, raw, header, skel, sheet, toast, sibuk, delegasi, galatBox, pctClamp, fmtDurLabel, fmtTglJam, fmtWaktuLalu, HURUF, esc } from '../core/ui.js';

export const meta = { judul: 'Hasil', navAktif: 'riwayat', lebar: true };

const bar = (nama, skor, maks, amb) => html`
  <div><div class="mb-1 flex items-baseline justify-between"><span class="font-title text-title-md">${nama}</span>
    <span class="tabular-nums text-body-md"><b class="${amb != null ? (skor >= amb ? 'text-success' : 'text-error') : ''}">${skor}</b> <span class="text-on-surface-variant">/ ${maks}${amb != null ? ` · ambang ${amb}` : ''}</span></span></div>
  <div class="bar relative"><i style="width:${pctClamp(skor, maks)}%"></i>${amb != null ? html`<span class="absolute top-0 h-full w-0.5 bg-on-surface/60" style="left:${pctClamp(amb, maks)}%"></span>` : ''}</div></div>`;

export async function diskusi(soalId) {
  const sh = sheet(html`<div class="skel h-40"></div>`, { judul: 'Diskusi soal' });
  const u = konteks.user;
  let items = [];
  const gambar = () => {
    const induk = items.filter((k) => !k.parentId);
    const balas = (id) => items.filter((k) => k.parentId === id);
    const satu = (k, anak) => html`<div class="${anak ? 'ml-6 border-l-2 border-outline-variant/50 pl-3' : ''} py-2">
      <div class="flex items-center gap-2 text-label-md"><b class="text-on-surface">${k.nama}</b>${k.isMentor ? html`<span class="chip chip-success py-0">Mentor</span>` : ''}<span class="text-on-surface-variant">${fmtWaktuLalu(k.tgl)}</span></div>
      <p class="mt-0.5 whitespace-pre-line text-body-md">${k.isi}</p>
      <div class="mt-1 flex items-center gap-3 text-label-md text-on-surface-variant">
        <button data-act="vote" data-id="${k.id}" class="flex items-center gap-1 ${k.saya ? 'text-primary' : ''}">${ic('thumb', 'h-4 w-4')}${k.votes}</button>
        ${anak ? '' : html`<button data-act="balas" data-id="${k.id}">Balas</button>`}
        ${k.userId !== u.id ? html`<button data-act="lapor" data-id="${k.id}">Laporkan</button>` : ''}</div></div>`;
    sh.set(html`<h3 class="font-headline text-headline-md">Diskusi soal</h3>
      <div class="mt-2 max-h-[45dvh] overflow-y-auto divide-y divide-outline-variant/30">${induk.length ? induk.map((k) => html`${satu(k, false)}${balas(k.id).map((b) => satu(b, true))}`) : html`<p class="py-6 text-center text-body-md text-on-surface-variant">Belum ada diskusi. Jadilah yang pertama bertanya.</p>`}</div>
      <form id="kf" class="mt-3 grid gap-2"><input type="hidden" name="parentId" value="${parent}"><p class="text-label-md text-primary ${parent ? '' : 'hidden'}" id="bl">Membalas komentar · <button type="button" data-act="batalbalas" class="underline">batal</button></p>
        <textarea class="input" name="isi" maxlength="1000" placeholder="Tulis pertanyaan atau penjelasan…" required></textarea>
        <button class="btn btn-primary btn-sm self-end" type="submit">Kirim</button></form>`);
  };
  let parent = '';
  try { items = (await api('komentarList', { soalId })).items; } catch (e) { sh.set(galatBox(e, 'x')); return; }
  gambar();
  sh.el.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target, v = Object.fromEntries(new FormData(f));
    try { await sibuk(f.querySelector('[type=submit]'), async () => { const d = await api('komentarTulis', { soalId, isi: v.isi, parentId: v.parentId || undefined }, { retry: 0 }); items.push(d.item); parent = ''; gambar(); }); } catch (er) { toast(er.message, 'error'); }
  });
  sh.el.addEventListener('click', async (e) => {
    const t = e.target.closest('[data-act]'); if (!t) return;
    const a = t.dataset.act, id = t.dataset.id;
    if (a === 'balas') { parent = id; gambar(); sh.el.querySelector('textarea').focus(); }
    if (a === 'batalbalas') { parent = ''; gambar(); }
    if (a === 'vote') { try { const d = await api('komentarVote', { id }, { retry: 0 }); const k = items.find((x) => x.id === id); k.votes = d.votes; k.saya = d.saya; gambar(); } catch (er) { toast(er.message, 'error'); } }
    if (a === 'lapor') { const alasan = prompt('Alasan melaporkan komentar ini:'); if (alasan) { try { await api('laporkan', { jenis: 'komentar', targetId: id, alasan }, { retry: 0 }); toast('Laporan terkirim. Terima kasih.', 'success'); } catch (er) { toast(er.message, 'error'); } } }
  });
}

export async function mount(root, { params, batal, user }) {
  const id = params[0];
  let h = ls.get('hasil:' + id);
  if (!h) {
    render(root, html`<div class="page pt-6">${skel(1, 'h-40')}${skel(3, 'h-16')}</div>`);
    try { h = await api('hasil', { attemptId: id }); ls.set('hasil:' + id, h); } catch (e) { render(root, html`<div class="page pt-8">${galatBox(e, 'ulang')}</div>`); return delegasi(root, { ulang: () => window.__jp.muatUlang() }); }
  }
  if (batal()) return;
  const paket = h.mode === 'paket';
  let filter = 'semua', buka = null, cat = {};

  const status = (r) => (!r.jawab ? 'kosong' : r.k === 'TKP' ? (r.poin >= 4 ? 'benar' : 'salah') : r.benar ? 'benar' : 'salah');
  const lulus = h.lulus && h.lulus.semua;

  const ringkas = () => html`
    <section class="card-hero text-center">
      <p class="text-label-md text-on-primary-container">${h.judul}</p>
      <p class="mt-1 font-display text-display-lg tabular-nums">${h.skor.total}<span class="text-title-md text-on-primary-container"> / ${h.maks.total}</span></p>
      ${paket ? html`<span class="chip mt-2 ${lulus ? 'chip-success' : 'chip-warning'}">${ic(lulus ? 'check' : 'alert', 'h-4 w-4')} ${lulus ? 'Melewati semua ambang' : 'Belum melewati semua ambang'}</span>` : ''}
      <p class="mt-2 text-label-md text-on-primary-container">${h.kosong} kosong · ${fmtDurLabel(h.durasiDetik)}${h.persentil != null ? ` · lebih tinggi dari ${h.persentil}% peserta lain` : ''}</p>
    </section>
    <section class="card grid gap-gutter-md">
      ${bar('TWK', h.skor.twk, h.maks.twk, paket ? h.ambang.twk : null)}${bar('TIU', h.skor.tiu, h.maks.tiu, paket ? h.ambang.tiu : null)}${bar('TKP', h.skor.tkp, h.maks.tkp, paket ? h.ambang.tkp : null)}
      ${paket ? html`<p class="text-label-md text-on-surface-variant">Garis hitam = ambang batas. Angka ambang bisa berubah mengikuti ketentuan resmi terbaru.</p>` : ''}
    </section>
    <section class="card grid gap-gutter-sm"><h2 class="h-section">Analisis per sub-materi</h2>
      <p class="text-label-md text-on-surface-variant">Diurutkan dari yang terlemah.</p>
      ${h.sub.slice(0, 8).map((x) => html`<div class="flex items-center gap-2"><span class="chip chip-muted w-12 justify-center">${x.k}</span><span class="min-w-0 flex-1 truncate text-body-md">${x.s}</span><span class="w-20"><span class="bar block h-1.5"><i style="width:${x.pct}%"></i></span></span><span class="w-10 text-right text-label-md tabular-nums">${Math.round(x.pct)}%</span></div>`)}
      <a class="btn btn-tonal btn-sm mt-1 self-start" href="#/latihan">${ic('target', 'h-4 w-4')} Latih sub-materi lemah</a></section>`;

  const itemKlik = (r) => {
    const st = status(r), c = cat[r.id] || {};
    const warna = { benar: 'bg-success-container text-on-success-container', salah: 'bg-error-container text-on-error-container', kosong: 'bg-surface-container text-on-surface-variant' }[st];
    const terbuka = buka === r.id;
    return html`<article class="card p-0 overflow-hidden" id="r-${r.id}">
      <button class="flex w-full items-center gap-3 p-3.5 text-left" data-act="buka" data-id="${r.id}" aria-expanded="${String(!!(terbuka))}">
        <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-label-md tabular-nums ${warna}">${r.no}</span>
        <span class="min-w-0 flex-1"><span class="block text-label-md text-on-surface-variant">${r.k} · ${r.s}${r.ragu ? ' · ragu-ragu' : ''}</span><span class="block truncate text-body-md">${r.q}</span></span>
        ${c.tandai ? html`<span class="text-primary">${ic('bookmark', 'h-4 w-4')}</span>` : ''}${ic(terbuka ? 'chevU' : 'chevD', 'h-5 w-5 text-on-surface-variant')}</button>
      ${terbuka ? detail(r, c) : ''}</article>`;
  };
  const detail = (r, c) => html`<div class="grid gap-gutter-md border-t border-outline-variant/40 p-3.5">
    ${r.pre ? html`<p class="whitespace-pre-line rounded-md bg-surface-container-low p-3 text-body-md">${r.pre}</p>` : ''}
    <p class="whitespace-pre-line text-body-lg">${r.q}</p>
    <div class="grid gap-gutter-sm">${r.o.map((t, i) => {
      const L = HURUF[i], kunci = r.kunci === L, pilih = r.jawab === L;
      const cls = kunci ? 'opt-ok' : pilih ? 'opt-bad' : '';
      return html`<div class="opt ${cls}"><span class="opt-badge">${L}</span><span class="min-w-0 flex-1 whitespace-pre-line pt-0.5">${t}</span>
        ${r.k === 'TKP' ? html`<span class="chip chip-muted">+${r.skor[i]}</span>` : ''}${pilih ? html`<span class="chip">${kunci ? 'Jawaban Anda' : 'Pilihan Anda'}</span>` : kunci ? html`<span class="chip chip-success">${r.k === 'TKP' ? 'Terbaik' : 'Kunci'}</span>` : ''}</div>`;
    })}</div>
    ${!r.jawab ? html`<p class="text-label-md text-on-surface-variant">Anda tidak menjawab soal ini.</p>` : ''}
    <div class="rounded-md bg-surface-container-low p-3"><p class="mb-1 flex items-center gap-1.5 font-title text-title-md text-primary">${ic('bulb', 'h-5 w-5')} Pembahasan</p><p class="whitespace-pre-line text-body-md">${r.p}</p></div>
    <div class="flex flex-wrap gap-2">
      <button class="btn btn-outline btn-sm" data-act="tandai" data-id="${r.id}">${ic('bookmark', 'h-4 w-4')}${c.tandai ? 'Hapus tanda' : 'Tandai'}</button>
      <button class="btn btn-outline btn-sm" data-act="catat" data-id="${r.id}">${ic('pencil', 'h-4 w-4')}${c.isi ? 'Ubah catatan' : 'Catatan'}</button>
      <button class="btn btn-outline btn-sm" data-act="diskusi" data-id="${r.id}">${ic('message', 'h-4 w-4')}Diskusi</button>
      ${konteks.boot?.set?.aiAktif ? html`<a class="btn btn-tonal btn-sm" href="#/ai?soal=${encodeURIComponent(r.id)}&att=${id}">${ic('spark', 'h-4 w-4')}Tanya AI</a>` : ''}</div>
    ${c.isi ? html`<p class="whitespace-pre-line rounded-md border border-outline-variant/50 p-3 text-body-md"><b>Catatan saya:</b> ${c.isi}</p>` : ''}</div>`;

  const daftarR = () => {
    const l = h.review.filter((r) => filter === 'semua' || (filter === 'ragu' ? r.ragu : status(r) === filter));
    const hit = { semua: h.review.length, benar: 0, salah: 0, kosong: 0, ragu: 0 };
    h.review.forEach((r) => { hit[status(r)]++; if (r.ragu) hit.ragu++; });
    return html`<div class="flex gap-2 overflow-x-auto pb-1 hide-scroll">${['semua', 'salah', 'benar', 'kosong', 'ragu'].map((f) => html`<button class="btn btn-sm shrink-0 ${filter === f ? 'btn-primary' : 'btn-outline'}" data-act="filter" data-f="${f}">${{ semua: 'Semua', salah: 'Salah', benar: 'Benar', kosong: 'Kosong', ragu: 'Ragu' }[f]} (${hit[f]})</button>`)}</div>
      <div class="mt-gutter-md grid gap-gutter-sm" id="dr">${l.length ? l.map(itemKlik) : html`<p class="py-8 text-center text-on-surface-variant">Tidak ada soal di kategori ini.</p>`}</div>`;
  };

  const tampil = () => render(root, html`<div class="page">
    ${header('Hasil & Pembahasan', { back: '#/riwayat' })}
    <div class="mx-auto grid max-w-[760px] gap-gutter-lg">${ringkas()}
      <section><h2 class="h-section mb-gutter-md">Pembahasan soal</h2><div id="rv">${daftarR()}</div></section>
      <div class="flex flex-wrap justify-center gap-2 pb-4"><a class="btn btn-primary" href="#/tryout">Try Out lain</a><a class="btn btn-outline" href="#/peringkat">Lihat peringkat</a></div>
    </div></div>`);
  const segar = () => { root.querySelector('#rv').innerHTML = daftarR().toString(); };
  tampil();

  // catatan/tanda milik pengguna (satu panggilan)
  api('catatanDaftar', { soalIds: h.review.map((r) => r.id).slice(0, 300) }).then((d) => { d.items.forEach((x) => { cat[x.soalId] = x; }); if (!batal()) segar(); }).catch(() => {});

  const simpanCat = async (sid, patch) => {
    const c = { ...(cat[sid] || {}), ...patch };
    await api('catatanSet', { soalId: sid, isi: c.isi || '', tandai: !!c.tandai }, { retry: 1 });
    cat[sid] = c; segar();
  };
  return delegasi(root, {
    filter: (el) => { filter = el.dataset.f; segar(); },
    buka: (el) => { buka = buka === el.dataset.id ? null : el.dataset.id; segar(); if (buka) document.getElementById('r-' + buka)?.scrollIntoView({ block: 'nearest' }); },
    tandai: (el) => simpanCat(el.dataset.id, { tandai: !(cat[el.dataset.id] || {}).tandai }).catch((e) => toast(e.message, 'error')),
    catat: (el) => {
      const sid = el.dataset.id;
      const s = sheet(html`<h3 class="font-headline text-headline-md">Catatan saya</h3><textarea class="input mt-3" id="ct" maxlength="1000" placeholder="Mis. rumus, jebakan soal, hal yang harus diingat…">${(cat[sid] || {}).isi || ''}</textarea><div class="mt-4 flex gap-2"><button class="btn btn-outline flex-1" data-tutup>Batal</button><button class="btn btn-primary flex-1" id="sv">Simpan</button></div>`);
      s.el.querySelector('#sv').addEventListener('click', (e) => sibuk(e.currentTarget, async () => { try { await simpanCat(sid, { isi: s.el.querySelector('#ct').value.trim() }); s.tutup(); } catch (er) { toast(er.message, 'error'); } }));
    },
    diskusi: (el) => diskusi(el.dataset.id),
  });
}
