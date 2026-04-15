const DEFAULT_API_ORIGIN = (
  process.env.API_ORIGIN ||
  process.env.NEXT_PUBLIC_API_ORIGIN ||
  ""
).replace(/\/$/, "");

const DEFAULT_SITE_URL = (
  process.env.SITE_URL ||
  process.env.NEXT_PUBLIC_SITE_URL ||
  "http://localhost:3000"
).replace(/\/$/, "");

const DEFAULT_SITE_SETTINGS = {
  hero_badge: "Servis smartphone cepat di Banda Aceh",
  hero_title: "Bengkel HP untuk masalah layar, baterai, charger, dan software.",
  hero_description:
    "Didukung sistem internal yang fleksibel agar informasi layanan, kontak, dan lokasi selalu mudah diperbarui.",
  whatsapp_phone: "082260264310",
  contact_email: "",
  main_address: "Jl. Hasan Saleh, Neusu Aceh, Banda Aceh",
  opening_hours: "Setiap hari, 09:00 - 24:00",
  reasons: [
    "Konsultasi kerusakan sebelum datang",
    "Tanya estimasi penanganan awal",
    "Cari cabang Bengkel HP terdekat",
    "Konfirmasi jam operasional",
  ],
  branches: [
    {
      name: "Neusu Aceh",
      address: "Jl. Hasan Saleh, Di samping Tiang Lampu Merah, Baiturrahman",
      phone: "082260264310",
      maps: "https://maps.app.goo.gl/QsGqgTJ4UuGcJmxV8",
    },
    {
      name: "Lampaseh Kota",
      address: "Jl. Rama Setia, Lampaseh Kota, Kuta Raja",
      phone: "082226994432",
      maps: "https://maps.app.goo.gl/KXbDt3Hwu1Qub55NA",
    },
    {
      name: "Lam Bheu",
      address: "Jl. Mata Ie Ketapang Dua Nomor 72, Darul Imarah",
      phone: "082350228829",
      maps: "https://www.google.com/maps/search/?api=1&query=Jl.+Mata+Ie+Ketapang+Dua+Darul+Imarah",
    },
  ],
  testimonials: [
    {
      name: "Rahmat",
      text: "LCD iPhone saya sempat blank total. Setelah dicek di Bengkel HP, penjelasannya jelas dan pengerjaannya rapi.",
    },
    {
      name: "Nanda",
      text: "Saya suka karena bisa konsultasi dulu via WhatsApp, jadi lebih yakin sebelum datang ke cabang.",
    },
    {
      name: "Fauzan",
      text: "Masalah charger yang sempat putus-putus akhirnya normal lagi. Pelayanannya cepat dan ramah.",
    },
  ],
};

