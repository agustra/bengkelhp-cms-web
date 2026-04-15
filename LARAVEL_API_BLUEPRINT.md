# Blueprint Laravel API untuk Migrasi Legacy

## Tujuan

Dokumen ini menjadi kontrak awal antara admin Next.js dan backend Laravel API, dengan fokus utama menjaga SEO dari sistem lama.

## Endpoint publik minimum

| Method | Endpoint             | Fungsi                                 |
| ------ | -------------------- | -------------------------------------- |
| GET    | /api/posts           | daftar artikel publik                  |
| GET    | /api/posts/{slug}    | detail artikel berdasarkan slug lama   |
| GET    | /api/categories      | daftar kategori artikel                |
| GET    | /api/tags            | daftar tag                             |
| GET    | /api/services        | daftar layanan                         |
| GET    | /api/services/{slug} | detail layanan                         |
| GET    | /api/settings/public | pengaturan homepage, kontak, testimoni |
| GET    | /api/branches        | data cabang dan peta                   |

## Endpoint admin minimum

| Method | Endpoint                 | Fungsi                |
| ------ | ------------------------ | --------------------- |
| POST   | /api/login               | login admin Laravel   |
| GET    | /api/admin/posts         | list artikel admin    |
| POST   | /api/admin/posts         | tambah artikel        |
| PUT    | /api/admin/posts/{id}    | edit artikel          |
| DELETE | /api/admin/posts/{id}    | hapus artikel         |
| GET    | /api/admin/services      | list layanan          |
| POST   | /api/admin/services      | tambah layanan        |
| PUT    | /api/admin/services/{id} | edit layanan          |
| PUT    | /api/admin/settings      | ubah pengaturan situs |
| PUT    | /api/admin/branches/{id} | ubah data cabang      |

## Proxy auth di Next.js

Frontend admin sekarang melakukan login ke route internal Next.js lalu route tersebut meneruskan permintaan ke Laravel API.

- Next.js route: /api/admin/login
- Target Laravel: /api/login
- Cookie sesi admin: bengkelhp_admin_token

Dengan pola ini, halaman admin dapat diproteksi dari middleware Next.js sambil tetap memakai Laravel sebagai sumber autentikasi.

## Field SEO yang wajib dipertahankan

- slug
- meta_title
- meta_keyword
- meta_description
- og_image
- canonical jika ada
- publish_date
- status

## Contoh response JSON minimum

### GET /api/posts

```json
[
  {
    "id": 12,
    "slug": "ganti-lcd-iphone",
    "title": "Ganti LCD iPhone di Banda Aceh",
    "excerpt": "Solusi layar retak dan touch error.",
    "publish_date": "2024-11-03",
    "meta_description": "Layanan ganti LCD iPhone dengan teknisi berpengalaman.",
    "featured_image": "/storage/posts/lcd-iphone.jpg"
  }
]
```

### GET /api/posts/{slug}

```json
{
  "id": 12,
  "slug": "ganti-lcd-iphone",
  "title": "Ganti LCD iPhone di Banda Aceh",
  "content": "<p>Konten lama dipertahankan...</p>",
  "meta_title": "Ganti LCD iPhone | Bengkel HP",
  "meta_keyword": "ganti lcd iphone, servis iphone banda aceh",
  "meta_description": "Layanan ganti LCD iPhone dengan teknisi berpengalaman.",
  "publish_date": "2024-11-03",
  "featured_image": "/storage/posts/lcd-iphone.jpg",
  "status": "published"
}
```

### GET /api/settings/public

```json
{
  "hero_badge": "Servis smartphone cepat di Banda Aceh",
  "hero_title": "Bengkel HP untuk layar, baterai, charger, dan software.",
  "hero_description": "Konten ini diambil dari sistem lama yang dimigrasikan.",
  "whatsapp_phone": "082260264310",
  "main_address": "Jl. Hasan Saleh, Banda Aceh",
  "opening_hours": "Setiap hari, 09:00 - 24:00",
  "branches": [],
  "testimonials": []
}
```

## Draft struktur controller Laravel

- PostController
  - index()
  - show(string $slug)
- ServiceController
  - index()
  - show(string $slug)
- SettingController
  - public()
  - update(Request $request)
- BranchController
  - index()
  - update(Request $request, int $id)
- AuthController
  - login(Request $request)
  - logout(Request $request)

## Urutan impor yang disarankan

1. posts, categories, tags
2. services
3. settings dan homepage blocks
4. branches atau maps
5. media reference
6. users dan roles

## Catatan utama

Jangan ubah slug lama tanpa alasan yang sangat kuat. Jika ada perubahan URL, siapkan redirect 301 satu per satu.
