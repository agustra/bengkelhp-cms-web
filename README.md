# BENGKEL HP Web

Frontend publik BENGKEL HP dengan arsitektur Next.js untuk tampilan dan Laravel sebagai API plus business layer.

## Arsitektur

- Next.js menangani website publik dan experience aplikasi
- Laravel diarahkan sebagai sumber data utama untuk layanan, artikel, pengaturan situs, dan kebutuhan bisnis
- Frontend memiliki fallback data bawaan agar tetap aman saat API belum aktif penuh

## Konfigurasi environment

Buat file env lokal dan isi nilai berikut sesuai backend Anda:

API_ORIGIN=http://bengkelhp-api.test
NEXT_PUBLIC_API_ORIGIN=http://bengkelhp-api.test
ADMIN_PANEL_URL=http://localhost:3000/admin
NEXT_PUBLIC_ADMIN_LOGIN_ENDPOINT=/api/login
SITE_SETTINGS_ENDPOINT=/api/settings/public
POSTS_ENDPOINT=/api/posts
SERVICES_ENDPOINT=/api/services

## Menjalankan proyek

1. Install dependensi:
   npm install
2. Isi file env lokal sesuai URL backend Laravel
3. Jalankan server lokal:
   npm run dev

## Catatan integrasi

- Frontend akan mencoba mengambil data dari endpoint API yang dikonfigurasi
- Jika endpoint belum tersedia, homepage, layanan, blog, dan kontak tetap tampil memakai fallback konten internal
- Rewrites untuk jalur API dan storage sudah disiapkan di konfigurasi Next.js

## Status migrasi

- Integrasi CMS sebelumnya telah dibersihkan dari frontend ini
- Arah proyek kini fokus pada Next.js plus Laravel API/admin
- Strategi yang dipilih sekarang adalah memindahkan isi database lama ke sistem baru agar slug, metadata, dan struktur SEO tetap aman
- Langkah berikutnya adalah menyambungkan endpoint Laravel final sesuai struktur data bisnis lama
