# Panduan Instalasi JalurASN Plus (database: Supabase)

Aplikasi ini terdiri dari tiga bagian yang dipasang terpisah:

| Bagian | Isinya | Dipasang di |
|---|---|---|
| **Database** | berkas `SETUP_SUPABASE.sql` (14 tabel, tertutup dari browser) | Supabase (gratis) |
| **Backend** | dua berkas `Kode.gs` + `Supabase.gs` (logika, login, penilaian) | Google Apps Script |
| **Frontend** | folder `jalurasn-plus` (tampilan aplikasi) | GitHub Pages |

Anda butuh: akun Google, akun GitHub (gratis), akun Supabase (gratis), dan program **Git**. Total waktu sekitar 45 menit. Kerjakan **berurutan**: A → B → C → D.

> **Sudah memasang versi lama (database Google Sheets)?** Frontend **tidak perlu dipasang ulang**. Kerjakan A dan B saja (ganti `Kode.gs`, tambah `Supabase.gs`). Bila di versi lama sudah ada pengguna/soal yang ingin dibawa, lihat langkah **B6**. Bila belum ada data penting, lewati B6.

---

## A. Siapkan Database (Supabase)

**A1. Buat akun dan proyek.** Buka <https://supabase.com> → **Start your project** → daftar (boleh dengan GitHub atau Google). Lalu **New project**:
- *Name*: `jalurasn-plus`
- *Database password*: buat sandi kuat dan **simpan di Notepad** (jarang dipakai, tapi jangan sampai hilang)
- *Region*: pilih yang terdekat dengan Indonesia (mis. **Southeast Asia — Singapore**)
- Paket **Free** sudah cukup.

Klik **Create new project**, tunggu 1–2 menit sampai dashboard siap.

**A2. Buat tabel.** Menu kiri **SQL Editor** → **New query** → buka berkas **`SETUP_SUPABASE.sql`** dengan Notepad → Ctrl+A → Ctrl+C → tempel di editor → klik **Run**.
- Bila muncul peringatan “*destructive operation*”, itu karena skrip menghapus aturan akses lama; klik **Run this query**. Skrip ini **tidak menghapus data** dan aman dijalankan berulang.
- Berhasil bila tidak ada pesan merah. Pastikan: menu kiri **Table Editor** → terlihat **14 tabel** (`Pengguna`, `Soal`, `Percobaan`, …), masing-masing berlabel **RLS enabled**.

**A3. Catat dua nilai rahasia.** (Tampilan Supabase kadang berubah; cari kata kuncinya.)
1. **Project URL**: ⚙️ **Project Settings** → **Data API** (atau tombol **Connect** di atas) → salin alamat berbentuk `https://abcdefgh.supabase.co`.
2. **Kunci rahasia**: ⚙️ **Project Settings** → **API Keys**.
   - Bila ada kunci **Secret** (`sb_secret_…`), salin itu (klik ikon mata/Reveal).
   - Atau buka tab **Legacy API Keys** → salin yang bertanda **`service_role`** (diawali `eyJ…`).
   - ⚠️ **Jangan** pakai kunci `anon` / `publishable`. Kunci rahasia ini **hanya** untuk Apps Script (A/B), **jangan** ditaruh di GitHub, `config.js`, atau dikirim ke siapa pun. Simpan di Notepad dulu.

---

## B. Pasang Backend (Google Apps Script)

**B1. Buat proyek.** Buka <https://script.google.com> → **Proyek baru**. Ganti nama “Untitled project” menjadi `JalurASN Plus`.
(Bila Anda sudah punya proyek versi lama, pakai proyek itu: isinya akan diganti, rahasia dan folder Drive lama tetap terpakai.)

**B2. Tempel `Kode.gs`.** Di editor, buka berkas `Kode.gs`, hapus seluruh isinya, lalu tempel seluruh isi berkas **`Kode.gs`** yang saya kirim.

**B3. Tambah berkas `Supabase.gs`.** Di sebelah tulisan “Berkas”, klik **＋** → **Skrip** → beri nama `Supabase` → hapus isi bawaannya → tempel seluruh isi berkas **`Supabase.gs`** yang saya kirim. Klik **Simpan** (ikon disket).

**B4. Isi email admin.** Di `Kode.gs` baris ±20 ada:
```js
const ADMIN_EMAIL_AWAL = 'ganti-dengan-email-anda@gmail.com';
```
Ganti dengan **email yang akan Anda pakai mendaftar di aplikasi**. Akun dengan email itu otomatis menjadi Admin. **Simpan**.

**B5. Isi dua Script Properties.** ⚙️ **Setelan proyek** (menu kiri) → gulir ke **Properti skrip** → **Tambahkan properti skrip**, dua kali:

