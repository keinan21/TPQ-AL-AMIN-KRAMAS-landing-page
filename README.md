# TPQ / LPQ Al Amin Kramas

Situs satu halaman untuk TPQ Al Amin Kramas, Tembalang, Semarang. Dibangun dengan
Astro (output statis) dan Tailwind CSS 4. Seluruh teks situs berada di
`src/data/site.json` dan dapat disunting lewat Pages CMS.

## Menjalankan

```bash
bun install
bun run dev
```

Buka `http://localhost:4321`.

## Membangun

```bash
bun run build
```

Hasil ada di `dist/`. Pratinjau hasil build dengan `bun run preview`.

## Menyunting teks

Semua kalimat, label, alamat, tautan, dan teks alternatif foto ada di
`src/data/site.json`. Jangan menyalin teks ke dalam template.

### Lewat Google Sheets (tanpa akun GitHub)

> **Sinkronisasi Sheet sedang dimatikan.** `deploy.yml` hanya membangun dari isi
> repositori. Skrip `scripts/sync-content.mjs` dan `content/schema.json` tetap
> disimpan untuk diaktifkan kembali nanti.

Saat sinkronisasi aktif, pengurus dapat mengubah teks dan foto langsung dari
Google Sheet. Website memeriksa Sheet setiap 30 menit lewat
`.github/workflows/deploy.yml`, lalu memperbarui `src/data/site.json` dan
`src/assets/photos/` saat build.

Panduan langkah demi langkah ada di
[`docs/panduan-pengurus.md`](docs/panduan-pengurus.md). Isi awal Sheet diambil
dari `content/seed-teks.csv` dan `content/seed-foto.csv`, sedangkan daftar teks
yang dapat disunting ada di `content/schema.json`. Untuk mencoba secara lokal:

```bash
SHEET_TEKS_CSV=/tmp/teks.csv SHEET_FOTO_CSV=/tmp/foto.csv bun scripts/sync-content.mjs
```

### Lewat Pages CMS

Lewat Pages CMS, isi formulirnya mengikuti `.pages.yml`. Setelah tersambung,
setiap perubahan tersimpan sebagai commit di branch `main` dan memicu deploy.

Bagian yang belum diketahui pengurus tampil sebagai blok "Menyusul" yang jujur.
Cari `TODO` di `src/pages/index.astro` untuk daftar isian yang masih ditunggu.

## Deploy ke GitHub Pages

Workflow `.github/workflows/deploy.yml` berjalan setiap push ke `main`.

1. Buka **Settings → Pages** di repositori GitHub.
2. Pada **Build and deployment → Source**, pilih **GitHub Actions**.
3. Push ke `main`, lalu tunggu workflow selesai.

Alamat situs dihitung otomatis:

- repositori `nama.github.io` → situs di akar `/`
- repositori lain → situs di `/<nama-repositori>/`

Nilai itu masuk ke `BASE_PATH` dan `SITE_URL` saat build. Untuk build lokal
dengan subpath:

```bash
BASE_PATH=/nama-repositori SITE_URL=https://nama.github.io bun run build
```

## Foto

Foto hero disimpan di `src/assets/photos/`, foto kartu program di
`src/assets/program/` (tidak memakai hotlink). Lisensi Unsplash tidak
mewajibkan pencantuman kredit, jadi footer tidak memuat kredit fotografer.
Teks alternatif foto hero diatur di `src/data/site.json` pada bagian `foto`;
gambar kartu program bersifat dekoratif karena judul kartu sudah menyebut
isinya.

## Peta

Peta di bagian Kontak adalah sematan OpenStreetMap tanpa kunci API. Alamat
sematan ada di `src/data/site.json` pada `kontak.peta.embed`, tautan tempatnya
di `kontak.peta.href`.

## Kredit

Ikon antarmuka dari [Phosphor Icons](https://phosphoricons.com) oleh Phosphor
Icons, lisensi MIT.

## Catatan

Situs ini sengaja tidak memuat nomor telepon, WhatsApp, biaya, jumlah santri,
nama pengajar, jadwal, kategori kelas, atau jam layanan sampai pengurus
memberikan datanya. Kekosongan itu ditandai dengan baris "Menyusul" di dalam
tata letak, bukan dengan kalimat penjelasan.

Tautan YouTube hanya ada di daftar saluran pada footer, tanpa gambar pratinjau
dan tanpa pemutar, karena gambar pratinjau menampilkan wajah santri.
