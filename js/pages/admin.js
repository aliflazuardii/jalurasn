import { api } from '../core/api.js';
import { konteks } from '../core/router.js';
import { muatBoot } from '../core/boot.js';
import { html, render, ic, raw, header, skel, kosong, sheet, toast, sibuk, konfirmasi, delegasi, galatBox, fmtTgl, fmtWaktuLalu, debounce, HURUF } from '../core/ui.js';

export const meta = { judul: 'Panel Admin', navAktif: 'profil', lebar: true };

const TAB = [['ringkas', 'Ringkas'], ['soal', 'Soal'], ['impor', 'Impor'], ['paket', 'Paket'], ['flash', 'Flashcard'], ['pengguna', 'Pengguna'], ['laporan', 'Laporan'], ['atur', 'Pengaturan']];
const LABEL_ATUR = { namaApp: 'Nama aplikasi', tanggalSKD: 'Tanggal SKD (TTTT-BB-HH)', durasiMenit: 'Durasi (menit)', durasiTambahanMenit: 'Waktu tambahan (menit)', jumlahTWK: 'Jumlah soal TWK', jumlahTIU: 'Jumlah soal TIU', jumlahTKP: 'Jumlah soal TKP', ambangTWK: 'Ambang TWK', ambangTIU: 'Ambang TIU', ambangTKP: 'Ambang TKP', targetHarianDefault: 'Target harian bawaan', penguasaanBenarBerturut: 'Benar berturut-turut utk “dikuasai”', batasAIHarian: 'Batas tanya AI/hari (0 = nonaktif)', materiMaksMB: 'Maks. ukuran unggahan (MB)', aiModel: 'Model Gemini' };

