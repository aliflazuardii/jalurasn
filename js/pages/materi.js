import { api } from '../core/api.js';
import { html, render, ic, header, skel, kosong, toast, sibuk, konfirmasi, delegasi, galatBox, fmtBytes, fmtTgl, topbar } from '../core/ui.js';

export const meta = { judul: 'Materi Saya', navAktif: 'latihan' };

/** Kecilkan foto di perangkat sebelum diunggah (hemat kuota & cepat). */
async function kompres(file) {
  if (!/^image\/(jpeg|png)$/.test(file.type) || file.size < 400 * 1024) return file;
  const bmp = await createImageBitmap(file);
  const sk = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas'); c.width = Math.round(bmp.width * sk); c.height = Math.round(bmp.height * sk);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.82));
  return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file;
}
const keBase64 = (f) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(f); });

export async function mount(root, { batal }) {
  let d = null, galat = null;
  const tampil = () => render(root, html`<div class="page">${header('Materi Saya', { back: '#/latihan', sub: 'PDF/JPG/PNG pribadi — hanya Anda yang bisa membukanya' })}
    <div class="page-grid">
      <label class="card flex cursor-pointer flex-col items-center gap-2 border-dashed py-8 text-center hover:bg-surface-container-low"><span class="icon-box rounded-full">${ic('upload', 'h-6 w-6')}</span>
        <span class="font-title text-title-md">Unggah materi</span><span class="text-body-md text-on-surface-variant">PDF, JPG, atau PNG · maks ${d ? d.maksMB : 5} MB</span>
        <input type="file" id="fl" class="sr-only" accept="application/pdf,image/jpeg,image/png"></label>
      ${galat ? galatBox(galat) : !d ? skel(3, 'h-16') : d.items.length ? d.items.map((m) => html`<div class="card flex items-center gap-gutter-md p-3"><span class="icon-box">${ic(m.tipe === 'application/pdf' ? 'doc' : 'image', 'h-6 w-6')}</span>
        <span class="min-w-0 flex-1"><span class="block truncate font-title text-title-md">${m.judul}</span><span class="text-label-md text-on-surface-variant">${fmtBytes(m.ukuran)} · ${fmtTgl(m.tgl)}</span></span>
        <button class="btn-icon" data-act="buka" data-id="${m.id}" aria-label="Buka ${m.judul}">${ic('download', 'h-5 w-5')}</button><button class="btn-icon" data-act="hapus" data-id="${m.id}" aria-label="Hapus ${m.judul}">${ic('trash', 'h-5 w-5')}</button></div>`)
        : kosong('doc', 'Belum ada materi', 'Unggah ringkasan, foto catatan, atau PDF belajar agar mudah dibuka kapan saja.')}
    </div></div>`);
  tampil();
  try { d = await api('materiList'); } catch (e) { galat = e; }
  if (batal()) return;
  tampil();
  const pilih = async (e) => {
    const f0 = e.target.files[0]; e.target.value = '';
    if (!f0) return;
    topbar(true);
    try {
      const f = await kompres(f0);
      if (f.size > d.maksMB * 1048576) throw new Error(`Ukuran berkas melebihi ${d.maksMB} MB.`);
      const judul = (f.name.replace(/\.\w+$/, '') || 'Materi').slice(0, 100);
      const r = await api('materiUnggah', { judul, tipe: f.type, base64: await keBase64(f) }, { retry: 0, timeout: 90000 });
      d.items.unshift(r.item); tampil(); toast('Berkas tersimpan.', 'success');
    } catch (er) { toast(er.message, 'error', 5000); } finally { topbar(false); }
  };
  root.addEventListener('change', pilih);
  const off = delegasi(root, {
    ulang: () => window.__jp.muatUlang(),
    buka: (el) => sibuk(el, async () => {
      try { const r = await api('materiAmbil', { id: el.dataset.id }, { timeout: 90000 });
        const bin = atob(r.base64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
        const url = URL.createObjectURL(new Blob([u], { type: r.tipe })); window.open(url, '_blank'); setTimeout(() => URL.revokeObjectURL(url), 60000);
      } catch (e) { toast(e.message, 'error'); } }),
    hapus: async (el) => { if (await konfirmasi({ judul: 'Hapus berkas?', teks: 'Berkas dihapus permanen.', ok: 'Hapus', bahaya: true })) { try { await api('materiHapus', { id: el.dataset.id }); d.items = d.items.filter((m) => m.id !== el.dataset.id); tampil(); } catch (e) { toast(e.message, 'error'); } } },
  });
  return () => { root.removeEventListener('change', pilih); off(); };
}
