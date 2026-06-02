import {
  normalizeHomeVariant,
  normalizeHomeVariantContent,
} from "@/lib/homeVariants";

const LOCAL_API_FALLBACKS = ["http://127.0.0.1:8000", "http://localhost:8000"];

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
  site_name: "",
  home_variant: "home-1",
  home_variant_content: {},
  content_blocks: {},
  hero_badge: "",
  hero_title: "",
  hero_description: "",
  whatsapp_phone: "",
  contact_email: "",
  main_address: "",
  opening_hours: "",
  reasons: [],
  branches: [],
  testimonials: [],
};

export function getApiOrigin() {
  return getApiOrigins()[0] || "";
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
  if (!path) return getApiOrigin();
  if (/^https?:\/\//i.test(path)) return path;
  const apiOrigin = getApiOrigin();
  if (!apiOrigin) return "";

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${apiOrigin}${normalizedPath}`;
}

export function normalizeAssetUrl(url = "") {
  if (!url) return "";
  const trimmed = String(url).trim();

  const encodePathSegment = (segment = "") => {
    if (!segment) return "";

    const encodeRfc3986 = (value) =>
      encodeURIComponent(value).replace(
        /[!'()*]/g,
        (char) => `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
      );

    try {
      return encodeRfc3986(decodeURIComponent(segment));
    } catch {
      return encodeRfc3986(segment);
    }
  };

  try {
    const parsed = new URL(trimmed);
    parsed.pathname = parsed.pathname
      .split("/")
      .map((segment) => encodePathSegment(segment))
      .join("/");
    return parsed.toString();
  } catch {
    const [pathAndQuery, hash = ""] = trimmed.split("#");
    const [path = "", query = ""] = pathAndQuery.split("?");
    const encodedPath = path
      .split("/")
      .map((segment) => encodePathSegment(segment))
      .join("/");

    const queryPart = query ? `?${query}` : "";
    const hashPart = hash ? `#${hash}` : "";

    return `${encodedPath}${queryPart}${hashPart}`;
  }
}