| Properti (huruf persis) | Nilai |
|---|---|
| `SUPABASE_URL` | Project URL dari A3 |
| `SUPABASE_SERVICE_KEY` | kunci rahasia dari A3 |

**Simpan properti skrip.**

**B6. Cek sambungan lalu setup (sekali saja).**
1. Pada kotak pilihan fungsi di atas editor pilih **`cekKoneksiSupabase`** → **Jalankan**. Google meminta izin → **Tinjau izin** → pilih akun → bila muncul “Google belum memverifikasi aplikasi ini” (normal, skrip milik Anda sendiri): **Lanjutan** → **Buka JalurASN Plus (tidak aman)** → **Izinkan**.
2. Di **Log eksekusi** harus muncul 14 baris `✅ NamaTabel: 0 baris`. Bila ada `❌`, lihat tabel “Bila ada masalah” di bawah.
3. Pilih fungsi **`setupAppEnvironment`** → **Jalankan** → tunggu `✅ Setup selesai.` Ini membuat folder **JalurASN Plus** di Google Drive (untuk materi unggahan), 10 paket try out, dan pengaturan awal.

*(Hanya bila Anda punya data dari versi lama berbasis Sheets)* pilih **`migrasiSheetsKeSupabase`** → **Jalankan**; ulangi sampai log menampilkan `🎉 MIGRASI SELESAI` (bila tertulis `⏸ JALANKAN LAGI`, jalankan lagi). Sheet lama hanya dibaca, tidak diubah, dan sandi pengguna tetap berlaku.

**B7. (Opsional) Aktifkan asisten AI (Gemini).** Gratis untuk pemakaian ringan.
1. Buka <https://aistudio.google.com/apikey> → login akun Google → **Create API key** → salin kunci (diawali `AIza…`).
2. Di Apps Script: ⚙️ **Setelan proyek** → **Properti skrip** → **Tambahkan properti skrip**.
3. *Properti*: `AI_API_KEY` (huruf besar semua, persis) · *Nilai*: tempel kunci → **Simpan properti skrip**.
4. Tidak perlu deploy ulang. Buka aplikasi, tekan **Ctrl+Shift+R**; menu **Tanya AI** muncul di ☰ Menu dan di tile Latihan Cepat.
5. Pengaturan AI di **Panel Admin → Pengaturan**: *Batas tanya AI/hari* (isi 0 untuk mematikan) dan *Model Gemini*. Bila muncul error 404, ganti model (mis. `gemini-2.5-flash`); Admin akan melihat kode galatnya di pesan.
6. Cara memakai: (a) menu **Tanya AI** untuk pertanyaan bebas; (b) di halaman **Hasil & Pembahasan**, buka satu soal → **Tanya AI**: AI otomatis melihat soal, opsi, dan pembahasannya (hanya untuk percobaan yang sudah diserahkan, jadi tidak bisa dipakai menyontek saat ujian).
Kunci **tidak pernah** dikirim ke browser; tersimpan di server Anda. Jangan menempelkannya di `config.js`.

**B8. Terbitkan sebagai Aplikasi Web.** **Deploy** → **Deployment baru** → ikon ⚙️ pilih **Aplikasi web** →
- *Jalankan sebagai*: **Saya**
- *Siapa yang memiliki akses*: **Siapa saja**

Klik **Deploy** → salin **URL aplikasi web** (berakhiran `/exec`). Simpan di Notepad.
(Bila memakai proyek lama: **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy**; URL tidak berubah.)

**B9. Uji backend.** Tempel URL `/exec` di browser dan tambahkan `?action=publik` di ujungnya. Harus muncul teks yang diawali `{"success":true,...`. Bila muncul halaman login Google atau error, ulangi B8 dan pastikan akses = **Siapa saja**.

> Kelak, setiap kali Anda mengubah `Kode.gs` atau `Supabase.gs`: **Deploy → Kelola deployment → ✏️ Edit → Versi: Versi baru → Deploy**. URL tidak berubah.

---

## C. Pasang Frontend (GitHub Pages)

*(Lewati bagian C bila frontend sudah terpasang dan hanya `GAS_URL` yang sama. Bila Anda membuat deployment baru dan URL `/exec` berubah, perbarui `js/config.js` lalu `git add . / commit / push`.)*

**C1. Pasang Git.** Windows: unduh dari <https://git-scm.com/download/win>, pasang dengan pengaturan bawaan. Mac: buka Terminal, ketik `git --version`. Setelah itu sekali saja:
```bash
git config --global user.name "Nama Anda"
git config --global user.email "email-github-anda@gmail.com"
```