const FALLBACK_SERVICES = [
  {
    id: 1,
    slug: "ganti-lcd",
    title: "Ganti LCD",
    description:
      "Penanganan layar retak, blank, bergaris, atau touch error dengan pengecekan awal yang jelas.",
    meta_description:
      "Layanan ganti LCD smartphone di Bengkel HP Banda Aceh dengan teknisi berpengalaman.",
    icon: "📱",
    content:
      "<p>Kami menangani masalah layar retak, blank, ghost touch, dan tampilan bergaris dengan proses pemeriksaan awal agar tindakan yang dipilih benar-benar sesuai kondisi perangkat.</p><p>Teknisi akan menjelaskan opsi sparepart, estimasi pengerjaan, dan tips perawatan setelah penggantian LCD selesai.</p>",
    featured_image: "",
  },
  {
    id: 2,
    slug: "ganti-baterai",
    title: "Ganti Baterai",
    description:
      "Untuk baterai boros, kembung, cepat panas, atau ponsel tiba-tiba mati sendiri.",
    meta_description:
      "Servis ganti baterai HP untuk masalah boros dan drop mendadak di Bengkel HP.",
    icon: "🔋",
    content:
      "<p>Jika baterai cepat habis, ponsel panas berlebihan, atau persen naik turun tidak normal, kami siap membantu dengan pengecekan kelistrikan dan kesehatan baterai.</p><p>Penggantian dilakukan dengan proses yang rapi agar perangkat tetap aman dan nyaman digunakan kembali.</p>",
    featured_image: "",
  },
  {
    id: 3,
    slug: "perbaikan-charger",
    title: "Perbaikan Charger",
    description:
      "Mengatasi port longgar, pengisian putus-nyambung, atau tidak mengisi sama sekali.",
    meta_description:
      "Perbaikan port charger dan masalah pengisian daya smartphone di Banda Aceh.",
    icon: "🔌",
    content:
      "<p>Masalah pengisian daya sering berasal dari port charger, kabel fleksibel, atau komponen pendukung lain. Kami cek sumber masalahnya terlebih dahulu sebelum tindakan dilakukan.</p><p>Tujuannya agar perbaikan lebih tepat, hemat, dan tidak menimbulkan gangguan baru.</p>",
    featured_image: "",
  },
  {
    id: 4,
    slug: "servis-software",
    title: "Servis Software",
    description:
      "Mengatasi bootloop, lupa sandi, aplikasi crash, atau sistem yang terasa berat.",
    meta_description:
      "Layanan perbaikan software dan sistem smartphone di Bengkel HP.",
    icon: "💾",
    content:
      "<p>Kami menangani berbagai kendala software seperti bootloop, sistem error, lupa pola, dan performa yang menurun.</p><p>Pengerjaan dilakukan dengan prioritas keamanan data dan penjelasan langkah yang mudah dipahami pelanggan.</p>",
    featured_image: "",
  },
  {
    id: 5,
    slug: "perbaikan-kamera-audio",
    title: "Perbaikan Kamera & Audio",
    description:
      "Solusi untuk kamera blur, speaker pecah, mic lemah, atau suara hilang.",
    meta_description:
      "Servis kamera, speaker, dan mikrofon smartphone dengan proses diagnosis yang jelas.",
    icon: "🎤",
    content:
      "<p>Gangguan pada kamera dan audio bisa muncul dari modul, konektor, atau jalur tertentu. Teknisi kami akan membantu mengecek penyebabnya secara bertahap.</p><p>Setelah itu kami informasikan opsi penanganan yang paling relevan untuk perangkat Anda.</p>",
    featured_image: "",
  },
  {
    id: 6,
    slug: "cek-konsultasi-awal",
    title: "Cek & Konsultasi Awal",
    description:
      "Belum tahu sumber kerusakan? Datang atau chat lebih dulu untuk pemeriksaan awal.",
    meta_description:
      "Konsultasi awal kerusakan HP dan pemeriksaan gejala di Bengkel HP.",
    icon: "🩺",
    content:
      "<p>Tidak semua masalah harus langsung diganti komponennya. Karena itu kami menyediakan pengecekan awal untuk membantu pelanggan memahami gejala dan kemungkinan tindakan.</p><p>Ini memudahkan Anda mengambil keputusan dengan lebih tenang dan terarah.</p>",
    featured_image: "",
  },
];

const FALLBACK_POSTS = [
  {
    id: 1,
    slug: "tanda-lcd-harus-diganti",
    title: "Tanda LCD HP Mulai Bermasalah dan Perlu Dicek",
    excerpt:
      "Kenali gejala layar bergaris, blank, atau touch error sebelum kerusakan makin parah.",
    meta_description:
      "Panduan mengenali tanda LCD HP mulai rusak dan kapan sebaiknya segera diperiksa.",
    publish_date: "2026-01-10",
    featured_image: "",
    content:
      "<p>Layar yang mulai bergaris, sentuhan tidak responsif, atau muncul bayangan biasanya menjadi tanda ada masalah pada LCD atau jalur tampilannya.</p><p>Jika dibiarkan terlalu lama, kerusakan dapat melebar dan membuat penggunaan ponsel semakin tidak nyaman. Pemeriksaan awal akan membantu menentukan apakah cukup diperbaiki atau memang perlu penggantian komponen.</p>",
  },
  {
    id: 2,
    slug: "baterai-boros-penyebab",
    title: "Kenapa Baterai HP Cepat Habis Meski Baru Dicas?",
    excerpt:
      "Masalah baterai tidak selalu berasal dari sel baterai, bisa juga dari aplikasi dan sistem.",
    meta_description:
      "Penyebab umum baterai HP cepat habis dan kapan waktunya perlu servis.",
    publish_date: "2026-01-08",
    featured_image: "",
    content:
      "<p>Baterai boros bisa dipicu oleh kesehatan baterai yang menurun, aplikasi berjalan berlebihan, atau gangguan pada sistem pengisian daya.</p><p>Pengecekan yang tepat akan membantu membedakan mana masalah software dan mana yang memang membutuhkan penggantian baterai.</p>",
  },
  {
    id: 3,
    slug: "charger-putus-nyambung",
    title: "Charger Putus Nyambung? Ini Beberapa Penyebab Umumnya",
    excerpt:
      "Port charger, kabel, adaptor, atau komponen pendukung lain bisa menjadi sumber kendala pengisian.",
    meta_description:
      "Penyebab charger HP putus nyambung dan langkah awal yang sebaiknya dilakukan.",
    publish_date: "2026-01-05",
    featured_image: "",
    content:
      "<p>Pengisian daya yang tidak stabil sering berkaitan dengan port charger yang kotor, aus, atau longgar. Namun dalam beberapa kasus, penyebabnya bisa berasal dari fleksibel atau jalur daya.</p><p>Karena itu pemeriksaan awal sangat penting agar tindakan yang diambil sesuai dan tidak menambah biaya yang tidak perlu.</p>",
  },
];

