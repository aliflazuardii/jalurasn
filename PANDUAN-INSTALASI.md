# Panduan Instalasi JalurASN Plus

Aplikasi ini terdiri dari dua bagian yang dipasang terpisah:

| Bagian | Isinya | Dipasang di |
|---|---|---|
| **Backend** | satu berkas `Kode.gs` (server + database di Google Sheets) | Google Apps Script |
| **Frontend** | folder `jalurasn-plus` (tampilan aplikasi) | GitHub Pages |

Anda butuh: akun Google, akun GitHub (gratis), dan program **Git**. Total waktu sekitar 30–45 menit. Kerjakan **berurutan**: A → B → C.

---

## A. Pasang Backend (Google Apps Script)

**A1. Buat proyek.** Buka <https://script.google.com> → **Proyek baru**. Klik nama “Untitled project” di kiri atas, ganti menjadi `JalurASN Plus`.

**A2. Tempel kode.** Di editor, buka berkas `Kode.gs`, hapus seluruh isinya, lalu tempel seluruh isi berkas **`Kode.gs`** yang saya kirim (buka dengan Notepad → Ctrl+A → Ctrl+C).

**A3. Isi email admin.** Di baris ±17 ada:
```js
const ADMIN_EMAIL_AWAL = 'ganti-dengan-email-anda@gmail.com';
```
Ganti dengan **email yang akan Anda pakai mendaftar di aplikasi**. Akun dengan email itu otomatis menjadi Admin. Klik ikon **Simpan** (disket).

**A4. Jalankan setup (sekali saja).** Di bagian atas editor, pilih fungsi **`setupAppEnvironment`** pada kotak pilihan → klik **Jalankan**.
- Google meminta izin → **Tinjau izin** → pilih akun Anda.
- Muncul “Google belum memverifikasi aplikasi ini”: ini normal karena skrip ini milik Anda sendiri. Klik **Lanjutan** → **Buka JalurASN Plus (tidak aman)** → **Izinkan**.
- Tunggu sampai **Log eksekusi** menampilkan `✅ Setup selesai.` Di Google Drive Anda sekarang ada folder **JalurASN Plus** berisi spreadsheet database.

**A5. (Opsional) Aktifkan asisten AI (Gemini).** Gratis untuk pemakaian ringan.
1. Buka <https://aistudio.google.com/apikey> → login akun Google → **Create API key** → salin kunci (diawali `AIza…`).
2. Di Apps Script: ⚙️ **Setelan proyek** (menu kiri) → gulir ke **Properti skrip** → **Tambahkan properti skrip**.
3. *Properti*: `AI_API_KEY` (huruf besar semua, persis) · *Nilai*: tempel kunci → **Simpan properti skrip**.
4. Tidak perlu deploy ulang. Buka aplikasi, tekan **Ctrl+Shift+R**; menu **Tanya AI** muncul di ☰ Menu dan di tile Latihan Cepat.
5. Pengaturan AI di **Panel Admin → Pengaturan**: *Batas tanya AI/hari* (isi 0 untuk mematikan) dan *Model Gemini*. Bila muncul error 404, ganti model (mis. `gemini-2.5-flash`); Admin akan melihat kode galatnya di pesan.
6. Cara memakai: (a) menu **Tanya AI** untuk pertanyaan bebas; (b) di halaman **Hasil & Pembahasan**, buka satu soal → **Tanya AI** — AI otomatis melihat soal, opsi, dan pembahasannya (hanya untuk percobaan yang sudah diserahkan, jadi tidak bisa dipakai menyontek saat ujian).
Kunci **tidak pernah** dikirim ke browser; tersimpan di server Anda. Jangan menempelkannya di `config.js`.

**A6. Terbitkan sebagai Aplikasi Web.** **Deploy** → **Deployment baru** → ikon ⚙️ pilih **Aplikasi web** →
- *Jalankan sebagai*: **Saya**
- *Siapa yang memiliki akses*: **Siapa saja**

Klik **Deploy** → salin **URL aplikasi web** (berakhiran `/exec`). Simpan di Notepad.

**A7. Uji backend.** Tempel URL tadi di browser dan tambahkan `?action=publik` di ujungnya. Harus muncul teks yang diawali `{"success":true,...`. Bila muncul halaman login Google atau error, ulangi A6 dan pastikan akses = **Siapa saja**.

> Kelak, setiap kali Anda mengubah `Kode.gs`: **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy**. URL tidak berubah.

---

## B. Pasang Frontend (GitHub Pages)

**B1. Pasang Git.** Windows: unduh dari <https://git-scm.com/download/win>, pasang dengan pengaturan bawaan. Mac: buka Terminal, ketik `git --version`. Setelah itu sekali saja:
```bash
git config --global user.name "Nama Anda"
git config --global user.email "email-github-anda@gmail.com"
```

**B2. Ekstrak ZIP.** Ekstrak **`jalurasn-plus.zip`**. Hasilnya folder **`jalurasn-plus`**. **Folder inilah** yang nanti di-`git init` (bukan folder di atasnya, bukan folder di dalamnya).

**B3. Isi alamat server.** Buka `jalurasn-plus/js/config.js` dengan Notepad. Tempel URL `/exec` dari A6:
```js
export const GAS_URL = 'https://script.google.com/macros/s/XXXXXXXX/exec';
```
Simpan.

**B4. Buat repository di GitHub.** Masuk ke <https://github.com> → tombol **+** → **New repository** → nama `jalurasn-plus` → pilih **Public** → **jangan** centang README/.gitignore/license → **Create repository**. Biarkan halaman itu terbuka.