**C2. Ekstrak ZIP.** Ekstrak **`jalurasn-plus.zip`**. Hasilnya folder **`jalurasn-plus`**. **Folder inilah** yang nanti di-`git init` (bukan folder di atasnya, bukan folder di dalamnya).

**C3. Isi alamat server.** Buka `jalurasn-plus/js/config.js` dengan Notepad. Tempel URL `/exec` dari B8:
```js
export const GAS_URL = 'https://script.google.com/macros/s/XXXXXXXX/exec';
```
Simpan.

**C4. Buat repository di GitHub.** Masuk ke <https://github.com> → tombol **+** → **New repository** → nama `jalurasn-plus` → pilih **Public** → **jangan** centang README/.gitignore/license → **Create repository**. Biarkan halaman itu terbuka.

**C5. Masuk ke folder yang benar dan periksa.**
- Windows: buka folder `jalurasn-plus` di File Explorer → klik kolom alamat → ketik `powershell` → Enter.
- Mac/Linux: `cd` ke folder tersebut.

Lalu ketik `dir` (Windows) atau `ls` (Mac/Linux). **Wajib terlihat**: `index.html`, folder `css`, folder `js`, folder `img`. Bila yang terlihat justru folder `jalurasn-plus` lagi, Anda satu tingkat terlalu tinggi: `cd jalurasn-plus` dulu.

**C6. Kirim ke GitHub** (satu per satu):
```bash
git init
git add .
git commit -m "Upload pertama"
git branch -M main
git remote add origin https://github.com/USERNAME/jalurasn-plus.git
git push -u origin main
```
Ganti `USERNAME` dengan username GitHub Anda. Saat diminta *Password*, tempel **Personal Access Token** (bukan sandi akun). Layar tampak kosong saat Anda mengetik/menempel; itu normal, tekan Enter.

Membuat token: <https://github.com/settings/tokens> → **Generate new token (classic)** → centang **repo** → **Generate** → salin token (`ghp_…`, hanya tampil sekali).

Berhasil bila muncul `* [new branch] main -> main`.

**C7. Aktifkan Pages.** Di repo GitHub: **Settings → Pages** → *Source*: **Deploy from a branch** → *Branch*: **main** dan **/ (root)** → **Save**. Tunggu 1–2 menit, muncul alamat `https://USERNAME.github.io/jalurasn-plus/`. Buka alamat itu.

---

## D. Pemakaian pertama

1. Di aplikasi, **Daftar** memakai **email admin** dari B4.
2. Buka **Profil → Panel Admin → Impor** → pilih **`soal-awal.json`** → tunggu sampai muncul “Selesai: 1100 ditambah”. (Berkas ini dikirim terpisah; tidak ada di dalam ZIP.)
3. Tab **Ringkas** → pastikan semua paket bertanda ✓ (30 TWK, 35 TIU, 45 TKP).
4. Tab **Pengaturan** → isi **Tanggal SKD** dan **cek ambang batas** (TWK/TIU/TKP) dengan pengumuman resmi BKN/KemenPAN-RB terbaru. Angka bawaan (65/80/166) berasal dari pemberitaan dan **harus Anda verifikasi**.
5. Di **Profil**, baris paling bawah harus menampilkan versi **v2.1.0** (penanda backend Supabase aktif).
6. Bagikan alamat aplikasi ke teman Anda. Mereka cukup mendaftar sendiri.

### Melihat dan mengelola data
Di Supabase: **Table Editor** → pilih tabel (mis. `Pengguna`, `Percobaan`). Anda bebas melihat dan mengekspor (tombol **Export → CSV**). Bila Anda **mengubah data langsung di sana**, jalankan fungsi **`bersihkanCache`** di Apps Script supaya aplikasi memakai data terbaru (cache aplikasi bisa bertahan sampai 6 jam).
Jangan mengubah kolom `hash`/`salt` di tabel `Pengguna` secara manual; untuk lupa sandi pakai Panel Admin → Pengguna → **Reset kata sandi**.

### Memperbarui aplikasi di kemudian hari
- Frontend: setelah mengubah berkas, dari folder `jalurasn-plus`: `git add .` → `git commit -m "Perbarui"` → `git push`. Tunggu 1–2 menit lalu **Ctrl+Shift+R**.
- Backend: tempel `Kode.gs`/`Supabase.gs` baru, lalu **Deploy → Kelola deployment → Edit → Versi baru → Deploy**.
- Bila ada tabel/kolom baru di versi berikutnya, jalankan ulang `SETUP_SUPABASE.sql` (aman, tidak menghapus data).

---

## Bila ada masalah

