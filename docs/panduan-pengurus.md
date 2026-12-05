# Panduan Mengubah Isi Website

> **Status: sinkronisasi Sheet dimatikan sementara.** Website sekarang dibangun
> langsung dari isi repositori (`src/data/site.json` untuk teks,
> `src/assets/photos/` untuk foto). Perubahan isi untuk sementara lewat
> pengembang. Bagian di bawah ini tetap disimpan sebagai acuan kalau
> sinkronisasi diaktifkan lagi.

Panduan untuk pengurus TPQ Al Amin Kramas. Tidak perlu akun GitHub, tidak perlu
menginstal apa pun, dan tidak perlu menekan tombol "simpan" di website.

Semua teks dan foto website diatur dari dua Google Sheet. Setelah pengurus
mengubah isi Sheet, website akan ikut berubah dengan sendirinya paling lambat
**30 menit** kemudian.

## Yang perlu dibuka

Ada dua Sheet yang disiapkan oleh pemilik website:

1. **Sheet teks** — berisi semua kalimat di website.
2. **Sheet foto** — berisi tautan foto dari Google Drive.

Minta tautan kedua Sheet itu kepada pemilik website, lalu simpan di browser.

## Mengubah teks

1. Buka **Sheet teks**.
2. Cari baris yang ingin diubah. Kolom **Pertanyaan** menjelaskan teks itu
   muncul di mana, dan kolom **Catatan** memberi petunjuk singkat.
3. Tulis teks baru **hanya di kolom `Isi`**.
4. Tunggu paling lama 30 menit, lalu muat ulang website (tekan `Ctrl` + `R`).

Aturan penting:

- **Kosong berarti tetap.** Kalau kolom `Isi` dikosongkan, website tetap
  memakai teks lama. Untuk menghapus teks, tulis kata pengganti, jangan
  dibiarkan kosong.
- **Jangan mengubah kolom `Kunci`.** Kolom itu penanda bagi website. Kalau
  diubah, teks baru tidak akan terbaca dan teks lama tetap dipakai.
- Kolom `Bagian`, `Pertanyaan`, dan `Catatan` hanya keterangan. Tidak perlu
  diubah.
- Satu baris untuk satu teks. Jangan menambah atau menghapus baris.
- Boleh mengubah beberapa baris sekaligus. Tidak perlu menunggu satu per satu.

## Mengubah foto

1. Unggah foto baru ke Google Drive.
2. Klik kanan foto → **Bagikan** → ubah akses menjadi **Siapa saja yang
   memiliki tautan**.
3. Salin tautan foto.
4. Buka **Sheet foto**, tempel tautan itu di kolom **Tautan Foto** (kolom lama
   bernama "Tautan Drive" tetap terbaca) pada baris
   foto yang ingin diganti (`mushaf`).
5. Tunggu paling lama 30 menit, lalu muat ulang website.

Foto harus berjenis JPG, PNG, atau WebP. Foto yang terlalu besar akan
dikecilkan otomatis. Kalau tautan salah atau foto tidak bisa diunduh, website
tetap memakai foto lama, jadi website tidak akan rusak.

Selain Google Drive, kolom itu juga menerima **tautan gambar langsung**
(misalnya dari Unsplash). Fotonya tetap diunduh dan disimpan di server sendiri,
jadi website tidak menumpang gambar orang lain saat dibuka.

## Kalau ada yang salah

Perbaiki isi Sheet, lalu tunggu 30 menit lagi. Tidak ada tombol batal. Website
selalu memakai isi Sheet terakhir yang berhasil dibaca. Kalau Sheet tidak bisa
dibuka sama sekali, website tetap menampilkan isi terakhir yang sudah tersimpan.

## Untuk pemilik website: menyiapkan sekali saja

Lakukan sekali untuk masing-masing Sheet (teks dan foto):

1. Buka Sheet-nya.
2. Pilih **File → Bagikan → Publikasikan ke web**.
3. Pada bagian tautan, pilih tab yang berisi data, lalu pilih format **CSV**.
4. Klik **Publikasikan**, lalu salin tautan CSV yang muncul.
5. Buka repositori GitHub → **Settings → Secrets and variables → Actions →
   Variables**.
6. Tambahkan satu variabel:
   - nama `SHEET_TEKS_CSV`, isi tautan CSV Sheet teks;
   - nama `SHEET_FOTO_CSV`, isi tautan CSV Sheet foto.
7. Simpan. Mulai saat itu website memeriksa kedua Sheet setiap 30 menit.

Kalau salah satu variabel dikosongkan, bagian itu dilewati dan isi lama tetap
dipakai. Isi awal kedua Sheet bisa diambil dari berkas `content/seed-teks.csv`
dan `content/seed-foto.csv` di repositori.

Untuk menempel isi awal ke Google Sheets tanpa salah kolom, pakai
`content/seed-teks.tsv`: buka berkas itu, salin seluruh isinya, lalu tempel di
sel **A1** pada tab yang sudah dikosongkan. Berkas `.tsv` memisahkan kolom
dengan tab, jadi setiap nilai masuk ke kolomnya sendiri.
