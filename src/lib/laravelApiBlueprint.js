export const legacyApiMappings = [
  {
    legacy: "Posts",
    target: "Artikel & blog",
    endpoint: "/api/posts",
    preserve: "slug, publish_date, meta title, meta description",
  },
  {
    legacy: "Categories & Tags",
    target: "Taksonomi konten",
    endpoint: "/api/categories dan /api/tags",
    preserve: "slug kategori, hubungan ke artikel",
  },
  {
    legacy: "Services",
    target: "Layanan publik",
    endpoint: "/api/services",
    preserve: "slug layanan, description, konten inti",
  },
  {
    legacy: "Maps / Cabang",
    target: "Cabang, peta, dan local SEO",
    endpoint: "/api/branches",
    preserve: "alamat, WA, map_url",
  },
  {
    legacy: "Settings",
    target: "Homepage & identitas bisnis",
    endpoint: "/api/settings/public",
    preserve: "hero, varian homepage, kontak, testimonial, OG image",
  },
];

export const laravelEndpointContracts = [
  {
    method: "GET",
    path: "/api/posts",
    purpose: "Daftar artikel publik",
    fields: [
      "id",
      "slug",
      "title",
      "excerpt",
      "publish_date",
      "meta_description",
      "featured_image",
    ],
  },
  {
    method: "GET",
    path: "/api/posts/{slug}",
    purpose: "Detail artikel berdasarkan slug lama",
    fields: [
      "id",
      "slug",
      "title",
      "content",
      "meta_title",
      "meta_keyword",
      "meta_description",
      "publish_date",
      "featured_image",
      "status",
    ],
  },
  {
    method: "GET",
    path: "/api/services",
    purpose: "Daftar layanan publik",
    fields: [
      "id",
      "slug",
      "title",
      "description",
      "icon",
      "featured_image",
      "meta_description",
    ],
  },
  {
    method: "GET",
    path: "/api/services/{slug}",
    purpose: "Detail layanan",
    fields: [
      "id",
      "slug",
      "title",
      "description",
      "content",
      "icon",
      "featured_image",
      "meta_description",
    ],
  },
  {
    method: "GET",
    path: "/api/settings/public",
    purpose: "Homepage, kontak, hero, testimoni, cabang",
    fields: [
      "home_variant",
      "home_variant_content",
      "hero_badge",
      "hero_title",
      "hero_description",
      "whatsapp_phone",
      "main_address",
      "opening_hours",
      "branches",
      "testimonials",
    ],
  },
  {
    method: "GET",
    path: "/api/branches",
    purpose: "Daftar cabang, peta, dan kebutuhan local SEO",
    fields: ["name", "address", "phone", "map_url", "opening_hours"],
  },
  {
    method: "POST",
    path: "/api/login",
    purpose: "Autentikasi admin Next.js ke Laravel",
    fields: ["email", "password", "token", "user", "role"],
  },
];

export const migrationPhases = [
  "Backup database lama lalu jadikan read only baseline.",
  "Bangun endpoint publik dan admin di Laravel sesuai kontrak.",
  "Impor posts, lalu services, lalu settings dan branches.",
  "Bandingkan halaman baru vs lama untuk parity SEO.",
  "Aktifkan produksi setelah redirect, sitemap, dan metadata lolos review.",
];

export const laravelControllerBlueprint = [
  {
    name: "PostController",
    methods: ["index()", "show(string $slug)"],
  },
  {
    name: "ServiceController",
    methods: ["index()", "show(string $slug)"],
  },
  {
    name: "SettingController",
    methods: ["public()", "update(Request $request)"],
  },
  {
    name: "BranchController",
    methods: ["index()", "update(Request $request, int $id)"],
  },
  {
    name: "AuthController",
    methods: ["login(Request $request)", "logout(Request $request)"],
  },
];

export const exampleApiPayloads = {
  posts: {
    id: 12,
    slug: "ganti-lcd-iphone",
    title: "Ganti LCD iPhone di Banda Aceh",
    excerpt: "Solusi layar retak dan touch error.",
    publish_date: "2024-11-03",
    meta_description: "Layanan ganti LCD iPhone dengan teknisi berpengalaman.",
    featured_image: "/storage/posts/lcd-iphone.jpg",
  },
  settings: {
    home_variant: "home-1",
    home_variant_content: {
      "home-1": {
        hero_badge: "Servis smartphone cepat di Banda Aceh",
        hero_title: "Bengkel HP untuk layar, baterai, charger, dan software.",
        hero_description:
          "Konten ini diambil dari sistem lama yang dimigrasikan.",
      },
    },
    hero_badge: "Servis smartphone cepat di Banda Aceh",
    hero_title: "Bengkel HP untuk layar, baterai, charger, dan software.",
    hero_description: "Konten ini diambil dari sistem lama yang dimigrasikan.",
    whatsapp_phone: "082260264310",
    main_address: "Jl. Hasan Saleh, Banda Aceh",
    opening_hours: "Setiap hari, 09:00 - 24:00",
    branches: [],
    testimonials: [],
  },
};
