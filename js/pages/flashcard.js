import { api } from '../core/api.js';
import { html, render, ic, header, skel, toast, delegasi, galatBox } from '../core/ui.js';

export const meta = { judul: 'Flashcard', navAktif: 'latihan' };

export async function mount(root, { batal }) {
  render(root, html`<div class="page pt-6">${skel(2, 'h-40')}</div>`);
  let d;
  try { d = await api('flashcard'); } catch (e) { render(root, html`<div class="page pt-8">${galatBox(e, 'ulang')}</div>`); return delegasi(root, { ulang: () => window.__jp.muatUlang() }); }
  if (batal()) return;
  const hafal = new Set(d.hafal);
  let kat = '', i = 0, balik = false, sembunyiHafal = false;
  const daftar = () => d.kartu.filter((k) => (!kat || k.k === kat) && !(sembunyiHafal && hafal.has(k.id)));
  const tampil = () => {
    const l = daftar(); if (i >= l.length) i = Math.max(0, l.length - 1);
    const k = l[i];
    render(root, html`<div class="page">${header('Flashcard', { back: '#/latihan', sub: `${hafal.size} dari ${d.kartu.length} dihafal` })}
      <div class="mx-auto grid max-w-md gap-gutter-lg">
        <div class="flex gap-2 overflow-x-auto hide-scroll">${['', 'TWK', 'TIU', 'TKP'].map((x) => html`<button class="btn btn-sm shrink-0 ${kat === x ? 'btn-primary' : 'btn-outline'}" data-act="kat" data-k="${x}">${x || 'Semua'}</button>`)}
          <button class="btn btn-sm shrink-0 ${sembunyiHafal ? 'btn-tonal' : 'btn-outline'}" data-act="sembunyi">Sembunyikan dihafal</button></div>
        ${k ? html`<button class="card flex min-h-[220px] flex-col items-center justify-center gap-2 p-6 text-center" data-act="balik" aria-label="Balik kartu">
            <span class="chip chip-muted">${k.k} · ${balik ? 'Jawaban' : 'Pertanyaan'}</span>
            <p class="whitespace-pre-line font-title text-title-lg">${balik ? k.belakang : k.depan}</p>
            <span class="text-label-md text-on-surface-variant">Ketuk untuk membalik</span></button>
          <p class="text-center text-label-md tabular-nums text-on-surface-variant">${i + 1} / ${l.length}</p>
          <div class="grid grid-cols-3 gap-2"><button class="btn btn-outline" data-act="p" ${i ? '' : 'disabled'}>${ic('chevL', 'h-4 w-4')}</button>
            <button class="btn ${hafal.has(k.id) ? 'btn-tonal' : 'btn-primary'}" data-act="hafal">${ic('check', 'h-4 w-4')}${hafal.has(k.id) ? 'Dihafal' : 'Hafal'}</button>
            <button class="btn btn-outline" data-act="n" ${i < l.length - 1 ? '' : 'disabled'}>${ic('chevR', 'h-4 w-4')}</button></div>`
          : html`<div class="card py-10 text-center text-on-surface-variant">${d.kartu.length ? 'Semua kartu di kategori ini sudah dihafal. Mantap!' : 'Belum ada flashcard. Pengelola dapat menambahkannya lewat Panel Admin.'}</div>`}
      </div></div>`);
  };
  tampil();
  return delegasi(root, {
    kat: (e) => { kat = e.dataset.k; i = 0; balik = false; tampil(); },
    sembunyi: () => { sembunyiHafal = !sembunyiHafal; i = 0; tampil(); },
    balik: () => { balik = !balik; tampil(); },
    p: () => { i--; balik = false; tampil(); }, n: () => { i++; balik = false; tampil(); },
    hafal: async () => {
      const k = daftar()[i]; const baru = !hafal.has(k.id);
      baru ? hafal.add(k.id) : hafal.delete(k.id); tampil();
      try { await api('flashHafal', { id: k.id, hafal: baru }); } catch (e) { toast(e.message, 'error'); }
    },
  });
}
