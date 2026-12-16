# PRD Backend CMS Savana

**Status:** Draft berdasarkan implementasi yang ada  
**Tanggal:** 10 Desember 2026  
**Produk:** Website dan CMS Savana Spa & Salon  
**Cakupan:** Backend Savana dan integrasinya dengan Center CMS

## 1. Tujuan

Backend CMS Savana menyediakan data untuk website dan memungkinkan admin mengelola konten tanpa mengubah kode. Data yang dikelola mencakup halaman website, layanan dan harga, promosi, artikel, media, navigasi, informasi bisnis, dan SEO.

Backend juga mendukung dashboard CMS serta integrasi data pengunjung dari Google Analytics dan Google Search Console.

## 2. Pengguna

| Pengguna | Kebutuhan |
|---|---|
| Pengunjung website | Melihat informasi Savana, layanan, harga, promosi, dan artikel |
| Admin Savana | Memperbarui konten website melalui CMS |
| Pengelola sistem | Menjalankan, memantau, mencadangkan, dan memulihkan aplikasi |

Akses admin menggunakan akun yang dikelola oleh **Center CMS**. Hak akses brand Savana diperiksa sebelum admin membuka CMS.

## 3. Arsitektur produk

```mermaid
flowchart LR
    V[Pengunjung] --> W[Website Savana]
    A[Admin] --> C[Center CMS]
    C --> P[Panel CMS Savana]
    W --> API[Backend Savana<br/>NestJS]
    P --> API
    API --> DB[(MySQL<br/>savana_cms)]
    API --> F[Media dan pengaturan privat]
    API --> G[Google Analytics dan Search Console]
```

- **Website dan panel CMS** berada di aplikasi frontend Savana. Panel menggunakan jalur `/cms`.
- **Backend Savana** menyediakan API berbasis NestJS.
- **Center CMS** menangani login dan menerbitkan token akses untuk brand Savana.
- **MySQL** menyimpan data konten. Prisma digunakan untuk mengakses database dan menjalankan migrasi.
- **Media upload** disimpan sebagai file, sedangkan informasi medianya disimpan di database.

## 4. Kebutuhan fungsional

### 4.1 Login dan akses

| ID | Kebutuhan | Kriteria penerimaan |
|---|---|---|
| AUTH-01 | Admin masuk melalui Center CMS | Akun yang valid dan memiliki akses Savana dapat membuka panel Savana |
| AUTH-02 | Backend memverifikasi token Savana | Request ke endpoint admin tanpa token valid ditolak |
| AUTH-03 | Akses berdasarkan brand | Token harus sesuai dengan brand Savana |
| AUTH-04 | Informasi pengguna | Backend dapat mengambil informasi pengguna melalui integrasi Center CMS |
| AUTH-05 | Pengelolaan nama pengguna | Admin yang berwenang dapat memperbarui nama pengguna melalui endpoint yang terhubung ke Center CMS |

Endpoint utama yang tersedia meliputi `POST /auth/login`, `GET /auth/me`, dan endpoint pengguna di bawah `/admin/users`.

### 4.2 Konten halaman Home

Admin dapat mengelola konten halaman Home, termasuk:

- Hero, gambar latar, judul, deskripsi, dan tombol.
- Bagian layanan dan kebutuhan pelanggan.
- Promosi, teks marquee, dan call to action.
- Galeri gambar.
- Urutan dan status aktif konten yang mendukung pengaturan tersebut.

**Kriteria penerimaan:** perubahan yang berhasil disimpan tersedia melalui API publik dan dapat ditampilkan oleh website setelah cache frontend diperbarui.

### 4.3 Layanan dan harga

Admin dapat mengelola kategori layanan, layanan, detail treatment, durasi, harga, dan urutannya.

**Kriteria penerimaan:**

1. Admin dapat menambah, mengubah, dan menghapus treatment beserta variasi harganya.
2. Data layanan dapat ditampilkan pada halaman Salon, Spa, dan Family & Kids sesuai kategori.
3. Treatment dan variasi harga yang dihapus mengikuti aturan relasi database yang berlaku.

