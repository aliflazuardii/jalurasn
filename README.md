# JalurASN Plus — frontend

Aplikasi latihan SKD CPNS (frontend statis untuk GitHub Pages). Backend: Google Apps Script (`Kode.gs` + `Supabase.gs`) dengan database Supabase; berkas backend dan `SETUP_SUPABASE.sql` dikirim terpisah.

- Isi `js/config.js` → `GAS_URL` dengan URL `/exec` dari Apps Script.
- Baca **PANDUAN-INSTALASI.md** untuk langkah lengkap (database → backend → frontend).
- Struktur: `index.html` (root) · `css/app.css` (Tailwind terkompilasi) · `js/core/*` (api, store, ui, router) · `js/pages/*` (halaman, dimuat malas) · `sw.js` (cache offline) · `img/*`.
- Frontend tidak pernah memegang kunci database; semua akses data lewat Apps Script.
- Lisensi soal bawaan: MIT, © 2026 Roki Fauzi (JalurASN).
