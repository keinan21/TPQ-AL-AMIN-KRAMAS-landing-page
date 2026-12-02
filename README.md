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

Empat foto Unsplash disimpan di `src/assets/photos/` (tidak memakai hotlink).
Kredit fotografer tercantum di footer. Nama berkas dan teks alternatifnya diatur
di `src/data/site.json` pada bagian `foto`.

## Catatan

Situs ini sengaja tidak memuat nomor telepon, WhatsApp, biaya, jumlah santri,
nama pengajar, jadwal, atau kategori kelas sampai pengurus memberikan datanya.
