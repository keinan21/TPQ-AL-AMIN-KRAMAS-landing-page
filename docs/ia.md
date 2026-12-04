# Information Architecture — TPQ Al Amin Kramas

Diterapkan dengan skill `information-architecture` (Infrasity Labs). Situs satu halaman, jadi IA-nya bekerja pada **urutan bagian, label, dan jalur antar-blok**, bukan pada hierarki URL.

## 1. Pengguna dan tugas

| Pengguna | Tugas utama | Pintu masuk realistis |
|---|---|---|
| Calon wali santri | "Anak saya bisa daftar? Berapa biayanya? Kapan jadwalnya?" | Instagram bio, share WhatsApp, Google |
| Wali santri aktif | "Jadwal, kegiatan, kabar, dokumentasi" | Instagram, bookmark |
| Warga / donatur | "Di mana, siapa pengelolanya, apa kegiatannya" | Google Maps, Instagram |
| Pengurus | "Ubah teks tanpa menyentuh kode" | Pages CMS |

IA disusun dari tugas ke dalam, bukan dari struktur organisasi ke luar. Karena itu "Yayasan" adalah fakta di dalam Tentang, bukan menu tersendiri.

## 2. Inventaris konten (kondisi sekarang)

| # | Bagian | Anchor | Isi | Status data |
|---|---|---|---|---|
| 1 | Beranda | `#beranda` | Judul, satu kalimat (metode, ujian, lokasi), dua aksi, foto mushaf | siap |
| 2 | Tentang | `#tentang` | Profil singkat, 3 prinsip | siap |
| 3 | Program & Jadwal | `#program` | 5 kartu program (carousel), baris "Menyusul" untuk jadwal, kategori, biaya, syarat | jadwal, kategori, biaya, syarat = Menyusul |
| 4 | Pendaftaran | `#pendaftaran` | 3 langkah, panel formulir + Instagram, 4 FAQ | formulir & langkah lanjutan = Menyusul; 2 jawaban = Menyusul |
| 5 | Kontak & Lokasi | `#kontak` | Alamat + jam layanan, 2 saluran, peta selebar wadah | jam layanan = Menyusul |
| — | Footer | — | Penutup, tautan, kredit foto | siap |

Kedalaman: 2 tingkat (halaman → bagian → blok). Tidak ada konten yatim.

## 3. Model navigasi

- **Global** — header: Tentang · Program & Jadwal · Pendaftaran · Kontak + tombol `Daftar`. Di mobile jadi `<details>` disclosure, bukan drawer.
- **Lokal** — heading per bagian + subjudul blok (prinsip, program, langkah, pertanyaan, alamat, saluran, peta).
- **Utilitas** — skip link, kredit foto di footer.
- **Kontekstual** — Pendaftaran → Kontak ("Lihat alamat"), Program → Pendaftaran, hero → kedua arah.

## 4. Taksonomi dan label

Label diambil dari bahasa wali santri, bukan istilah internal:

| Dipakai | Tidak dipakai | Alasan |
|---|---|---|
| Program & Jadwal | Program | "Program" tidak menjanjikan jadwal; orang tua mencari jadwal |
| Pendaftaran | Pendaftaran Santri Baru (di nav) | Panjang di nav; konteks sudah jelas dari CTA |
| Mengaji / belajar Al-Qur'an | Tilawah, tahsin | Jargon metode |
| LPQ Al Amin | — | Hanya sebagai "nama lain" di Tentang, tidak di nav |

## 5. Temuan (heuristik)

1. **Scent** — label nav "Program" tidak memprediksi jadwal dan biaya. Perlu diganti "Program & Jadwal".
2. **Findability** — empat pertanyaan teratas wali santri (biaya, usia masuk, jadwal, syarat) belum punya tempat menjawab. Tanpa itu, pengunjung menelepon atau menyerah.
3. **Depth** — hero → pendaftaran satu klik. Lulus.
4. **Discoverability** — tautan YouTube hanya di footer; cukup untuk kanal, tanpa pratinjau berisi wajah santri.
5. **Dead end** — Kontak tidak menawarkan langkah berikutnya.
6. **Redundansi** — "Kenali TPQ" di hero mengulang nav Tentang. Disengaja: jalur kedua untuk pembaca yang tidak memakai nav.

## 6. Perubahan yang diterapkan

Diterapkan di commit `0d621d2`.

| Perubahan | Alasan IA |
|---|---|
| Nav "Program" → "Program & Jadwal" | scent |
| Blok ringkas 3 fakta di Beranda (metode, ujian, alamat) | findability tanpa scroll |
| Bagian "Pertanyaan wali santri" (4 tanya, jawaban placeholder jujur) | findability tugas teratas |
| Tautan YouTube pindah ke daftar saluran footer | discoverability tanpa pratinjau berisi wajah |
| Tombol `Daftar` di akhir Kontak | menutup dead end |
| `aria-label` bagian + heading yang konsisten | wayfinding |

## 7. Yang sengaja tidak diubah

- Urutan bagian tetap: Beranda → Tentang → Program → Pendaftaran → Kontak. CTA hero dan nav sudah memberi jalur langsung ke Pendaftaran, jadi memindahkannya ke atas akan memutus alur perkenalan.
- Tidak ada pencarian. Satu halaman, ~400 kata; pencarian akan gagal karena pengunjung tidak tahu istilah yang dipakai.
- Tidak ada halaman terpisah untuk Yayasan, Pengajar, atau Galeri sampai isinya benar-benar ada — halaman kosong lebih buruk daripada bagian yang jujur menyusul.
