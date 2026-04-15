# Rancangan Migrasi Database Legacy

## Tujuan

Memindahkan isi database lama ke sistem baru berbasis Laravel API tanpa merusak performa SEO yang sudah ada.

## Prinsip wajib

1. Pertahankan slug dan URL lama
2. Pertahankan meta title, meta keyword, meta description, dan OG image
3. Pertahankan publish date jika ada
4. Jangan menulis ulang konten pilar tanpa alasan kuat
5. Redirect 301 hanya dipakai jika URL benar-benar berubah

## Prioritas data yang harus dipindahkan

### 1. Konten inti

- posts
- categories
- tags
- pages statis penting
- services

### 2. Pengaturan bisnis

- settings situs
- home sections
- map atau branch locations
- testimonial
- kontak utama

### 3. Operasional admin

- users
- roles
- permissions
- media references

## Field SEO yang wajib ikut

- slug
- title
- excerpt atau ringkasan
- content
- meta_title
- meta_keyword
- meta_description
- og_image
- canonical jika ada
- publish_date
- status

## Mapping modul lama ke resource baru

| Sumber legacy | Target baru               | Endpoint minimum     | Catatan SEO                                |
| ------------- | ------------------------- | -------------------- | ------------------------------------------ |
| posts         | articles atau posts       | /api/posts           | slug dan metadata wajib identik            |
| categories    | categories                | /api/categories      | kategori lama jangan hilang                |
| tags          | tags                      | /api/tags            | menjaga struktur topik                     |
| services      | services                  | /api/services        | URL layanan lama dipertahankan             |
| settings      | settings public dan admin | /api/settings/public | homepage dan identitas bisnis harus parity |
| maps          | branches                  | /api/branches        | menjaga local SEO dan intent cabang        |
| media         | media library             | /api/media           | jangan putuskan referensi gambar penting   |

## Strategi impor yang disarankan

### Tahap A

- backup database lama
- jadikan data lama sebagai baseline read only
- audit tabel dan relasi yang masih aktif dipakai di frontend lama

### Tahap B

- buat resource API Laravel baru yang kompatibel dengan struktur frontend sekarang
- impor data lama ke tabel target sambil menjaga slug dan metadata
- validasi relasi category, tag, dan media

### Tahap C

- bandingkan hasil halaman baru vs lama
- cek title, description, heading, internal link, schema, dan sitemap
- uji halaman yang sudah ranking sebelum go live

### Tahap D

- buat skrip impor bertahap per modul, mulai dari posts lalu services lalu settings
- jalankan di database staging terlebih dahulu
- lakukan parity review bersama sebelum masuk produksi

## Endpoint target minimal

- GET /api/posts
- GET /api/posts/{slug}
- GET /api/services
- GET /api/services/{slug}
- GET /api/settings/public
- GET /api/branches

## Catatan penting

Migrasi yang aman berarti memindahkan database dan struktur kontennya, bukan sekadar mengambil isi secara manual. Dengan cara ini, peluang gangguan SEO bisa ditekan semaksimal mungkin.
