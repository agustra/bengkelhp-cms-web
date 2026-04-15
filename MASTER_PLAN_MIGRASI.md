# Master Plan Migrasi Bengkel HP

## Tujuan utama

Migrasi ini tidak boleh mengorbankan kekuatan SEO situs lama yang sudah berhasil masuk halaman satu Google. Karena itu, prioritas utama bukan mengganti teknologi secepat mungkin, tetapi menjaga pola yang sudah menang lalu memodernisasi dengan aman.

## Temuan dari sistem lama

### Frontend lama

- Struktur konten lama sangat kaya dan tidak sekadar halaman statis.
- Homepage dikelola per section: carousel, feature, about, fact, service, team, ask, testimonial.
- Ada halaman post, category, tag, page, dan maps.
- SEO lama memakai meta title, meta keyword, meta description, OG image, sitemap, dan schema markup.

### Admin lama

- Admin Laravel punya modul yang cukup matang:
  - Post
  - Categories
  - Tags
  - Media
  - Home Page settings
  - Maps
  - Settings
  - Users, Roles, Permissions
- Ini berarti kebutuhan bisnis Anda bukan CMS standar yang kaku, tetapi panel yang fleksibel untuk mengatur banyak blok konten.

## Keputusan strategis

### Prinsip utama

1. SEO preservation first
2. URL penting tidak boleh berubah sembarangan
3. Konten yang sudah ranking harus dipetakan dulu sebelum migrasi
4. Admin baru harus meniru kebutuhan bisnis lama, bukan memaksa pola CMS generik
5. Laravel lama dijadikan fondasi API, bukan dibuang

### Keputusan arsitektur yang dipilih

Arsitektur yang paling masuk akal untuk Bengkel HP adalah:

- Next.js untuk website publik modern
- Next.js juga untuk experience frontend/admin yang lebih rapi bila diperlukan
- Laravel dipertahankan sebagai API dan business layer
- SEO structure mengikuti pola situs lama yang sudah terbukti

Dengan model ini, kita mendapatkan:

- fleksibilitas tinggi
- kontrol penuh atas pola admin
- tetap bisa memanfaatkan kekuatan Laravel lama
- frontend modern tanpa terikat CMS yang kaku

## Arsitektur target yang lebih aman

### App layer

- Next.js menjadi layer presentasi utama
- Route publik, page rendering, dan optimasi SEO berada di Next.js
- Bisa dikembangkan sebagai full app experience untuk frontend dan dashboard tertentu

### API layer

- Laravel menjadi API utama
- Laravel menangani:
  - artikel
  - layanan
  - homepage sections
  - cabang dan maps
  - settings situs
  - role dan permission
  - media dan utilitas backend

### Admin layer

Target admin baru minimal harus mencakup:

- pengaturan homepage per section
- manajemen cabang dan peta
- testimoni
- layanan
- artikel dan kategori
- metadata SEO
- media dan gambar sosial
- permission dan role berbasis Laravel

## Peta migrasi data lama ke sistem baru

Prinsip utama untuk fase ini adalah: data lama dipindahkan semaksimal mungkin apa adanya ke struktur baru, bukan ditulis ulang dari nol. Ini yang paling aman untuk menjaga SEO yang sudah kuat.

### Mapping modul lama ke API baru

| Modul lama                | Tujuan di sistem baru               | Endpoint API utama                          | Field yang wajib ikut                                                                   |
| ------------------------- | ----------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------------------- |
| Post                      | Arsip artikel dan halaman blog      | GET /api/posts, GET /api/posts/{slug}       | slug, title, excerpt, content, publish_date, meta_title, meta_keyword, meta_description |
| Categories                | Pengelompokan artikel               | GET /api/categories                         | name, slug, description, SEO pendukung                                                  |
| Tags                      | Internal linking dan struktur topik | GET /api/tags                               | name, slug                                                                              |
| Services                  | Halaman layanan utama               | GET /api/services, GET /api/services/{slug} | slug, title, description, content, icon, featured_image, meta_description               |
| Maps atau Cabang          | Lokasi, WA, trust lokal             | GET /api/branches                           | name, address, phone, map_url, jam buka                                                 |
| Settings                  | Identitas bisnis dan homepage       | GET /api/settings/public, PUT /api/settings | hero, kontak, testimoni, alamat utama, OG image                                         |
| Media                     | Referensi gambar lama               | GET /api/media                              | path, alt, relasi ke konten                                                             |
| Users, Roles, Permissions | Akses admin                         | API admin internal                          | email, role, permission                                                                 |

> Nama tabel final boleh menyesuaikan struktur database lama, tetapi logika resource dan field SEO di atas harus dipertahankan.

### Prioritas sangat tinggi

1. URL halaman yang sudah ranking
2. Meta title dan meta description
3. Konten halaman utama dan layanan inti
4. Struktur internal link
5. Data cabang, peta, dan kontak

### Prioritas tinggi

6. Section homepage lama
7. Artikel pilar yang menghasilkan trafik
8. Testimoni dan trust signals
9. OG image dan branding

### Prioritas menengah

10. Role dan permission admin
11. backup, compress image, dan utilitas tambahan

## Fase kerja yang jelas

### Fase 1 — SEO baseline dan audit penuh

Output fase ini:

- daftar URL penting lama
- daftar keyword utama per halaman
- daftar halaman yang wajib dipertahankan
- daftar metadata yang sudah menang

Checklist:

- inventaris semua route penting dari situs lama
- tandai halaman yang menghasilkan trafik dan ranking
- catat pola heading, CTA, dan schema

### Fase 2 — Parity konten dan struktur

Output fase ini:

- struktur halaman baru mengikuti pola lama
- homepage punya blok yang setara dengan sistem lama
- cabang, maps, dan kontak sudah benar-benar dinamis

Checklist:

- mapping section homepage lama ke proyek baru
- mapping routes lama ke routes baru
- mapping SEO fields ke resource API dan pengaturan situs baru

### Fase 3 — Rebuild admin yang sesuai bisnis

Output fase ini:

- admin baru tidak kaku
- operator bisa mengelola semua area penting tanpa edit kode

Checklist:

- pengaturan homepage
- maps dan cabang
- testimonial
- service content
- SEO settings per content

### Fase 4 — Validasi sebelum go live

Output fase ini:

- siap produksi tanpa risiko besar ke ranking

Checklist:

- redirect mapping 301
- metadata parity
- schema parity
- sitemap baru
- uji kecepatan dan indexing

## Hal yang tidak boleh dilakukan

- jangan ganti semua URL sekaligus
- jangan menulis ulang semua konten utama tanpa alasan SEO yang kuat
- jangan menghapus struktur category/tag/page yang masih berguna
- jangan go live sebelum parity metadata dan redirect selesai

## Next step yang paling benar sekarang

1. Audit detail semua halaman yang sekarang punya potensi SEO kuat
2. Buat peta route lama ke route baru
3. Rebuild homepage dan admin dengan mengikuti struktur lama, bukan pola CMS generik

## Kesimpulan

Arah proyek harus dijaga sebagai migrasi aman berbasis preservasi SEO, bukan sekadar pindah platform.

Jadi tujuan kita sekarang adalah:

- menjaga apa yang sudah menang
- menyalin pola yang efektif dari sistem lama
- memodernisasi tampilan tanpa merusak fondasi SEO
