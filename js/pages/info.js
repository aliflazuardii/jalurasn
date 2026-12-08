import { konteks } from '../core/router.js';
import { html, ic, render, header } from '../core/ui.js';

export const meta = { judul: 'Panduan SKD', navAktif: 'profil' };

const BAGIAN = [
  ['TWK — Tes Wawasan Kebangsaan', 'Pilar Negara (Pancasila, UUD 1945, NKRI, Bhinneka Tunggal Ika), Nasionalisme, Integritas, Bela Negara, Bahasa Indonesia, Sejarah Kebangsaan, pilihan kata dan literasi.', 'Setiap jawaban benar bernilai 5, salah/kosong 0.'],
  ['TIU — Tes Intelegensia Umum', 'Verbal (analogi, silogisme, analitis), Numerik (hitungan, deret angka, perbandingan, soal cerita), Figural (pola dan ketidaksamaan gambar).', 'Setiap jawaban benar bernilai 5. Kerjakan yang mudah dulu, tandai ragu-ragu lalu kembali.'],
  ['TKP — Tes Karakteristik Pribadi', 'Pelayanan publik, jejaring kerja, sosial budaya, teknologi informasi dan komunikasi, profesionalisme, dan anti-radikalisme.', 'Tidak ada jawaban salah: setiap pilihan bernilai 1–5. Pilih sikap paling profesional, melayani, dan berintegritas.'],
];
const TIPS = [
  'Latihan rutin lebih baik daripada maraton: usahakan memenuhi target harian agar streak terjaga.',
  'Setelah try out, baca pembahasan SEMUA soal salah dan ragu-ragu, lalu gunakan “Ulang Soal Salah”.',
  'TIU numerik: hafalkan pola deret dan perkalian. Latih per sub-materi sampai akurasi di atas 80%.',
  'TKP: jangan terlalu lama. Cari jawaban yang paling melayani masyarakat dan sesuai aturan.',
  'Simulasikan kondisi asli: kerjakan satu kali duduk, 100 menit, tanpa membuka catatan.',
  'Kelola waktu: rata-rata sekitar 55 detik per soal. Lompati soal yang menyita waktu.',
];

export async function mount(root) {
  const s = konteks.boot?.set;
  render(root, html`<div class="page">${header('Panduan & Kisi-kisi', { back: true })}
    <div class="page-grid mx-auto max-w-[760px]">
      <section class="card grid gap-2"><h2 class="h-section">Format SKD</h2>
        <p class="text-body-md">${s ? `${s.jumlah.twk + s.jumlah.tiu + s.jumlah.tkp} soal dalam ${s.durasiMenit} menit` : '110 soal dalam 100 menit'} — TWK ${s ? s.jumlah.twk : 30}, TIU ${s ? s.jumlah.tiu : 35}, TKP ${s ? s.jumlah.tkp : 45}. Skor maksimal ${s ? s.maks.total : 550}.</p>
        <p class="text-body-md">Ambang batas yang dipakai di aplikasi ini: TWK ${s ? s.ambang.twk : 65}, TIU ${s ? s.ambang.tiu : 80}, TKP ${s ? s.ambang.tkp : 166}.</p>
        <div class="flex gap-2 rounded-md bg-warning-container p-3 text-on-warning-container">${ic('alert', 'h-5 w-5')}<p class="text-body-md">Ambang batas dan kisi-kisi bisa berubah setiap tahun. Aplikasi ini bukan situs resmi. Selalu cocokkan dengan pengumuman BKN dan KemenPAN-RB sebelum mengambil keputusan.</p></div></section>
      ${BAGIAN.map(([j, i, p]) => html`<section class="card grid gap-1.5"><h2 class="font-title text-title-lg">${j}</h2><p class="text-body-md">${i}</p><p class="text-body-md text-on-surface-variant">${p}</p></section>`)}
      <section class="card grid gap-2"><h2 class="h-section">Tips belajar</h2><ul class="grid gap-2">${TIPS.map((t) => html`<li class="flex gap-2 text-body-md"><span class="text-primary">${ic('check', 'h-5 w-5')}</span>${t}</li>`)}</ul></section>
      <section class="card grid gap-1 text-body-md"><h2 class="h-section">Tentang soal & lisensi</h2>
        <p>Soal bawaan diadaptasi dari proyek open-source JalurASN (© 2026 Roki Fauzi, lisensi MIT). Soal adalah latihan buatan, bukan soal ujian asli. Jika menemukan kunci jawaban yang meragukan, laporkan lewat diskusi soal.</p></section>
      <a class="btn btn-primary self-center" href="#/${konteks.user ? 'tryout' : 'masuk'}">${konteks.user ? 'Mulai Try Out' : 'Masuk'}</a>
    </div></div>`);
}