### 4.4 Promosi

Admin dapat mengelola konten promosi, gambar, teks, tombol, serta statusnya.

**Kriteria penerimaan:** promosi yang tersedia untuk publik dapat diambil oleh website melalui API.

### 4.5 Halaman About

Admin dapat mengelola konten About, termasuk hero, rating, filosofi, highlight, tim, tempat, galeri, dan gambar strip.

**Kriteria penerimaan:** perubahan data About tersedia melalui endpoint publik yang digunakan frontend.

### 4.6 Blog

Admin dapat mengelola hero blog, bagian artikel, dan artikel beserta informasi seperti judul, slug, isi, gambar, dan metadata yang tersedia dalam model.

**Kriteria penerimaan:** website dapat mengambil data halaman blog dan artikel berdasarkan slug. Perilaku publikasi mengikuti status dan tanggal yang tersedia pada artikel.

### 4.7 Media

Admin dapat mengunggah dan mengelola media untuk dipakai pada konten website.

**Aturan yang tercantum dalam implementasi:**

- Format yang diterima adalah JPG/JPEG, PNG, WebP, GIF, SVG, dan PDF.
- Ukuran maksimal **5 MB per file**.
- Backend memeriksa isi file terhadap jenisnya.
- File disimpan dengan nama acak dan tersedia melalui `/storage/`.
- Metadata dapat memuat alt text, tag, dan status tampil di galeri.

**Kriteria penerimaan:** upload tanpa autentikasi ditolak, file yang valid tersimpan, dan file yang tidak sesuai aturan ditolak.

### 4.8 Informasi website dan SEO

Admin dapat mengelola:

- Alamat, jam operasional, dan gambar peta.
- Navbar, item navigasi, tombol, dan tautan media sosial.
- Metadata SEO berdasarkan halaman.
- Visibilitas section yang didukung oleh CMS.

**Kriteria penerimaan:** perubahan yang disimpan dapat diambil melalui API publik yang sesuai.

### 4.9 Dashboard dan traffic

Backend menyediakan data dashboard serta integrasi Google Analytics 4 dan Google Search Console.

**Kriteria penerimaan:**

- Endpoint dashboard admin memerlukan autentikasi.
- Admin dapat menyimpan dan menghapus pengaturan integrasi traffic.
- Jika salah satu layanan Google gagal, CMS dapat menampilkan informasi kesalahan dari sumber tersebut.
- Kredensial service account disimpan di lokasi privat yang terpisah dari folder upload publik.

Integrasi Google pernah diuji sampai respons dari Google, tetapi akses ke properti Savana belum berhasil karena service account belum memiliki izin yang diperlukan.

## 5. API utama

Berikut adalah kelompok endpoint utama yang terlihat dalam implementasi. Daftar lengkap resource dan field tetap mengacu pada controller dan DTO di repositori.

| Fungsi | Contoh endpoint |
|---|---|
| Status backend | `GET /health` |
| Autentikasi | `POST /auth/login`, `GET /auth/me` |
| Data Home | `GET /home` |
| Data About | `GET /about` |
| Data Blog | `GET /blog` |
| Halaman layanan | `GET /salon/pages`, `GET /salon/pages/:slug` |
| Navigasi | `GET /navigation` |
| SEO | `GET /seo/:pageKey` |
| Dashboard | `GET /admin/dashboard`, `GET /admin/export` |
| Upload media | `POST /admin/media-assets/upload` |
| Traffic | `GET /admin/traffic`, `POST /admin/traffic/settings`, `DELETE /admin/traffic/settings` |
| Pengelolaan konten | Endpoint di bawah `/admin/`, sesuai resource masing-masing |

Sebagian besar resource konten menyediakan operasi baca, tambah, ubah, dan hapus melalui controller masing-masing. Field dan aturan validasi harus mengikuti DTO terkait.

