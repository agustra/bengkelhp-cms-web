# BENGKEL HP Web

Frontend publik dan admin ringan BENGKEL HP berbasis Next.js App Router. Semua konten publik utama diambil dari Laravel API.

## Arsitektur saat ini

- Next.js menangani halaman publik, metadata, halaman admin, dan proxy auth admin.
- Laravel menjadi sumber data utama untuk layanan, artikel, pengaturan situs, cabang, dan testimoni.
- Konten publik tidak lagi mengandalkan fallback copy bawaan. Label, metadata, hero, CTA, dan navigasi mengikuti payload `content_blocks` dari API.
- Homepage mendukung beberapa variant layout melalui `home_variant` dan `home_variant_content`.

## Halaman publik yang tersedia

- `/`
- `/about`
- `/services`
- `/services/[slug]`
- `/blog`
- `/blog/[slug]`
- `/team`
- `/testimonials`
- `/branches`
- `/contact`
- `/login`

## Endpoint API yang digunakan frontend

- `/api/settings/public`
- `/api/services`
- `/api/services/{slug}`
- `/api/posts`
- `/api/posts/{slug}`
- `/api/branches`
- `/api/login`
- `/api/logout`

## Konfigurasi environment

Buat file `.env.local` lalu isi sesuai environment Anda.

```env
API_ORIGIN=http://127.0.0.1:8000
NEXT_PUBLIC_API_ORIGIN=http://127.0.0.1:8000
SITE_URL=http://localhost:3000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
SITE_SETTINGS_ENDPOINT=/api/settings/public
POSTS_ENDPOINT=/api/posts
SERVICES_ENDPOINT=/api/services
```

Catatan:

- Saat development, frontend akan mencoba fallback origin lokal `http://127.0.0.1:8000` dan `http://localhost:8000` jika origin utama tidak diisi.
- Header dan footer publik sama-sama membaca `content_blocks.header.nav_links` dari API.

## Menjalankan proyek

```bash
npm install
npm run dev
```

## Integrasi konten

- Metadata halaman publik mengikuti `content_blocks.metadata.*`.
- Navigasi publik mengikuti `content_blocks.header.nav_links`.
- Footer mengikuti blok `content_blocks.footer.*`.
- Halaman home, about, team, branches, testimonials, contact, services, dan blog memakai data pengaturan situs dari endpoint publik.

## Validasi yang umum dipakai

```bash
npm run lint
```

Atau lint file tertentu:

```bash
npm run lint -- src/app/ClientHeader.js src/app/ClientFooter.js
```