export function normalizeContentUrl(url = "") {
  if (!url) return "";

  const trimmed = String(url).trim();
  if (!trimmed) return "";

  if (/^(mailto:|tel:|data:|#)/i.test(trimmed)) {
    return trimmed;
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return normalizeAssetUrl(trimmed);
  }

  if (
    /^(www\.|maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google\.com|google\.com\/maps)/i.test(
      trimmed,
    )
  ) {
    return normalizeAssetUrl(`https://${trimmed}`);
  }

  const normalized = normalizeAssetUrl(trimmed).replace(/^\/+/, "");
  return normalized ? `/${normalized}` : "";
}

export function normalizeMapsUrl(url = "", fallbackAddress = "") {
  const normalized = normalizeContentUrl(url);
  if (normalized) return normalized;

  const query = String(fallbackAddress || "").trim();
  if (!query) return "";

  return `https://www.google.com/maps?q=${encodeURIComponent(query)}`;
}

export function normalizeRichHtml(html = "") {
  return String(html || "").replace(
    /\s(src|href|poster)\s*=\s*(["'])(.*?)\2/gi,
    (match, attr, quote, value) => {
      const normalized = normalizeContentUrl(value);
      return ` ${attr}=${quote}${normalized || value}${quote}`;
    },
  );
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
    : "";

  if (!normalized) return "#";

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

function normalizeTaxonomy(item = {}) {
  const name = stripHtml(firstNonEmpty(item.name, item.title, item.label));

  return {
    id: item.id || item.slug || name,
    slug: firstNonEmpty(item.slug, item.alias) || slugify(name),
    name: name || "Tanpa Nama",
    posts_count: Number(item.posts_count || item.count || 0),
  };
}

function normalizePost(post = {}) {
  const title =
    stripHtml(
      firstNonEmpty(getRendered(post.title), post.name, post.meta_title),
    ) || "Tanpa Judul";
  const content =
    normalizeRichHtml(
      firstNonEmpty(
        getRendered(post.content),
        post.body,
        post.description,
        post.html_content,
      ) || "<p>Konten akan segera diperbarui.</p>",
    );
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
    categories: Array.isArray(post.categories)
      ? post.categories.map(normalizeTaxonomy)
      : [],
    tags: Array.isArray(post.tags) ? post.tags.map(normalizeTaxonomy) : [],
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
    normalizeRichHtml(
      firstNonEmpty(
        getRendered(service.content),
        service.body,
        service.description,
        service.html_content,
      ) || "<p>Detail layanan akan segera diperbarui.</p>",
    );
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
  const homeVariantContent = normalizeHomeVariantContent(
    root.home_variant_content || root.homeVariantContent || {},
    {
      hero_badge: firstNonEmpty(root.hero_badge, hero.badge),
      hero_title: firstNonEmpty(root.hero_title, hero.title),
      hero_description: firstNonEmpty(root.hero_description, hero.description),
    },
  );

  const branches = rawBranches
    .map((branch) => ({
      name: stripHtml(branch?.name || ""),
      address: stripHtml(branch?.address || ""),
      phone: stripHtml(branch?.phone || ""),
      maps: normalizeMapsUrl(
        branch?.maps || branch?.map_url || "",
        branch?.address || "",
      ),
      latitude: branch?.latitude ?? null,
      longitude: branch?.longitude ?? null,
    }))
    .filter((branch) => branch.name);

  const testimonials = rawTestimonials
    .map((item) => ({
      name: stripHtml(item?.name || ""),
      text: stripHtml(item?.text || item?.quote || ""),
      image: normalizeAssetUrl(
        firstNonEmpty(
          item?.image,
          item?.avatar,
          item?.photo,
          item?.profile_image,
          item?.profileImage,
          item?.image_url,
          item?.img,
        ) || "",
      ),
    }))
    .filter((item) => item.name && item.text);

  const reasons = rawReasons.map((item) => stripHtml(item)).filter(Boolean);

  return {
    site_name:
      stripHtml(firstNonEmpty(root.site_name, root.name)) ||
      DEFAULT_SITE_SETTINGS.site_name,
    home_variant: normalizeHomeVariant(
      firstNonEmpty(root.home_variant, root.home_layout, root.home_template),
    ),
    home_variant_content: homeVariantContent,
    content_blocks:
      root.content_blocks && typeof root.content_blocks === "object"
        ? root.content_blocks
        : DEFAULT_SITE_SETTINGS.content_blocks,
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

function getApiOrigins() {
  return uniqueEndpoints([
    DEFAULT_API_ORIGIN,
    ...(process.env.NODE_ENV === "development" ? LOCAL_API_FALLBACKS : []),
  ]);
}

function buildApiCandidates(path = "") {
  if (!path) return getApiOrigins();
  if (/^https?:\/\//i.test(path)) return [path];

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return getApiOrigins().map((origin) => `${origin}${normalizedPath}`);
}

function appendQueryParams(path = "", params = {}) {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value == null) return;

    if (Array.isArray(value)) {
      value
        .map((item) => String(item).trim())
        .filter(Boolean)
        .forEach((item) => searchParams.append(key, item));
      return;
    }

    const normalized = String(value).trim();
    if (!normalized) return;

    searchParams.set(key, normalized);
  });

  const query = searchParams.toString();
  if (!query) return path;

  return `${path}${path.includes("?") ? "&" : "?"}${query}`;
}

function normalizePostsPagination(payload, fallbackItems = [], filters = {}) {
  const root = extractObject(payload) || {};
  const fallbackPage = Number(filters.page || 1) || 1;
  const fallbackPerPage = Number(filters.per_page || fallbackItems.length || 0);
  const total = Number(root.total || fallbackItems.length || 0);
  const perPage = Number(root.per_page || fallbackPerPage || total || 1);
  const lastPage = Number(
    root.last_page ||
      (perPage > 0 ? Math.max(1, Math.ceil(total / perPage)) : 1),
  );
  const currentPage = Number(root.current_page || fallbackPage || 1);
  const from = Number(
    root.from || (total > 0 ? (currentPage - 1) * perPage + 1 : 0),
  );
  const to = Number(
    root.to ||
      (total > 0 ? Math.min(total, from + fallbackItems.length - 1) : 0),
  );

  return {
    currentPage,
    lastPage,
    perPage,
    total,
    from,
    to,
  };
}

async function safeFetchJsonWithFallback(path, options = {}) {
  const candidates = buildApiCandidates(path);

  for (const candidate of candidates) {
    const data = await safeFetchJson(candidate, options);
    if (data) return data;
  }

  return null;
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
    const data = await safeFetchJsonWithFallback(endpoint, {
      cache: "no-store",
    });

    if (data) {
      settingsPayload = data;
      break;
    }
  }

  const root = extractObject(settingsPayload) || {};
  let branchCollection = extractCollection(root.branches);

  if (branchCollection.length === 0) {
    const branchPayload = await safeFetchJsonWithFallback("/api/branches", {
      cache: "no-store",
    });
    branchCollection = extractCollection(branchPayload);
  }

  if (settingsPayload || branchCollection.length > 0) {
    return normalizeSiteSettings({
      ...root,
      branches:
        branchCollection.length > 0 ? branchCollection : root.branches || [],
    });
  }

  return normalizeSiteSettings({});
}

export async function getPosts(filters = {}) {
  const page = await getPostsPage(filters);

  return page.items;
}

export async function getPostsPage(filters = {}) {
  const endpoints = uniqueEndpoints([
    process.env.POSTS_ENDPOINT,
    process.env.NEXT_PUBLIC_POSTS_ENDPOINT,
    "/api/posts",
    "/api/articles",
    "/api/blog",
  ]);

  for (const endpoint of endpoints) {
    const data = await safeFetchJsonWithFallback(
      appendQueryParams(endpoint, filters),
      {
        cache: "no-store",
      },
    );
    if (data) {
      const items = extractCollection(data);

      return {
        items: items.map(normalizePost),
        pagination: normalizePostsPagination(data, items, filters),
      };
    }
  }

  return {
    items: [],
    pagination: normalizePostsPagination(null, [], filters),
  };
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
    for (const base of buildApiCandidates(endpoint)) {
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
  }

  return null;
}

export async function getServices() {
  const endpoints = uniqueEndpoints([
    process.env.SERVICES_ENDPOINT,
    process.env.NEXT_PUBLIC_SERVICES_ENDPOINT,
    "/api/services",
    "/api/service-list",
  ]);

  for (const endpoint of endpoints) {
    const data = await safeFetchJsonWithFallback(endpoint, {
      cache: "no-store",
    });
    const items = extractCollection(data);

    if (items.length > 0) {
      return items.map(normalizeService);
    }
  }

  return [];
}

export async function getServiceBySlug(slug) {
  const endpoints = uniqueEndpoints([
    process.env.SERVICES_ENDPOINT,
    process.env.NEXT_PUBLIC_SERVICES_ENDPOINT,
    "/api/services",
    "/api/service-list",
  ]);

  for (const endpoint of endpoints) {
    for (const base of buildApiCandidates(endpoint)) {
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
  }

  return null;
}

export async function getCategories() {
  const endpoints = uniqueEndpoints([
    process.env.CATEGORIES_ENDPOINT,
    process.env.NEXT_PUBLIC_CATEGORIES_ENDPOINT,
    "/api/categories",
  ]);

  for (const endpoint of endpoints) {
    const data = await safeFetchJsonWithFallback(endpoint, {
      cache: "no-store",
    });
    const items = extractCollection(data);

    if (items.length > 0) {
      return items.map(normalizeTaxonomy);
    }
  }

  return [];
}

export async function getCategoryBySlug(slug) {
  const endpoints = uniqueEndpoints([
    process.env.CATEGORIES_ENDPOINT,
    process.env.NEXT_PUBLIC_CATEGORIES_ENDPOINT,
    "/api/categories",
  ]);

  for (const endpoint of endpoints) {
    for (const base of buildApiCandidates(endpoint)) {
      const data = await safeFetchJson(`${base}/${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      const root = extractObject(data) || {};
      const category = extractObject(root.category);
      const posts = extractCollection(root.posts);

      if (category) {
        return {
          category: normalizeTaxonomy(category),
          posts: posts.map(normalizePost),
        };
      }
    }
  }

  return null;
}

export async function getTags() {
  const endpoints = uniqueEndpoints([
    process.env.TAGS_ENDPOINT,
    process.env.NEXT_PUBLIC_TAGS_ENDPOINT,
    "/api/tags",
  ]);

  for (const endpoint of endpoints) {
    const data = await safeFetchJsonWithFallback(endpoint, {
      cache: "no-store",
    });
    const items = extractCollection(data);

    if (items.length > 0) {
      return items.map(normalizeTaxonomy);
    }
  }

  return [];
}

export async function getTagBySlug(slug) {
  const endpoints = uniqueEndpoints([
    process.env.TAGS_ENDPOINT,
    process.env.NEXT_PUBLIC_TAGS_ENDPOINT,
    "/api/tags",
  ]);

  for (const endpoint of endpoints) {
    for (const base of buildApiCandidates(endpoint)) {
      const data = await safeFetchJson(`${base}/${encodeURIComponent(slug)}`, {
        cache: "no-store",
      });
      const root = extractObject(data) || {};
      const tag = extractObject(root.tag);
      const posts = extractCollection(root.posts);

      if (tag) {
        return {
          tag: normalizeTaxonomy(tag),
          posts: posts.map(normalizePost),
        };
      }
    }
  }

  return null;
}
