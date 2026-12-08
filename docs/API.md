# Kontrak API — JalurASN Plus (GAS sebagai REST JSON)

**Transport.** `POST {GAS_URL}` dengan header `Content-Type: text/plain;charset=utf-8` (agar tanpa preflight CORS), badan: `{"action":"…","token":"…", …parameter}`. `GET {GAS_URL}?action=ping|publik` untuk aksi publik.
**Jawaban.** `{success:true,data:…,t:<ms server>}` atau `{success:false,code,message}`. Kode: `VALID, AUTH, FORBIDDEN, NOT_FOUND, RATE, LOCKED, EXPIRED, AI_OFF, SERVER`.
**Token.** `payloadB64u.HMAC-SHA256` (14 hari), rahasia di Script Properties `TOKEN_SECRET`.

## Publik
| action | parameter | data |
|---|---|---|
| ping (GET) | – | `{ok:1}` |
| publik (GET) | – | nama, tanggalSKD, ambang, maks, jumlah, durasiMenit, aiAktif, materiMaksMB, versi |
| daftar | nama, email, password | `{token,user}` |
| masuk | email, password | `{token,user}` (kunci 15 mnt setelah 5 gagal) |

## Akun & beranda
| action | parameter | data |
|---|---|---|
| bootstrap | – | `{user,set,paket[],ringkas{streak,hariKeSKD,harian,terakhir},lemah[],sub[]}` — satu panggilan untuk Beranda/Try Out |
| profilSimpan | nama, namaTampilan, targetTWK/TIU/TKP, targetHarian, targetInstansi/Formasi/Provinsi, pendidikan, bio, tampilPeringkat, waktuTambahan | `{user}` |
| gantiSandi | lama, baru | `{}` |
| hapusAkun | sandi | `{}` |

## Ujian & latihan
| action | parameter | data |
|---|---|---|
| paketSoal | paketId, v (versi lokal) | `{ver,soal[]}` atau `{ver,sama:true}` — tanpa kunci/pembahasan |
| mulai | mode=`paket`(paketId) \| `sub`(kat,sub,jumlah) \| `ulang`(jumlah) | `{attempt,lanjut,soal?}` (soal inline untuk mode selain paket) |
| lanjut | attemptId | `{attempt,soal?}` atau `EXPIRED` |
| sinkron | attemptId, jawaban `{soalId:{j:'A'..'E'\|null,r:0\|1}}` | `{tersimpan}` |
| serahkan | attemptId, jawaban, durasiDetik | hasil lengkap (idempoten) |
| hasil / riwayat / soalSalah | attemptId / – / – | hasil+review (kunci & pembahasan) / `{items,tren,lemah}` / `{total,belumKuasai,perSub}` |
| catatanSet / catatanDaftar | soalId,isi,tandai / soalIds[] | – / `{items}` |
| flashcard / flashHafal | kat / id,hafal | `{kartu,hafal}` / `{}` |
| peringkat | paketId? | `{top,saya,n,peta}` (rata Peta Persaingan hanya bila n≥3) |

## Komunitas, materi, AI
`komentarList(soalId)` · `komentarTulis(soalId,isi,parentId?)` · `komentarVote(id)` · `laporkan(jenis=komentar|cerita,targetId,alasan)` · `ceritaList` · `ceritaTulis(judul,isi,tahunUjian?,instansi?,hasilnya?)` · `ceritaHapus(id)` · `mentorList` · `materiList` · `materiUnggah(judul,tipe,base64)` (PDF/JPG/PNG, cek magic bytes) · `materiAmbil(id)` · `materiHapus(id)` · `aiTanya(pertanyaan,riwayat[],soalId?,attemptId?)` → `{jawaban,sisa}`.

## Admin (role=admin)
`adm_ringkas` · `adm_soalList(paketId,kat,status,cari,hal,per)` · `adm_soalSimpan(soal)` · `adm_soalHapus(id)` · `adm_soalImpor(baris[≤200],mode=tambah|ganti)` · `adm_validasi` · `adm_paketList/Simpan` · `adm_flashSimpan/Hapus` · `adm_penggunaList/Ubah` · `adm_resetSandi(id)` · `adm_laporanList/Tutup(id,aksi=sembunyikan|abaikan)` · `adm_pengaturanGet/Simpan(nilai{})`.

## Desain performa
- Satu `bootstrap`; frontend menampilkan cache lokal lebih dulu (stale-while-revalidate).
- Tabel dibaca satu kali per eksekusi, di-cache terkompresi (gzip+base64, dipotong <100 KB) berversi; penulisan menaikkan versi.
- Soal paket di-cache di perangkat berversi (`BANK_VER`); mulai ujian = 1 panggilan.
- Jawaban ditulis ke localStorage setiap ketukan; disinkron tiap 30 dtk, saat halaman disembunyikan, dan saat diserahkan. Timer memakai selisih jam server.
- Pemicu `pemanasan` tiap 5 menit menjaga skrip tetap hangat.
- Kunci jawaban tidak pernah dikirim sebelum percobaan diserahkan.
