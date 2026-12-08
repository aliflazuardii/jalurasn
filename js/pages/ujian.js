import { api, sekarang } from '../core/api.js';
import { ls } from '../core/store.js';
import { konteks } from '../core/router.js';
import { segarkanBoot } from '../core/boot.js';
import { soalPaket, ans, kemasJawaban } from '../core/ujianData.js';
import { html, render, ic, raw, esc, toast, sheet, konfirmasi, sibuk, fmtJam, HURUF, galatBox, skel, pctClamp } from '../core/ui.js';

export const meta = { judul: 'Ujian', nav: false, lebar: true };

export async function mount(root, { params, nav, batal }) {
  const id = params[0];
  render(root, html`<div class="page pt-6">${skel(1, 'h-12')}${skel(1, 'h-64')}</div>`);

  let att = ls.get('att:' + id), soal;
  try {
    if (!att || att.status !== 'BERLANGSUNG') {
      const d = await api('lanjut', { attemptId: id });
      att = d.attempt; if (d.soal) ls.set('asoal:' + id, d.soal);
      ls.set('att:' + id, att);
    }
    if (att.mode === 'paket') {
      const pk = konteks.boot && konteks.boot.paket.find((p) => p.id === att.paketId);
      soal = await soalPaket(att.paketId, pk && pk.ver);
    } else {
      soal = ls.get('asoal:' + id);
      if (!soal) { const d = await api('lanjut', { attemptId: id }); soal = d.soal; ls.set('asoal:' + id, soal); }
    }
  } catch (e) {
    if (e.code === 'EXPIRED' || (e.code === 'VALID' && /sudah selesai/.test(e.message))) { ans.hapus(id); nav('hasil/' + id, true); return; }
    render(root, html`<div class="page pt-8">${galatBox(e, 'ulang')}</div>`);
    root.addEventListener('click', (ev) => { if (ev.target.closest('[data-act=ulang]')) window.__jp.muatUlang(); }, { once: true });
    return;
  }
  if (batal()) return;

  const peta = Object.fromEntries(soal.map((s) => [s.id, s]));
  const ids = att.ids.filter((x) => peta[x]);
  // gabungkan jawaban server (perangkat lain) dengan lokal; lokal menang
  const lokal = ans.baca(id).j;
  const J = { ...(att.jawaban || {}), ...lokal };
  let idx = Math.min(ids.length - 1, Math.max(0, ls.get('idx:' + id, 0)));
  let selesai = false, adaSinkron = false;
  const batasMs = att.batas;

  const simpan = () => { ans.tulis(id, J, true); adaSinkron = true; };
  const sisaDetik = () => Math.max(0, Math.ceil((batasMs - sekarang()) / 1000));
  const jumlahJawab = () => ids.filter((i) => J[i] && J[i].j).length;

  // ---------- sinkron berkala ----------
  let sinkronJalan = false;
  async function sinkron(keepalive = false) {
    if (!adaSinkron || sinkronJalan || selesai) return;
    sinkronJalan = true;
    const snap = JSON.stringify(J);
    try {
      await api('sinkron', { attemptId: id, jawaban: kemasJawaban(J) }, { retry: 0, timeout: 20000, keepalive });
      if (JSON.stringify(J) === snap) adaSinkron = false;
      ans.tandaiSinkron(id, JSON.parse(snap));
      status('Tersimpan');
    } catch (e) {
      if (e.code === 'EXPIRED') { serahkan(true); }
      else status('Offline · tersimpan di perangkat');
    } finally { sinkronJalan = false; }
  }
  const status = (t) => { const el = root.querySelector('#st'); if (el) el.innerHTML = (t === 'Tersimpan' ? ic('cloud', 'h-4 w-4') : ic('wifioff', 'h-4 w-4')).toString() + esc(t); };

  // ---------- serahkan ----------
  async function serahkan(otomatis = false) {
    if (selesai) return;
    if (!otomatis) {
      const kosong = ids.length - jumlahJawab();
      const ragu = ids.filter((i) => J[i] && J[i].r).length;
      const ok = await konfirmasi({ judul: 'Serahkan jawaban?', teks: `${jumlahJawab()} dari ${ids.length} soal terjawab${kosong ? `, ${kosong} masih kosong` : ''}${ragu ? `, ${ragu} ditandai ragu-ragu` : ''}. Setelah diserahkan, jawaban tidak bisa diubah.`, ok: 'Serahkan' });
      if (!ok) return;
    }
    selesai = true;
    render(root, html`<div class="page flex flex-col items-center justify-center gap-3 pt-24 text-center"><div class="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent"></div><p class="font-title text-title-md">${otomatis ? 'Waktu habis. ' : ''}Menghitung skor…</p></div>`);
    const dur = Math.max(0, Math.round((sekarang() - att.mulai) / 1000));
    for (let n = 0; ; n++) {
      try {
        const h = await api('serahkan', { attemptId: id, jawaban: kemasJawaban(J), durasiDetik: dur }, { retry: 2, timeout: 45000 });
        ls.set('hasil:' + id, h);
        ans.hapus(id); ls.del('idx:' + id);
        segarkanBoot().catch(() => {});
        nav('hasil/' + id, true);
        return;
      } catch (e) {
        if (e.code === 'AUTH') return;
        if (n >= 1) {
          selesai = false; tampil();
          toast('Gagal mengirim: ' + e.message + ' Jawaban Anda aman di perangkat; coba lagi.', 'error', 6000);
          return;
        }
      }
    }
  }

  // ---------- tampilan ----------
  const kartu = () => {
    const s = peta[ids[idx]], j = J[s.id] || {};
    return html`
      <article class="card grid gap-gutter-md p-5" aria-labelledby="q">
        <div class="flex flex-wrap items-center gap-2"><span class="chip">${s.k}</span><span class="chip chip-muted">${s.s}</span>${j.r ? html`<span class="chip chip-warning">${ic('flag', 'h-3.5 w-3.5')} Ragu-ragu</span>` : ''}</div>
        ${s.pre ? html`<p class="whitespace-pre-line rounded-md bg-surface-container-low p-3 text-body-md">${s.pre}</p>` : ''}
        <h2 id="q" class="whitespace-pre-line font-body text-body-lg text-on-surface">${s.q}</h2>
      </article>
      <div class="mt-gutter-md grid gap-gutter-sm" role="radiogroup" aria-labelledby="q">
        ${s.o.map((t, i) => html`<button role="radio" aria-checked="${String(!!(j.j === HURUF[i]))}" class="opt" data-act="pilih" data-h="${HURUF[i]}"><span class="opt-badge">${HURUF[i]}</span><span class="min-w-0 flex-1 whitespace-pre-line pt-0.5 text-body-lg">${t}</span></button>`)}
      </div>
      ${j.j ? html`<button class="link mt-gutter-sm" data-act="kosongkan">Hapus pilihan</button>` : ''}`;
  };
  const nomor = () => ids.map((x, i) => {
    const j = J[x] || {};
    const k = i === idx ? 'qnum-now' : j.r ? 'qnum-doubt' : j.j ? 'qnum-done' : '';
    return `<button class="qnum ${k}" data-act="ke" data-i="${i}" aria-label="Soal ${i + 1}${j.j ? ', terjawab' : ''}${j.r ? ', ragu-ragu' : ''}">${i + 1}</button>`;
  }).join('');
  const tombolRagu = () => (J[ids[idx]] || {}).r;

  function tampil() {
    const sisa = sisaDetik();
    render(root, html`
    <div class="flex min-h-[100dvh] flex-col">
      <header class="sticky top-0 z-30 border-b border-outline-variant/40 bg-surface/95 px-page-margin py-gutter-md backdrop-blur">
        <div class="flex items-center justify-between gap-2">
          <button class="btn btn-outline btn-sm" data-act="keluar" aria-label="Keluar sementara">${ic('chevL', 'h-4 w-4')}Keluar</button>
          <div class="flex items-center gap-1.5 rounded-full bg-primary-container px-3 py-1 text-on-primary" role="timer" aria-label="Sisa waktu">${ic('clock', 'h-4 w-4')}<span id="tm" class="font-mono text-mono-md tabular-nums">${fmtJam(sisa)}</span></div>
          <button class="btn btn-primary btn-sm" data-act="serahkan">Serahkan</button>
        </div>
        <div class="mt-gutter-sm flex items-center justify-between text-label-md"><span class="tabular-nums text-on-surface-variant" id="no">Soal ${idx + 1} / ${ids.length}</span><span id="st" class="flex items-center gap-1 text-success">${ic('cloud', 'h-4 w-4')}Tersimpan</span></div>
        <div class="bar mt-1.5 h-1"><i id="pr" style="width:${pctClamp(jumlahJawab(), ids.length)}%"></i></div>
      </header>
      <div class="grid flex-1 content-start gap-gutter-lg px-page-margin py-gutter-lg lg:grid-cols-[1fr_280px]">
        <section id="soal" aria-live="polite">${kartu()}</section>
        <aside class="hidden lg:block"><div class="card sticky top-28"><p class="mb-2 font-title text-title-md">Navigasi soal</p><div class="grid grid-cols-6 gap-1.5" id="navd">${raw(nomor())}</div></div></aside>
      </div>
      <footer class="sticky bottom-0 z-30 border-t border-outline-variant/40 bg-surface-container-lowest px-page-margin py-gutter-md" style="padding-bottom:calc(.75rem + env(safe-area-inset-bottom))">
        <div class="mx-auto grid max-w-[1024px] grid-cols-[auto_auto_1fr_1fr] items-center gap-2">
          <button class="btn btn-outline px-3.5" data-act="prev" aria-label="Soal sebelumnya" ${idx === 0 ? 'disabled' : ''}>${ic('chevL', 'h-4 w-4')}<span class="hidden sm:inline">Sebelumnya</span></button>
          <button class="btn-icon" data-act="grid" aria-label="Daftar nomor soal">${ic('grid', 'h-5 w-5')}</button>
          <button class="btn whitespace-nowrap px-3.5 ${tombolRagu() ? 'btn-tonal' : 'btn-outline'}" data-act="ragu" aria-pressed="${String(!!(!!tombolRagu()))}">${ic('flag', 'h-4 w-4')}Ragu-ragu</button>
          <button class="btn btn-primary whitespace-nowrap" data-act="next" ${idx === ids.length - 1 ? 'disabled' : ''}>Selanjutnya${ic('chevR', 'h-4 w-4')}</button>
        </div>
      </footer>
    </div>`);
  }
  // render hanya bagian yang berubah (cepat)
  function segar() {
    root.querySelector('#soal').innerHTML = kartu().toString();
    root.querySelector('#no').textContent = `Soal ${idx + 1} / ${ids.length}`;
    root.querySelector('#pr').style.width = pctClamp(jumlahJawab(), ids.length) + '%';
    const nd = root.querySelector('#navd'); if (nd) nd.innerHTML = nomor();
    const rg = root.querySelector('[data-act=ragu]'); rg.className = 'btn whitespace-nowrap px-3.5 ' + (tombolRagu() ? 'btn-tonal' : 'btn-outline'); rg.setAttribute('aria-pressed', !!tombolRagu());
    root.querySelector('[data-act=prev]').disabled = idx === 0;
    root.querySelector('[data-act=next]').disabled = idx === ids.length - 1;
    ls.set('idx:' + id, idx);
  }
  const ke = (i) => { idx = Math.max(0, Math.min(ids.length - 1, i)); segar(); window.scrollTo(0, 0); };
  const ubah = (f) => { const k = ids[idx]; const j = { ...(J[k] || { j: null, r: 0 }) }; f(j); J[k] = j; simpan(); segar(); };

  const aksi = {
    pilih: (el) => { ubah((j) => { j.j = el.dataset.h; }); if (navigator.vibrate) navigator.vibrate(8); },
    kosongkan: () => ubah((j) => { j.j = null; }),
    ragu: () => ubah((j) => { j.r = j.r ? 0 : 1; }),
    prev: () => ke(idx - 1), next: () => ke(idx + 1),
    ke: (el) => { ke(Number(el.dataset.i)); if (gridSheet) gridSheet.tutup(); },
    serahkan: () => serahkan(false),
    keluar: async () => { if (await konfirmasi({ judul: 'Keluar sementara?', teks: 'Timer TETAP berjalan di server. Anda bisa lanjut dari Beranda selama waktu belum habis.', ok: 'Keluar' })) { await sinkron(); nav('beranda'); } },
    grid: () => {
      gridSheet = sheet(html`<h3 class="font-headline text-headline-md mb-1">Nomor soal</h3>
        <p class="mb-3 flex flex-wrap gap-3 text-label-md text-on-surface-variant"><span><i class="mr-1 inline-block h-3 w-3 rounded-sm bg-success-container align-middle"></i>Dijawab</span><span><i class="mr-1 inline-block h-3 w-3 rounded-sm bg-warning-container align-middle"></i>Ragu</span><span><i class="mr-1 inline-block h-3 w-3 rounded-sm bg-surface-container align-middle"></i>Kosong</span></p>
        <div class="grid grid-cols-6 gap-1.5 sm:grid-cols-10" id="gs">${raw(nomor())}</div>`, { onTutup: () => { gridSheet = null; } });
      gridSheet.el.addEventListener('click', (e) => { const b = e.target.closest('[data-act=ke]'); if (b) aksi.ke(b); });
    },
  };
  let gridSheet = null;
  const klik = (e) => { const t = e.target.closest('[data-act]'); if (t && aksi[t.dataset.act] && root.contains(t)) aksi[t.dataset.act](t); };
  const tombol = (e) => {
    if (selesai || e.target.closest('input,textarea') || document.querySelector('.backdrop')) return;
    const k = e.key.toUpperCase();
    if (e.key === 'ArrowRight') ke(idx + 1); else if (e.key === 'ArrowLeft') ke(idx - 1);
    else if (HURUF.includes(k) && !e.ctrlKey && !e.metaKey) ubah((j) => { j.j = k; });
    else if (k === 'R') aksi.ragu();
  };
  root.addEventListener('click', klik);
  document.addEventListener('keydown', tombol);

  tampil();
  ke(idx);

  // timer & sinkron
  let terakhirSinkron = Date.now();
  const tik = setInterval(() => {
    const s = sisaDetik();
    const tm = root.querySelector('#tm');
    if (tm) { tm.textContent = fmtJam(s); tm.parentElement.classList.toggle('bg-error', s <= 300); tm.parentElement.classList.toggle('bg-primary-container', s > 300); }
    if (s <= 0) serahkan(true);
    else if (Date.now() - terakhirSinkron > 30000) { terakhirSinkron = Date.now(); sinkron(); }
  }, 1000);
  const tersembunyi = () => { if (document.visibilityState === 'hidden') sinkron(true); };
  document.addEventListener('visibilitychange', tersembunyi);
  addEventListener('pagehide', tersembunyi);
  addEventListener('beforeunload', peringatan);
  function peringatan(e) { if (!selesai && adaSinkron) { e.preventDefault(); e.returnValue = ''; } }
  if (sisaDetik() <= 0) serahkan(true);

  return () => {
    clearInterval(tik); root.removeEventListener('click', klik); document.removeEventListener('keydown', tombol);
    document.removeEventListener('visibilitychange', tersembunyi); removeEventListener('pagehide', tersembunyi); removeEventListener('beforeunload', peringatan);
    if (!selesai) sinkron(true);
  };
}
