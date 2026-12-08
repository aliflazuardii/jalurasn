import { api } from '../core/api.js';
import { konteks } from '../core/router.js';
import { html, render, ic, header, toast, esc, raw } from '../core/ui.js';

export const meta = { judul: 'Tanya AI', navAktif: 'latihan' };

export async function mount(root, { q }) {
  const aktif = konteks.boot?.set?.aiAktif;
  const konteksSoal = q.soal && q.att ? { soalId: q.soal, attemptId: q.att } : null;
  const riwayat = [];
  let sisa = null, sibukK = false;
  const saran = ['Jelaskan perbedaan TWK, TIU, dan TKP', 'Cara cepat mengerjakan deret angka', 'Apa itu 4 pilar kebangsaan?', 'Tips TKP agar skor di atas 166'];
  render(root, html`<div class="page flex flex-col" style="min-height:calc(100dvh - 5rem)">
    ${header('Tanya AI', { back: true, sub: 'Tutor SKD — jawaban bisa keliru, cek sumber resmi' })}
    ${!aktif ? html`<div class="card text-center text-on-surface-variant">Asisten AI belum diaktifkan oleh pengelola.</div>` : html`
    <div id="chat" class="flex flex-1 flex-col gap-gutter-md pb-4" aria-live="polite">
      <div class="card bg-surface-container-low"><p class="text-body-md">${konteksSoal ? 'Saya melihat soal yang Anda pilih beserta pembahasannya. Apa yang ingin Anda tanyakan?' : 'Halo! Tanyakan materi SKD, cara mengerjakan soal, atau strategi belajar.'}</p>
      <div class="mt-2 flex flex-wrap gap-1.5">${saran.map((s) => html`<button class="chip" data-s="${s}">${s}</button>`)}</div></div></div>
    <form id="f" class="sticky bottom-[72px] z-20 -mx-page-margin flex items-end gap-2 border-t border-outline-variant/40 bg-surface px-page-margin py-gutter-md">
      <textarea class="input flex-1" style="min-height:48px;height:48px" rows="1" id="t" maxlength="800" placeholder="Tulis pertanyaan…" required></textarea>
      <button class="btn btn-primary h-12 w-12 px-0" type="submit" aria-label="Kirim">${ic('send', 'h-5 w-5')}</button></form>
    <p class="text-center text-label-md text-on-surface-variant" id="sisa"></p>`}
  </div>`);
  if (!aktif) return;
  const chat = root.querySelector('#chat'), t = root.querySelector('#t');
  const tambah = (peran, teks) => {
    const d = document.createElement('div');
    d.className = peran === 'u' ? 'ml-8 self-end rounded-lg rounded-br-sm bg-primary px-3.5 py-2.5 text-on-primary' : 'mr-8 rounded-lg rounded-bl-sm border border-outline-variant/40 bg-surface-container-lowest px-3.5 py-2.5';
    d.style.whiteSpace = 'pre-wrap'; d.textContent = teks;
    chat.appendChild(d); d.scrollIntoView({ block: 'end', behavior: 'smooth' });
    return d;
  };
  const kirim = async (teks) => {
    if (sibukK || !teks.trim()) return;
    sibukK = true; tambah('u', teks); t.value = '';
    const w = tambah('m', 'Sedang berpikir…'); w.classList.add('animate-pulse');
    try {
      const d = await api('aiTanya', { pertanyaan: teks, riwayat: riwayat.slice(-6), ...(riwayat.length === 0 && konteksSoal ? konteksSoal : konteksSoal || {}) }, { retry: 0, timeout: 60000 });
      w.classList.remove('animate-pulse'); w.textContent = d.jawaban;
      riwayat.push({ r: 'u', t: teks }, { r: 'm', t: d.jawaban }); sisa = d.sisa;
      root.querySelector('#sisa').textContent = `Sisa ${sisa} pertanyaan hari ini`;
    } catch (e) { w.remove(); toast(e.message, 'error', 5000); }
    sibukK = false;
  };
  const sub = (e) => { e.preventDefault(); kirim(t.value); };
  const kl = (e) => { const c = e.target.closest('[data-s]'); if (c) kirim(c.dataset.s); };
  root.querySelector('#f').addEventListener('submit', sub);
  chat.addEventListener('click', kl);
}