## 6. Kebutuhan nonfungsional

### Keamanan

- Endpoint admin memerlukan autentikasi dan otorisasi yang sesuai.
- Kredensial database dan kunci penandatanganan disimpan di environment, bukan di kode frontend.
- Validasi request menolak field yang tidak dikenal.
- MySQL tidak dipublikasikan langsung ke internet dalam konfigurasi Docker saat ini.
- File upload dan pengaturan privat disimpan di lokasi yang berbeda.

### Operasional

- Aplikasi dapat dijalankan melalui Docker Compose.
- Backend menjalankan migrasi Prisma ketika container dimulai.
- Endpoint health digunakan untuk memeriksa kesiapan backend.
- Database dan file yang dibutuhkan aplikasi harus dicadangkan dan diuji pemulihannya.

### Performa dan ketersediaan

- Website menggunakan cache untuk sebagian data CMS, sehingga perubahan konten dapat membutuhkan waktu sebelum terlihat.
- Integrasi Google memakai cache sementara.
- Target uptime, waktu respons, dan batas waktu perubahan konten **belum ditetapkan**.

## 7. Data utama

Kelompok data yang ada dalam schema Prisma mencakup:

| Kelompok | Data |
|---|---|
| Media dan identitas situs | Media asset, tombol, social link, informasi Savana, navbar, navigasi |
| Home | Hero, layanan, promosi, CTA, galeri |
| Layanan | Kebutuhan pelanggan, kategori, layanan, detail treatment, variasi harga |
| About | Hero, rating, filosofi, highlight, tim, tempat, galeri, strip gambar |
| Blog | Hero, bagian artikel, artikel |
| Sistem konten | SEO dan visibilitas section |

Relasi, nama kolom, dan aturan penghapusan secara rinci mengikuti [schema Prisma](prisma/schema.prisma).

## 8. Kriteria penerimaan keseluruhan

Backend dapat dianggap siap digunakan ketika:

1. Pengunjung dapat mengambil data halaman dan konten yang dipublikasikan.
2. Admin Savana dapat login melalui Center CMS dan mengelola konten sesuai aksesnya.
3. Request admin tanpa token valid ditolak.
4. Perubahan konten, media, layanan, dan harga tersimpan dan tampil di website setelah cache diperbarui.
5. Database dan file media berhasil dipulihkan dalam uji restore.
6. Website, API, dan CMS tetap berjalan setelah restart container.
7. Integrasi Google menampilkan data ketika service account memiliki izin yang benar.
8. Versi database dan metode autentikasinya telah diuji bersama kedua aplikasi.

## 9. Hal yang perlu diputuskan atau diverifikasi

- **MySQL produksi.** Stack saat ini menggunakan MySQL 8.0. Uji restore ke MySQL 8.4 berhasil, tetapi Center CMS gagal melakukan autentikasi. Kompatibilitas perlu diperbaiki dan diuji sebelum upgrade.
- **Hak akses pengguna.** Keputusan yang tercatat sebelumnya adalah super admin saja. Kebutuhan role tambahan perlu dikonfirmasi sebelum dimasukkan ke scope.
- **Backup lengkap.** Backup otomatis yang ada mencakup database. Backup media upload, pengaturan privat, dan salinan environment di luar VPS masih memerlukan prosedur operasional.
- **Target layanan.** Uptime, waktu respons API, dan waktu maksimal perubahan konten terlihat belum memiliki angka yang disepakati.
- **Integrasi Google.** Uji end-to-end masih memerlukan izin service account pada properti GA4 dan Search Console Savana.
- **Konten awal.** Seed memuat sebagian data contoh, termasuk harga placeholder. Data perlu diperiksa sebelum dipakai untuk website publik.

PRD ini disusun dari struktur backend dan dokumentasi proyek yang tersedia. Dokumen Notion asli belum dibandingkan secara langsung, sehingga detail yang berbeda perlu direkonsiliasi sebelum PRD dijadikan acuan final.