export function getApiOrigin() {
  return DEFAULT_API_ORIGIN;
}

export function getSiteUrl() {
  return DEFAULT_SITE_URL;
}

export function buildAbsoluteUrl(path = "") {
  if (!path) return DEFAULT_SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${DEFAULT_SITE_URL}${normalizedPath}`;
}

export function apiUrl(path = "") {
  if (!path) return DEFAULT_API_ORIGIN;
  if (/^https?:\/\//i.test(path)) return path;
  if (!DEFAULT_API_ORIGIN) return "";

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${DEFAULT_API_ORIGIN}${normalizedPath}`;
}

export function normalizeAssetUrl(url = "") {
  if (!url) return "";
  return String(url).trim();
}

export function stripHtml(html = "") {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function hasMeaningfulHtml(html = "") {
  return stripHtml(html).length > 0;
}

export function buildWhatsAppHref(
  phone = DEFAULT_SITE_SETTINGS.whatsapp_phone,
  message = "",
) {
  const digits = String(phone || "").replace(/\D/g, "");
  const normalized = digits
    ? digits.startsWith("0")
      ? `62${digits.slice(1)}`
      : digits
    : "6282260264310";

  const suffix = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${normalized}${suffix}`;
}

function firstNonEmpty(...values) {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value.trim();
    if (typeof value === "number") return String(value);
    if (value && typeof value === "object") return value;
  }
  return "";
}

function getRendered(value) {
  if (typeof value === "string") return value;
  if (value && typeof value.rendered === "string") return value.rendered;
  return "";
}

function slugify(value = "item") {
  return (
    String(value)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "item"
  );
}

function extractCollection(payload) {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.posts)) return payload.posts;
  if (Array.isArray(payload?.services)) return payload.services;
  return [];
}

function extractObject(payload) {
  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    if (payload.data && typeof payload.data === "object") return payload.data;
    return payload;
  }
  return null;
}

function getFeaturedMediaUrl(item = {}) {
  return firstNonEmpty(
    item?.featured_image,
    item?.featuredImage,
    item?.image,
    item?.thumbnail,
    item?.banner,
    item?.banner_url,
    item?.cover,
    item?._embedded?.["wp:featuredmedia"]?.[0]?.source_url,
    item?.better_featured_image?.source_url,
    item?.acf?.featured_image,
  );
}

function normalizePost(post = {}) {
  const title =
    stripHtml(
      firstNonEmpty(getRendered(post.title), post.name, post.meta_title),
    ) || "Tanpa Judul";
  const content =
    firstNonEmpty(
      getRendered(post.content),
      post.body,
      post.description,
      post.html_content,
    ) || "<p>Konten akan segera diperbarui.</p>";
  const excerpt =
    stripHtml(
      firstNonEmpty(
        getRendered(post.excerpt),
        post.summary,
        post.intro,
        post.meta_description,
        content,
      ),
    ).slice(0, 220) || "Artikel akan segera diperbarui.";

  return {
    id: post.id || post.slug || title,
    slug: firstNonEmpty(post.slug, post.alias) || slugify(title),
    title,
    content,
    excerpt,
    meta_title: stripHtml(firstNonEmpty(post.meta_title, title)) || title,
    meta_description:
      stripHtml(
        firstNonEmpty(post.meta_description, post.seo_description, excerpt),
      ) || excerpt,
    focus_keyword: stripHtml(
      firstNonEmpty(post.focus_keyword, post.meta_keyword, post.keyword),
    ),
    featured_image: normalizeAssetUrl(getFeaturedMediaUrl(post)),
    og_image: normalizeAssetUrl(
      firstNonEmpty(
        post.og_image,
        post.open_graph_image,
        getFeaturedMediaUrl(post),
      ),
    ),
    canonical: firstNonEmpty(post.canonical, post.canonical_url),
    status: firstNonEmpty(post.status, "published") || "published",
    visibility: firstNonEmpty(post.visibility, "public") || "public",
    publish_date: String(
      firstNonEmpty(post.publish_date, post.published_at, post.created_at, ""),
    ).split("T")[0],
  };
}

function normalizeService(service = {}) {
  const title =
    stripHtml(
      firstNonEmpty(
        getRendered(service.title),
        service.name,
        service.meta_title,
      ),
    ) || "Layanan";
  const content =
    firstNonEmpty(
      getRendered(service.content),
      service.body,
      service.description,
      service.html_content,
    ) || "<p>Detail layanan akan segera diperbarui.</p>";
  const description =
    stripHtml(
      firstNonEmpty(
        getRendered(service.excerpt),
        service.summary,
        service.short_description,
        service.meta_description,
        content,
      ),
    ).slice(0, 180) || "Detail layanan akan segera diperbarui.";

  return {
    id: service.id || service.slug || title,
    slug: firstNonEmpty(service.slug, service.alias) || slugify(title),
    title,
    content,
    description,
    meta_title: stripHtml(firstNonEmpty(service.meta_title, title)) || title,
    meta_description:
      stripHtml(
        firstNonEmpty(
          service.meta_description,
          service.seo_description,
          description,
        ),
      ) || description,
    focus_keyword: stripHtml(
      firstNonEmpty(
        service.focus_keyword,
        service.meta_keyword,
        service.keyword,
      ),
    ),
    featured_image: normalizeAssetUrl(getFeaturedMediaUrl(service)),
    og_image: normalizeAssetUrl(
      firstNonEmpty(
        service.og_image,
        service.open_graph_image,
        getFeaturedMediaUrl(service),
      ),
    ),
    canonical: firstNonEmpty(service.canonical, service.canonical_url),
    icon: firstNonEmpty(service.icon, service.emoji, service.symbol) || "🔧",
  };
}

export function normalizeSiteSettings(settings = {}) {
  const root = extractObject(settings) || {};
  const hero = extractObject(root.hero) || {};
  const contact = extractObject(root.contact) || {};

  const rawBranches = Array.isArray(root.branches)
    ? root.branches
    : Array.isArray(contact.branches)
      ? contact.branches
      : [];
  const rawTestimonials = Array.isArray(root.testimonials)
    ? root.testimonials
    : [];
  const rawReasons = Array.isArray(root.reasons)
    ? root.reasons
    : Array.isArray(contact.reasons)
      ? contact.reasons
      : [];

  const branches = rawBranches
    .map((branch) => ({
      name: stripHtml(branch?.name || ""),
      address: stripHtml(branch?.address || ""),
      phone: stripHtml(branch?.phone || ""),
      maps: normalizeAssetUrl(branch?.maps || branch?.map_url || ""),
    }))
    .filter((branch) => branch.name);

  const testimonials = rawTestimonials
    .map((item) => ({
      name: stripHtml(item?.name || ""),
      text: stripHtml(item?.text || item?.quote || ""),
    }))
    .filter((item) => item.name && item.text);

  const reasons = rawReasons.map((item) => stripHtml(item)).filter(Boolean);

  return {
    site_name:
      stripHtml(firstNonEmpty(root.site_name, root.name)) || "BENGKEL HP",
    hero_badge:
      stripHtml(firstNonEmpty(root.hero_badge, hero.badge)) ||
      DEFAULT_SITE_SETTINGS.hero_badge,
    hero_title:
      stripHtml(firstNonEmpty(root.hero_title, hero.title)) ||
      DEFAULT_SITE_SETTINGS.hero_title,
    hero_description:
      stripHtml(firstNonEmpty(root.hero_description, hero.description)) ||
      DEFAULT_SITE_SETTINGS.hero_description,
    whatsapp_phone:
      stripHtml(
        firstNonEmpty(
          root.whatsapp_phone,
          contact.whatsapp_phone,
          contact.phone,
        ),
      ) || DEFAULT_SITE_SETTINGS.whatsapp_phone,
    contact_email:
      stripHtml(firstNonEmpty(root.contact_email, contact.email)) ||
      DEFAULT_SITE_SETTINGS.contact_email,
    main_address:
      stripHtml(
        firstNonEmpty(root.main_address, contact.main_address, contact.address),
      ) || DEFAULT_SITE_SETTINGS.main_address,
    opening_hours:
      stripHtml(
        firstNonEmpty(root.opening_hours, contact.opening_hours, contact.hours),
      ) || DEFAULT_SITE_SETTINGS.opening_hours,
    og_image: normalizeAssetUrl(
      firstNonEmpty(root.og_image, root.open_graph_image),
    ),
    reasons: reasons.length > 0 ? reasons : DEFAULT_SITE_SETTINGS.reasons,
    branches: branches.length > 0 ? branches : DEFAULT_SITE_SETTINGS.branches,
    testimonials:
      testimonials.length > 0
        ? testimonials
        : DEFAULT_SITE_SETTINGS.testimonials,
  };
}

async function safeFetchJson(url, options = {}) {
  if (!url) return null;

  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        Accept: "application/json",
        ...(options.headers || {}),
      },
    });

    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function uniqueEndpoints(values = []) {
  return Array.from(
    new Set(values.filter(Boolean).map((item) => String(item).trim())),
  );
}

export async function getSiteSettings() {
  const endpoints = uniqueEndpoints([
    process.env.SITE_SETTINGS_ENDPOINT,
    process.env.NEXT_PUBLIC_SITE_SETTINGS_ENDPOINT,
    "/api/settings/public",
    "/api/site-settings",
    "/api/settings",
  ]);

  let settingsPayload = null;

  for (const endpoint of endpoints) {
    const data = await safeFetchJson(apiUrl(endpoint), { cache: "no-store" });

    if (data) {
      settingsPayload = data;
      break;
    }
  }

  const branchPayload = await safeFetchJson(apiUrl("/api/branches"), {
    cache: "no-store",
  });
  const branchCollection = extractCollection(branchPayload);

  if (settingsPayload || branchCollection.length > 0) {
    const root = extractObject(settingsPayload) || {};
    return normalizeSiteSettings({
      ...root,
      branches:
        branchCollection.length > 0 ? branchCollection : root.branches || [],
    });
  }

  return normalizeSiteSettings(DEFAULT_SITE_SETTINGS);
}

export async function getPosts() {
  const endpoints = uniqueEndpoints([
    process.env.POSTS_ENDPOINT,
    process.env.NEXT_PUBLIC_POSTS_ENDPOINT,
    "/api/posts",
    "/api/articles",
    "/api/blog",
  ]);

  for (const endpoint of endpoints) {
    const data = await safeFetchJson(apiUrl(endpoint), { cache: "no-store" });
    const items = extractCollection(data);

    if (items.length > 0) {
      return items.map(normalizePost);
    }
  }

  return FALLBACK_POSTS.map(normalizePost);
}

export async function getPostBySlug(slug) {
  const endpoints = uniqueEndpoints([
    process.env.POSTS_ENDPOINT,
    process.env.NEXT_PUBLIC_POSTS_ENDPOINT,
    "/api/posts",
    "/api/articles",
    "/api/blog",
  ]);

  for (const endpoint of endpoints) {
    const base = apiUrl(endpoint);
    const variants = uniqueEndpoints([
      `${base}/${encodeURIComponent(slug)}`,
      `${base}${base.includes("?") ? "&" : "?"}slug=${encodeURIComponent(slug)}`,
    ]);

    for (const url of variants) {
      const data = await safeFetchJson(url, { cache: "no-store" });
      const item = extractCollection(data)[0] || extractObject(data);
      if (item) return normalizePost(item);
    }
  }

  return (
    FALLBACK_POSTS.map(normalizePost).find((post) => post.slug === slug) || null
  );
}

export async function getServices() {
  const endpoints = uniqueEndpoints([
    process.env.SERVICES_ENDPOINT,
    process.env.NEXT_PUBLIC_SERVICES_ENDPOINT,
    "/api/services",
    "/api/service-list",
  ]);

  for (const endpoint of endpoints) {
    const data = await safeFetchJson(apiUrl(endpoint), { cache: "no-store" });
    const items = extractCollection(data);

    if (items.length > 0) {
      return items.map(normalizeService);
    }
  }

  return FALLBACK_SERVICES.map(normalizeService);
}

export async function getServiceBySlug(slug) {
  const endpoints = uniqueEndpoints([
    process.env.SERVICES_ENDPOINT,
    process.env.NEXT_PUBLIC_SERVICES_ENDPOINT,
    "/api/services",
    "/api/service-list",
  ]);

  for (const endpoint of endpoints) {
    const base = apiUrl(endpoint);
    const variants = uniqueEndpoints([
      `${base}/${encodeURIComponent(slug)}`,
      `${base}${base.includes("?") ? "&" : "?"}slug=${encodeURIComponent(slug)}`,
    ]);

    for (const url of variants) {
      const data = await safeFetchJson(url, { cache: "no-store" });
      const item = extractCollection(data)[0] || extractObject(data);
      if (item) return normalizeService(item);
    }
  }

  return (
    FALLBACK_SERVICES.map(normalizeService).find(
      (service) => service.slug === slug,
    ) || null
  );
}