export async function mount(root, { q, nav, batal }) {
  if (konteks.user.role !== 'admin') { nav('beranda', true); return; }
  let tab = TAB.some((t) => t[0] === q.tab) ? q.tab : 'ringkas';
  const kerangka = () => render(root, html`<div class="page">${header('Panel Admin', { back: '#/profil' })}
    <div class="mb-gutter-md flex gap-1 overflow-x-auto hide-scroll" role="tablist">${TAB.map(([k, l]) => html`<button role="tab" aria-selected="${String(!!(k === tab))}" class="btn btn-sm shrink-0 ${k === tab ? 'btn-primary' : 'btn-outline'}" data-act="tab" data-t="${k}">${l}</button>`)}</div>
    <div id="isi" class="mx-auto max-w-[900px]">${skel(3, 'h-20')}</div></div>`);
  const isi = () => root.querySelector('#isi');
  const muat = async () => {
    kerangka();
    try { await T[tab](isi()); } catch (e) { if (!batal()) render(isi(), galatBox(e, 'ulang')); }
  };

  const T = {
    async ringkas(el) {
      const [r, v] = await Promise.all([api('adm_ringkas'), api('adm_validasi')]);
      render(el, html`<div class="grid grid-cols-2 gap-gutter-md sm:grid-cols-3">${[['Pengguna', r.pengguna], ['Percobaan', r.percobaan], ['Soal aktif', r.soalAktif], ['Soal draf', r.soalDraf], ['Laporan baru', r.laporan], ['AI hari ini', r.aiHariIni]].map(([l, n]) => html`<div class="card text-center"><p class="font-display text-display-lg-mobile tabular-nums text-primary">${n}</p><p class="text-label-md text-on-surface-variant">${l}</p></div>`)}</div>
        <section class="card mt-gutter-lg grid gap-2"><div class="flex items-center justify-between"><h2 class="h-section">Kelengkapan paket</h2><span class="chip ${v.ok ? 'chip-success' : 'chip-warning'}">${v.ok ? 'Semua lengkap' : 'Ada yang kurang'}</span></div>
          ${v.paket.map((p) => html`<div class="flex items-center gap-2 text-body-md"><b class="w-10">${p.id}</b><span class="tabular-nums text-on-surface-variant">TWK ${p.twk} · TIU ${p.tiu} · TKP ${p.tkp}</span>${p.galat.length ? html`<span class="chip chip-warning py-0">${p.galat.join(', ')}</span>` : html`<span class="text-success">${ic('check', 'h-4 w-4')}</span>`}</div>`)}
          ${r.soalAktif === 0 ? html`<p class="rounded-md bg-warning-container p-3 text-body-md text-on-warning-container">Bank soal masih kosong. Buka tab <b>Impor</b> dan pilih berkas <code>soal-awal.json</code>.</p>` : ''}</section>`);
    },

    async soal(el) {
      let f = { cari: '', paketId: '', kat: '', status: '', hal: 1 };
      const paket = (await api('adm_paketList')).items;
      const kerangkaS = () => render(el, html`<div class="mb-gutter-md grid grid-cols-2 gap-2 sm:grid-cols-5">
        <input class="input sm:col-span-2" id="fc" type="search" placeholder="Cari teks / ID / sub…" value="${f.cari}">
        <select class="input" id="fp"><option value="">Semua paket</option>${paket.map((p) => html`<option value="${p.id}" ${f.paketId === p.id ? 'selected' : ''}>${p.id}</option>`)}</select>
        <select class="input" id="fk"><option value="">TWK/TIU/TKP</option>${['TWK', 'TIU', 'TKP'].map((k) => html`<option ${f.kat === k ? 'selected' : ''}>${k}</option>`)}</select>
        <select class="input" id="fs"><option value="">Semua status</option><option ${f.status === 'AKTIF' ? 'selected' : ''}>AKTIF</option><option ${f.status === 'DRAF' ? 'selected' : ''}>DRAF</option></select></div>
        <div class="mb-gutter-md flex justify-between"><span id="tot" class="text-label-md text-on-surface-variant"></span><button class="btn btn-primary btn-sm" data-act="soalBaru">${ic('plus', 'h-4 w-4')}Soal baru</button></div><div id="ls" class="grid gap-gutter-sm">${skel(4, 'h-16')}</div><div id="pg" class="mt-gutter-md flex justify-center gap-2"></div>`);
      const muatL = async () => {
        const d = await api('adm_soalList', { ...f, per: 20 });
        el.querySelector('#tot').textContent = `${d.total} soal`;
        el.querySelector('#ls').innerHTML = html`${(d.items.length ? d.items.map((s) => html`<button class="card card-tap flex items-start gap-3 p-3 text-left" data-act="soalEdit" data-id="${s.id}"><span class="chip ${s.status === 'AKTIF' ? '' : 'chip-warning'}">${s.k}</span><span class="min-w-0 flex-1"><span class="block text-label-md text-on-surface-variant">${s.id} · ${s.s}</span><span class="line-clamp-2 text-body-md">${s.q}</span></span></button>`) : kosong('search', 'Tidak ada soal', 'Ubah filter atau impor soal.'))}`.toString();
        const maks = Math.ceil(d.total / 20);
        el.querySelector('#pg').innerHTML = maks > 1 ? `<button class="btn btn-outline btn-sm" data-act="hal" data-d="-1" ${f.hal <= 1 ? 'disabled' : ''}>Sebelumnya</button><span class="self-center text-label-md">Hal ${f.hal} / ${maks}</span><button class="btn btn-outline btn-sm" data-act="hal" data-d="1" ${f.hal >= maks ? 'disabled' : ''}>Berikutnya</button>` : '';
        T._soalCache = Object.fromEntries(d.items.map((s) => [s.id, s]));
      };
      kerangkaS(); await muatL();
      const cari = debounce(() => { f.hal = 1; muatL().catch((e) => toast(e.message, 'error')); }, 350);
      el.addEventListener('input', (e) => { if (e.target.id === 'fc') { f.cari = e.target.value; cari(); } });
      el.addEventListener('change', (e) => { const m = { fp: 'paketId', fk: 'kat', fs: 'status' }[e.target.id]; if (m) { f[m] = e.target.value; f.hal = 1; muatL(); } });
      el.addEventListener('click', (e) => {
        const t = e.target.closest('[data-act]'); if (!t) return;
        if (t.dataset.act === 'hal') { f.hal += Number(t.dataset.d); muatL(); }
        if (t.dataset.act === 'soalEdit') formSoal(T._soalCache[t.dataset.id], paket, muatL);
        if (t.dataset.act === 'soalBaru') formSoal(null, paket, muatL);
      });
    },

    async impor(el) {
      render(el, html`<section class="card grid gap-gutter-md"><h2 class="h-section">Impor soal dari berkas JSON</h2>
        <p class="text-body-md text-on-surface-variant">Pilih <code>soal-awal.json</code> (1.100 soal bawaan) atau berkas Anda sendiri. Format: larik soal, atau objek berisi <code>{"soal":[…]}</code>. Setiap soal: <code>id, paketId, k (TWK/TIU/TKP), s, q, o[5], kunci (TWK/TIU) atau skor[5] (TKP), p, status, sumber</code>. Dikirim bertahap 200 per permintaan.</p>
        <label class="flex items-center gap-2 text-body-md"><input type="checkbox" id="ganti" class="h-5 w-5"> Timpa soal dengan ID yang sudah ada</label>
        <label class="btn btn-primary self-start cursor-pointer">${ic('upload', 'h-4 w-4')} Pilih berkas JSON<input class="sr-only" type="file" id="fj" accept="application/json,.json"></label>
        <div id="lap" class="grid gap-2" aria-live="polite"></div></section>`);
      el.querySelector('#fj').addEventListener('change', async (e) => {
        const file = e.target.files[0]; e.target.value = ''; if (!file) return;
        const lap = el.querySelector('#lap'), ganti = el.querySelector('#ganti').checked;
        let baris;
        try { const j = JSON.parse(await file.text()); baris = Array.isArray(j) ? j : j.soal; if (!Array.isArray(baris) || !baris.length) throw 0; } catch { toast('Berkas bukan JSON soal yang valid.', 'error'); return; }
        let tambah = 0, ubah = 0; const galat = [];
        for (let i = 0; i < baris.length; i += 200) {
          lap.innerHTML = `<div class="bar"><i style="width:${Math.round((i / baris.length) * 100)}%"></i></div><p class="text-body-md">Mengirim ${Math.min(i + 200, baris.length)} dari ${baris.length}…</p>`;
          try { const d = await api('adm_soalImpor', { baris: baris.slice(i, i + 200), mode: ganti ? 'ganti' : 'tambah' }, { retry: 0, timeout: 120000 }); tambah += d.ditambah; ubah += d.diperbarui; d.galat.forEach((g) => galat.push(`Baris ${i + g.baris}: ${g.pesan}`)); }
          catch (er) { galat.push('Permintaan gagal: ' + er.message); break; }
        }
        lap.innerHTML = html`<div class="bar"><i style="width:100%"></i></div><p class="font-title text-title-md">Selesai: ${tambah} ditambah, ${ubah} diperbarui, ${galat.length} galat.</p>${galat.length ? html`<ul class="max-h-48 overflow-y-auto rounded-md bg-error-container p-3 text-label-md text-on-error-container">${galat.slice(0, 50).map((g) => html`<li>${g}</li>`)}</ul>` : ''}`.toString();
        muatBoot().catch(() => {});
      });
    },

    async paket(el) {
      const tampilP = async () => {
        const d = (await api('adm_paketList')).items;
        render(el, html`<div class="mb-gutter-md flex justify-end"><button class="btn btn-primary btn-sm" data-act="pBaru">${ic('plus', 'h-4 w-4')}Paket baru</button></div><div class="grid gap-gutter-sm">${d.map((p) => html`<button class="card card-tap flex items-center gap-3 text-left" data-act="pEdit" data-id="${p.id}"><b class="w-10">${p.id}</b><span class="min-w-0 flex-1"><span class="block truncate font-title text-title-md">${p.judul}</span><span class="text-label-md text-on-surface-variant">${p.soal} soal · ${p.durasiMenit} menit · urutan ${p.urutan}</span></span><span class="chip ${p.aktif ? 'chip-success' : 'chip-muted'}">${p.aktif ? 'Aktif' : 'Nonaktif'}</span></button>`)}</div>`);
        el._d = Object.fromEntries(d.map((p) => [p.id, p]));
      };
      await tampilP();
      el.onclick = (e) => {
        const t = e.target.closest('[data-act]'); if (!t) return;
        const p = t.dataset.act === 'pEdit' ? el._d[t.dataset.id] : { id: '', judul: '', durasiMenit: 100, aktif: true, urutan: Object.keys(el._d).length + 1 };
        const baru = !p.id;
        const s = sheet(html`<h3 class="font-headline text-headline-md">${baru ? 'Paket baru' : 'Ubah ' + p.id}</h3><form id="pf" class="mt-3 grid gap-3">
          <div><label class="label">ID paket</label><input class="input" name="id" value="${p.id}" ${baru ? '' : 'readonly'} pattern="[A-Za-z0-9_-]{2,20}" required placeholder="P11"></div>
          <div><label class="label">Judul</label><input class="input" name="judul" value="${p.judul}" maxlength="80" required></div>
          <div class="grid grid-cols-2 gap-3"><div><label class="label">Durasi (menit)</label><input class="input" name="durasiMenit" type="number" min="10" max="300" value="${p.durasiMenit}"></div><div><label class="label">Urutan</label><input class="input" name="urutan" type="number" value="${p.urutan}"></div></div>
          <label class="flex items-center gap-2"><input type="checkbox" name="aktif" class="h-5 w-5" ${p.aktif ? 'checked' : ''}> Aktif (tampil bagi pengguna)</label><button class="btn btn-primary" type="submit">Simpan</button></form>`);
        s.el.querySelector('#pf').addEventListener('submit', (ev) => { ev.preventDefault(); const f = ev.target; const v = Object.fromEntries(new FormData(f)); v.aktif = f.aktif.checked; sibuk(f.querySelector('[type=submit]'), async () => { try { await api('adm_paketSimpan', v, { retry: 0 }); s.tutup(); tampilP(); muatBoot().catch(() => {}); } catch (er) { toast(er.message, 'error'); } }); });
      };
    },

    async flash(el) {
      const tampilF = async () => {
        const d = await api('flashcard');
        render(el, html`<section class="card mb-gutter-md"><form id="ff" class="grid gap-2 sm:grid-cols-[110px_1fr_1fr_auto]"><select class="input" name="k"><option>TWK</option><option>TIU</option><option>TKP</option></select><input class="input" name="depan" placeholder="Sisi depan (pertanyaan)" required maxlength="300"><input class="input" name="belakang" placeholder="Sisi belakang (jawaban)" required maxlength="600"><button class="btn btn-primary" type="submit">Tambah</button></form></section>
          <div class="grid gap-gutter-sm">${d.kartu.length ? d.kartu.map((k) => html`<div class="card flex items-center gap-3 p-3"><span class="chip">${k.k}</span><span class="min-w-0 flex-1 text-body-md"><b>${k.depan}</b><br><span class="text-on-surface-variant">${k.belakang}</span></span><button class="btn-icon" data-act="fHapus" data-id="${k.id}" aria-label="Hapus">${ic('trash', 'h-5 w-5')}</button></div>`) : kosong('layers', 'Belum ada flashcard', 'Tambahkan kartu di atas.')}</div>`);
        el.querySelector('#ff').addEventListener('submit', (e) => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); sibuk(e.target.querySelector('[type=submit]'), async () => { try { await api('adm_flashSimpan', v, { retry: 0 }); tampilF(); } catch (er) { toast(er.message, 'error'); } }); });
      };
      await tampilF();
      el.onclick = async (e) => { const t = e.target.closest('[data-act=fHapus]'); if (t) { try { await api('adm_flashHapus', { id: t.dataset.id }); tampilF(); } catch (er) { toast(er.message, 'error'); } } };
    },

    async pengguna(el) {
      let cari = '', hal = 1, d;
      const gambar = async () => {
        d = await api('adm_penggunaList', { cari, hal });
        el.querySelector('#lp').innerHTML = html`${(d.items.length ? d.items.map((u) => html`<button class="card card-tap flex items-center gap-3 p-3 text-left" data-act="uEdit" data-id="${u.id}"><span class="min-w-0 flex-1"><span class="block truncate font-title text-title-md">${u.nama}</span><span class="block truncate text-label-md text-on-surface-variant">${u.email} · daftar ${fmtTgl(u.tgl)} · ${u.percobaan}× try out</span></span>${u.role === 'admin' ? html`<span class="chip chip-success">Admin</span>` : ''}${u.isMentor ? html`<span class="chip">Mentor</span>` : ''}</button>`) : kosong('users', 'Tidak ditemukan', ''))}`.toString();
        const maks = Math.ceil(d.total / 25);
        el.querySelector('#pg').innerHTML = maks > 1 ? `<button class="btn btn-outline btn-sm" data-act="hal" data-d="-1" ${hal <= 1 ? 'disabled' : ''}>Sebelumnya</button><span class="self-center text-label-md">Hal ${hal} / ${maks}</span><button class="btn btn-outline btn-sm" data-act="hal" data-d="1" ${hal >= maks ? 'disabled' : ''}>Berikutnya</button>` : '';
      };
      render(el, html`<input class="input mb-gutter-md" id="cp" type="search" placeholder="Cari nama / email…"><div id="lp" class="grid gap-gutter-sm"></div><div id="pg" class="mt-gutter-md flex justify-center gap-2"></div>`);
      await gambar();
      el.querySelector('#cp').addEventListener('input', debounce((e) => { cari = e.target.value; hal = 1; gambar(); }, 350));
      el.onclick = (e) => {
        const t = e.target.closest('[data-act]'); if (!t) return;
        if (t.dataset.act === 'hal') { hal += Number(t.dataset.d); gambar(); }
        if (t.dataset.act === 'uEdit') {
          const u = d.items.find((x) => x.id === t.dataset.id);
          const s = sheet(html`<h3 class="font-headline text-headline-md">${u.nama}</h3><p class="text-body-md text-on-surface-variant">${u.email}</p>
            <form id="uf" class="mt-3 grid gap-3"><label class="flex items-center gap-2"><input type="checkbox" name="admin" class="h-5 w-5" ${u.role === 'admin' ? 'checked' : ''}> Admin</label>
            <label class="flex items-center gap-2"><input type="checkbox" name="isMentor" class="h-5 w-5" ${u.isMentor ? 'checked' : ''}> Mentor</label>
            <div class="grid grid-cols-2 gap-3"><div><label class="label">Tahun lolos</label><input class="input" name="tahunLolos" type="number" min="0" max="2100"></div><div><label class="label">Instansi</label><input class="input" name="instansiLolos" maxlength="80"></div></div>
            <button class="btn btn-primary" type="submit">Simpan</button><button class="btn btn-outline" type="button" id="rs">Reset kata sandi</button></form>`);
          s.el.querySelector('#uf').addEventListener('submit', (ev) => { ev.preventDefault(); const f = ev.target; sibuk(f.querySelector('[type=submit]'), async () => { try { await api('adm_penggunaUbah', { id: u.id, role: f.admin.checked ? 'admin' : 'user', isMentor: f.isMentor.checked, tahunLolos: f.tahunLolos.value || 0, instansiLolos: f.instansiLolos.value }, { retry: 0 }); s.tutup(); gambar(); } catch (er) { toast(er.message, 'error'); } }); });
          s.el.querySelector('#rs').addEventListener('click', async (ev) => { if (await konfirmasi({ judul: 'Reset kata sandi?', teks: 'Kata sandi sementara akan dibuat. Sampaikan kepada pengguna secara pribadi.', ok: 'Reset' })) { try { const r = await api('adm_resetSandi', { id: u.id }, { retry: 0 }); s.set(html`<h3 class="font-headline text-headline-md">Kata sandi sementara</h3><p class="my-3 select-all rounded-md bg-surface-container-low p-4 text-center font-mono text-title-lg">${r.sandiSementara}</p><p class="text-body-md text-on-surface-variant">Minta pengguna menggantinya setelah masuk. Tampil sekali ini saja.</p><button class="btn btn-primary mt-4 w-full" data-tutup>Selesai</button>`); } catch (er) { toast(er.message, 'error'); } } });
        }
      };
    },

    async laporan(el) {
      const tampilL = async () => {
        const d = (await api('adm_laporanList')).items;
        render(el, d.length ? html`<div class="grid gap-gutter-sm">${d.map((l) => html`<article class="card grid gap-1.5"><div class="flex flex-wrap items-center gap-2"><span class="chip">${l.jenis}</span><span class="chip ${l.status === 'baru' ? 'chip-warning' : 'chip-muted'}">${l.status}</span><span class="text-label-md text-on-surface-variant">oleh ${l.pelapor} · ${fmtWaktuLalu(l.tgl)}</span></div><p class="text-body-md"><b>Alasan:</b> ${l.alasan}</p><p class="rounded-md bg-surface-container-low p-2 text-body-md">${l.cuplikan}</p>
          ${l.status === 'baru' ? html`<div class="flex gap-2"><button class="btn btn-danger btn-sm" data-act="lTutup" data-id="${l.id}" data-a="sembunyikan">Sembunyikan konten</button><button class="btn btn-outline btn-sm" data-act="lTutup" data-id="${l.id}" data-a="abaikan">Abaikan</button></div>` : ''}</article>`)}</div>` : kosong('shield', 'Tidak ada laporan', 'Semua bersih.'));
      };
      await tampilL();
      el.onclick = async (e) => { const t = e.target.closest('[data-act=lTutup]'); if (t) { try { await api('adm_laporanTutup', { id: t.dataset.id, aksi: t.dataset.a }, { retry: 0 }); tampilL(); } catch (er) { toast(er.message, 'error'); } } };
    },

    async atur(el) {
      const { nilai } = await api('adm_pengaturanGet');
      render(el, html`<form id="af" class="card grid gap-gutter-md sm:grid-cols-2">${Object.keys(LABEL_ATUR).map((k) => html`<div><label class="label" for="a-${k}">${LABEL_ATUR[k]}</label><input class="input" id="a-${k}" name="${k}" value="${nilai[k]}" ${typeof nilai[k] === 'number' ? raw('type="number" min="0" step="1"') : ''}></div>`)}
        <p class="text-label-md text-on-surface-variant sm:col-span-2">Ambang & jumlah soal mengikuti ketentuan resmi terbaru. Kunci API Gemini disimpan di Script Properties (AI_API_KEY), bukan di sini.</p>
        <button class="btn btn-primary sm:col-span-2" type="submit">Simpan pengaturan</button></form>`);
      el.querySelector('#af').addEventListener('submit', (e) => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)); sibuk(e.target.querySelector('[type=submit]'), async () => { try { await api('adm_pengaturanSimpan', { nilai: v }, { retry: 0 }); toast('Pengaturan disimpan.', 'success'); muatBoot().catch(() => {}); } catch (er) { toast(er.message, 'error'); } }); });
    },
  };

  function formSoal(s, paket, sesudah) {
    const baru = !s;
    s = s || { id: '', paketId: paket[0] ? paket[0].id : '', k: 'TWK', s: '', q: '', pre: '', o: ['', '', '', '', ''], kunci: 'A', skor: [1, 2, 3, 4, 5], p: '', status: 'AKTIF', sumber: 'Admin' };
    const sh = sheet(html`<h3 class="font-headline text-headline-md">${baru ? 'Soal baru' : 'Ubah soal'}</h3>
      <form id="sf" class="mt-3 grid gap-3">
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div><label class="label">ID ${baru ? '(kosong = otomatis)' : ''}</label><input class="input" name="id" value="${s.id}" ${baru ? '' : 'readonly'}></div>
          <div><label class="label">Paket</label><select class="input" name="paketId"><option value="">— bank latihan —</option>${paket.map((p) => html`<option ${p.id === s.paketId ? 'selected' : ''}>${p.id}</option>`)}</select></div>
          <div><label class="label">Jenis</label><select class="input" name="k">${['TWK', 'TIU', 'TKP'].map((k) => html`<option ${k === s.k ? 'selected' : ''}>${k}</option>`)}</select></div>
          <div><label class="label">Status</label><select class="input" name="status"><option ${s.status === 'AKTIF' ? 'selected' : ''}>AKTIF</option><option ${s.status === 'DRAF' ? 'selected' : ''}>DRAF</option></select></div></div>
        <div><label class="label">Sub-materi</label><input class="input" name="s" value="${s.s}" maxlength="80" required></div>
        <div><label class="label">Stimulus / bacaan (opsional)</label><textarea class="input" name="pre">${s.pre}</textarea></div>
        <div><label class="label">Pertanyaan</label><textarea class="input" name="q" required>${s.q}</textarea></div>
        <div class="grid gap-2">${HURUF.map((h, i) => html`<div class="flex items-start gap-2"><span class="opt-badge mt-2">${h}</span><textarea class="input min-h-[48px] flex-1" name="o${i}" required>${s.o[i]}</textarea><div class="w-20" data-w="kunci"><input class="input" name="sk${i}" type="number" min="1" max="5" value="${s.skor ? s.skor[i] : i + 1}" aria-label="Bobot ${h}" title="Bobot TKP (1–5)"></div></div>`)}</div>
        <div><label class="label">Kunci jawaban (TWK/TIU)</label><select class="input" name="kunci">${HURUF.map((h) => html`<option ${h === s.kunci ? 'selected' : ''}>${h}</option>`)}</select><p class="hint">Untuk TKP isi bobot 1–5 (masing-masing sekali) di kolom kanan opsi.</p></div>
        <div><label class="label">Pembahasan</label><textarea class="input" name="p" required>${s.p}</textarea></div>
        <div class="flex gap-2">${baru ? '' : html`<button type="button" class="btn btn-danger" id="del">Hapus</button>`}<button class="btn btn-primary flex-1" type="submit">Simpan</button></div></form>`, { lebar: 'max-w-[720px]' });
    const f = sh.el.querySelector('#sf');
    f.addEventListener('submit', (e) => {
      e.preventDefault(); const v = Object.fromEntries(new FormData(f));
      const soal = { id: v.id, paketId: v.paketId, k: v.k, s: v.s, q: v.q, pre: v.pre, o: [0, 1, 2, 3, 4].map((i) => v['o' + i]), kunci: v.kunci, skor: [0, 1, 2, 3, 4].map((i) => Number(v['sk' + i])), p: v.p, status: v.status, sumber: s.sumber };
      sibuk(f.querySelector('[type=submit]'), async () => { try { await api('adm_soalSimpan', { soal }, { retry: 0 }); sh.tutup(); toast('Soal tersimpan.', 'success'); sesudah(); muatBoot().catch(() => {}); } catch (er) { toast(er.message, 'error', 5000); } });
    });
    const del = sh.el.querySelector('#del');
    if (del) del.addEventListener('click', async () => { if (await konfirmasi({ judul: 'Hapus soal ini?', teks: s.id, ok: 'Hapus', bahaya: true })) { try { await api('adm_soalHapus', { id: s.id }); sh.tutup(); sesudah(); } catch (er) { toast(er.message, 'error'); } } });
  }

  const off = delegasi(root, { tab: (el) => { tab = el.dataset.t; muat(); }, ulang: muat });
  await muat();
  return off;
}