| Gejala | Penyebab & solusi |
|---|---|
| Layar “Buka lewat alamat web” / index.html tidak bisa dibuka | Berkas `index.html` **tidak boleh** diklik ganda dari komputer. Buka lewat alamat `https://USERNAME.github.io/jalurasn-plus/` setelah langkah C6–C7. |
| Situs menampilkan **404** | `git init` dijalankan di folder yang salah. Ulangi C5: `index.html` harus tampak di baris `dir`. Perbaikan: masuk ke folder benar → `git init` → `git add .` → `git commit -m "Fix"` → `git branch -M main` → `git remote add origin …` → `git push -u origin main --force`. |
| Tampilan polos tanpa warna | Folder `css/` & `js/` tidak ikut terkirim. Pastikan Anda mengirim lewat terminal, **bukan** “Upload files” di web GitHub. |
| “Server belum disambungkan” | `GAS_URL` di `js/config.js` masih kosong/salah. Isi lalu `git add . / commit / push`. |
| “Tidak ada koneksi internet” padahal internet normal | Browser tidak bisa membaca jawaban Apps Script: akses deployment bukan **Siapa saja**, URL bukan yang berakhiran `/exec`, atau belum ada **Versi baru** setelah mengubah kode. Ulangi B8, lalu tes `…/exec?action=publik` (B9). |
| “Jawaban server tidak terbaca” | Sama seperti di atas: ulangi B8 dan pastikan akses = **Siapa saja**. |
| “Supabase belum dikonfigurasi…” | `SUPABASE_URL` atau `SUPABASE_SERVICE_KEY` belum diisi di Properti skrip (B5), atau salah ketik nama propertinya. Setelah memperbaiki, buat **Versi baru** (B8). |
| “Kunci Supabase ditolak…” | Kunci yang ditempel salah: harus kunci **Secret** / **service_role**, bukan `anon`/`publishable`, tanpa spasi atau tanda kutip. |
| “Tabel Supabase belum ada…” | `SETUP_SUPABASE.sql` belum dijalankan (A2), atau dijalankan di proyek Supabase lain. |
| “Database sedang bermasalah” / lambat sekali sesudah lama tidak dipakai | Proyek Supabase paket Free **dijeda** bila 7 hari tanpa aktivitas. Buka dashboard Supabase → **Restore project**. (Pemicu pemanasan 5 menit dari setup ikut menjaga proyek tetap aktif selama Apps Script berjalan.) |
| Setelah mengubah `Kode.gs`/`Supabase.gs` tidak ada perubahan | Belum membuat **Versi baru** di Kelola deployment. |
| Permintaan pertama terasa lambat (2–5 dtk) | Normal: Apps Script “bangun dari tidur”. Pemicu pemanasan 5 menit sudah dipasang otomatis oleh setup untuk meminimalkan ini. |
| Menu “Tanya AI” tidak muncul | Properti `AI_API_KEY` belum ada/salah ketik, atau *Batas tanya AI/hari* = 0. Setelah memperbaiki, tekan Ctrl+Shift+R. |
| “Tanya AI” error | Kunci `AI_API_KEY` salah, atau model dihentikan Google → ganti **Model Gemini** di Panel Admin → Pengaturan. |
| Lupa sandi | Admin lain: Panel Admin → Pengguna → pilih pengguna → **Reset kata sandi**. Sarankan menjadikan satu orang tepercaya sebagai Admin kedua. |

## Keamanan singkat
- Semua tabel Supabase memakai **Row Level Security tanpa aturan akses untuk publik**: browser tidak bisa membaca atau menulis tabel apa pun secara langsung. Hanya Apps Script (dengan kunci rahasia Anda) yang mengakses data, dan Apps Script itulah yang memeriksa login, peran, dan kunci jawaban.
- Bila kunci rahasia pernah bocor (tertempel di tempat umum): Supabase → **API Keys** → buat/rotasi kunci baru, perbarui `SUPABASE_SERVICE_KEY`, lalu **Versi baru**.

## Batasan yang perlu Anda tahu
- Sistem ini dirancang untuk sekitar 4–30 pengguna aktif; kuota harian Apps Script berlaku. Setiap aksi pengguna melewati Apps Script, jadi kecepatan tetap dipengaruhi Apps Script (bukan hanya Supabase).
- Paket Supabase Free sepengetahuan saya tidak menyediakan cadangan otomatis: ekspor tabel penting (Table Editor → Export) secara berkala.
- Soal bawaan adalah latihan buatan (open-source JalurASN, lisensi MIT), bukan soal ujian asli.
- Ambang batas, jumlah soal, dan kisi-kisi bisa berubah; verifikasi ke sumber resmi.
