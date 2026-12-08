import { api } from '../core/api.js';
import { konteks } from '../core/router.js';
import { html, render, ic, header, skel, kosong, sheet, toast, sibuk, konfirmasi, delegasi, galatBox, fmtWaktuLalu } from '../core/ui.js';

export const meta = { judul: 'Komunitas', navAktif: 'profil' };

export async function mount(root, { batal }) {
  let tab = 'cerita', cerita = [], mentor = [], galat = null;
  const u = konteks.user;
  const tampil = () => render(root, html`<div class="page">${header('Komunitas', { back: '#/profil', aksi: tab === 'cerita' ? html`<button class="btn btn-primary btn-sm" data-act="tulis">${ic('plus', 'h-4 w-4')}Cerita</button>`.toString() : '' })}
    <div class="page-grid">
      <div class="grid grid-cols-2 gap-1 rounded-full bg-surface-container p-1" role="tablist">${[['cerita', 'Cerita Pejuang'], ['mentor', 'Mentor']].map(([k, l]) => html`<button role="tab" aria-selected="${String(!!(tab === k))}" class="btn btn-sm ${tab === k ? 'btn-primary' : ''}" data-act="tab" data-t="${k}">${l}</button>`)}</div>
      ${galat ? galatBox(galat) : tab === 'cerita' ? (cerita === null ? skel(3, 'h-28') : cerita.length ? cerita.map((c) => html`<article class="card grid gap-1.5">
          <div class="flex flex-wrap items-center gap-2"><b class="text-body-md">${c.nama}</b>${c.hasilnya ? html`<span class="chip ${c.hasilnya === 'LOLOS' ? 'chip-success' : 'chip-warning'} py-0">${c.hasilnya === 'LOLOS' ? 'Lolos' : 'Belum lolos'}</span>` : ''}${c.tahunUjian ? html`<span class="chip chip-muted py-0">${c.tahunUjian}</span>` : ''}${c.instansi ? html`<span class="chip chip-muted py-0">${c.instansi}</span>` : ''}<span class="ml-auto text-label-md text-on-surface-variant">${fmtWaktuLalu(c.tgl)}</span></div>
          <h3 class="font-title text-title-md">${c.judul}</h3><p class="whitespace-pre-line text-body-md">${c.isi}</p>
          <div class="flex gap-3 text-label-md text-on-surface-variant">${c.userId === u.id || u.role === 'admin' ? html`<button data-act="hapus" data-id="${c.id}">Hapus</button>` : html`<button data-act="lapor" data-id="${c.id}">Laporkan</button>`}</div></article>`)
          : kosong('users', 'Belum ada cerita', 'Bagikan pengalaman belajar atau hasil SKD Anda untuk menyemangati yang lain.'))
        : (mentor.length ? mentor.map((m) => html`<article class="card flex items-start gap-gutter-md"><span class="icon-box rounded-full">${ic('star', 'h-6 w-6')}</span><div class="min-w-0 flex-1"><h3 class="font-title text-title-md">${m.nama}</h3><p class="text-label-md text-on-surface-variant">${[m.instansiLolos, m.tahunLolos ? 'lolos ' + m.tahunLolos : ''].filter(Boolean).join(' · ')}</p>${m.bio ? html`<p class="mt-1 whitespace-pre-line text-body-md">${m.bio}</p>` : ''}</div></article>`) : kosong('star', 'Belum ada mentor', 'Mentor adalah pengguna yang sudah lolos dan ditunjuk Admin. Mereka bisa menjawab di kolom diskusi soal.'))}
    </div></div>`);
  render(root, html`<div class="page pt-6">${skel(3, 'h-28')}</div>`);
  try { [cerita, mentor] = await Promise.all([api('ceritaList').then((d) => d.items), api('mentorList').then((d) => d.items)]); } catch (e) { galat = e; }
  if (batal()) return;
  tampil();
  return delegasi(root, {
    ulang: () => window.__jp.muatUlang(),
    tab: (el) => { tab = el.dataset.t; tampil(); },
    tulis: () => {
      const s = sheet(html`<h3 class="font-headline text-headline-md">Bagikan cerita</h3>
        <form id="cf" class="mt-3 grid gap-3"><div><label class="label" for="cj">Judul</label><input class="input" id="cj" name="judul" maxlength="120" required></div>
        <div><label class="label" for="ci">Cerita</label><textarea class="input" id="ci" name="isi" minlength="20" maxlength="5000" placeholder="Strategi belajar, tantangan, tips…" required></textarea></div>
        <div class="grid grid-cols-2 gap-3"><div><label class="label" for="ct">Tahun ujian</label><input class="input" id="ct" name="tahunUjian" type="number" min="2000" max="2100"></div>
        <div><label class="label" for="ch">Hasil</label><select class="input" id="ch" name="hasilnya"><option value="">—</option><option value="LOLOS">Lolos</option><option value="BELUM LOLOS">Belum lolos</option></select></div></div>
        <div><label class="label" for="cn">Instansi (opsional)</label><input class="input" id="cn" name="instansi" maxlength="80"></div>
        <button class="btn btn-primary" type="submit">Kirim</button></form>`);
      s.el.querySelector('#cf').addEventListener('submit', (e) => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); sibuk(e.target.querySelector('[type=submit]'), async () => { try { const d = await api('ceritaTulis', v, { retry: 0 }); cerita.unshift(d.item); s.tutup(); tampil(); toast('Cerita terkirim.', 'success'); } catch (er) { toast(er.message, 'error'); } }); });
    },
    hapus: async (el) => { if (await konfirmasi({ judul: 'Hapus cerita?', ok: 'Hapus', bahaya: true })) { try { await api('ceritaHapus', { id: el.dataset.id }); cerita = cerita.filter((c) => c.id !== el.dataset.id); tampil(); } catch (e) { toast(e.message, 'error'); } } },
    lapor: async (el) => { const a = prompt('Alasan melaporkan cerita ini:'); if (a) { try { await api('laporkan', { jenis: 'cerita', targetId: el.dataset.id, alasan: a }, { retry: 0 }); toast('Laporan terkirim.', 'success'); } catch (e) { toast(e.message, 'error'); } } },
  });
}