**B5. Masuk ke folder yang benar dan periksa.**
- Windows: buka folder `jalurasn-plus` di File Explorer → klik kolom alamat → ketik `powershell` → Enter.
- Mac/Linux: `cd` ke folder tersebut.

Lalu ketik `dir` (Windows) atau `ls` (Mac/Linux). **Wajib terlihat**: `index.html`, folder `css`, folder `js`, folder `img`. Bila yang terlihat justru folder `jalurasn-plus` lagi, Anda satu tingkat terlalu tinggi: `cd jalurasn-plus` dulu.

**B6. Kirim ke GitHub** (satu per satu):
```bash
git init
git add .
git commit -m "Upload pertama"
git branch -M main
git remote add origin https://github.com/USERNAME/jalurasn-plus.git
git push -u origin main
```
Ganti `USERNAME` dengan username GitHub Anda. Saat diminta *Password*, tempel **Personal Access Token** (bukan sandi akun). Layar tampak kosong saat Anda mengetik/menempel — itu normal; tekan Enter.

Membuat token: <https://github.com/settings/tokens> → **Generate new token (classic)** → centang **repo** → **Generate** → salin token (`ghp_…`, hanya tampil sekali).

Berhasil bila muncul `* [new branch] main -> main`.

**B7. Aktifkan Pages.** Di repo GitHub: **Settings → Pages** → *Source*: **Deploy from a branch** → *Branch*: **main** dan **/ (root)** → **Save**. Tunggu 1–2 menit, muncul alamat `https://USERNAME.github.io/jalurasn-plus/`. Buka alamat itu.

---

## C. Pemakaian pertama

1. Di aplikasi, **Daftar** memakai **email admin** dari A3.
2. Buka **Profil → Panel Admin → Impor** → pilih **`soal-awal.json`** → tunggu sampai muncul “Selesai: 1100 ditambah”. (Berkas ini dikirim terpisah; tidak ada di dalam ZIP.)
3. Tab **Ringkas** → pastikan semua paket bertanda ✓ (30 TWK, 35 TIU, 45 TKP).
4. Tab **Pengaturan** → isi **Tanggal SKD** dan **cek ambang batas** (TWK/TIU/TKP) dengan pengumuman resmi BKN/KemenPAN-RB terbaru. Angka bawaan (65/80/166) berasal dari pemberitaan dan **harus Anda verifikasi**.
5. Bagikan alamat aplikasi ke teman Anda. Mereka cukup mendaftar sendiri.

### Memperbarui aplikasi di kemudian hari
Setelah mengubah berkas frontend, dari folder `jalurasn-plus`:
```bash
git add .
git commit -m "Perbarui"
git push
```
Tunggu 1–2 menit lalu tekan **Ctrl+Shift+R**.

---

## Bila ada masalah

| Gejala | Penyebab & solusi |
|---|---|
| Layar “Buka lewat alamat web” / index.html tidak bisa dibuka | Berkas `index.html` **tidak boleh** diklik ganda dari komputer. Buka lewat alamat `https://USERNAME.github.io/jalurasn-plus/` setelah langkah B6–B7. |
| Situs menampilkan **404** | `git init` dijalankan di folder yang salah. Ulangi B5: `index.html` harus tampak di baris `dir`. Perbaikan: masuk ke folder benar → `git init` → `git add .` → `git commit -m "Fix"` → `git branch -M main` → `git remote add origin …` → `git push -u origin main --force`. |
| Tampilan polos tanpa warna | Folder `css/` & `js/` tidak ikut terkirim. Pastikan Anda mengirim lewat terminal, **bukan** “Upload files” di web GitHub. |
| “Server belum disambungkan” | `GAS_URL` di `js/config.js` masih kosong/salah. Isi lalu `git add . / commit / push`. |
| “Jawaban server tidak terbaca” | Akses deployment bukan **Siapa saja**, atau URL bukan yang berakhiran `/exec`. Ulangi A6. |
| “Sheet … tidak ditemukan” | `setupAppEnvironment` belum dijalankan (A4). |
| Setelah mengubah `Kode.gs` tidak ada perubahan | Belum membuat **Versi baru** di Kelola deployment (lihat catatan A7). |
| Permintaan pertama terasa lambat (2–5 dtk) | Normal: Apps Script “bangun dari tidur”. Pemicu pemanasan 5 menit sudah dipasang otomatis oleh setup untuk meminimalkan ini. |
| Menu “Tanya AI” tidak muncul | Properti `AI_API_KEY` belum ada/salah ketik, atau *Batas tanya AI/hari* = 0. Setelah memperbaiki, tekan Ctrl+Shift+R. |
| “Tanya AI” error | Kunci `AI_API_KEY` salah, atau model dihentikan Google → ganti **Model Gemini** di Panel Admin → Pengaturan. |
| Lupa sandi | Admin lain: Panel Admin → Pengguna → pilih pengguna → **Reset kata sandi**. Sarankan menjadikan satu orang tepercaya sebagai Admin kedua. |

## Batasan yang perlu Anda tahu
- Google Sheets/Apps Script cocok untuk kelompok kecil (puluhan pengguna). Sistem ini dirancang untuk sekitar 4–30 pengguna aktif; kuota harian Google berlaku.
- Soal bawaan adalah latihan buatan (open-source JalurASN, lisensi MIT), bukan soal ujian asli.
- Ambang batas, jumlah soal, dan kisi-kisi bisa berubah; verifikasi ke sumber resmi.
