"use client";

import { useDeferredValue, useEffect, useState } from "react";
import RichContentEditor from "@/components/RichContentEditor";
import SeoAssistant from "@/components/SeoAssistant";
import { toast } from "@/components/Toast";

const EMPTY_FORM = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  categories: "",
  tags: "",
  meta_title: "",
  meta_description: "",
  focus_keyword: "",
  publish_date: "",
  featured_image: "",
  status: "published",
  visibility: "public",
  post_password: "",
  originalSlug: "",
};

const DEFAULT_PER_PAGE = 12;
const PER_PAGE_OPTIONS = [12, 24, 36, 48];

function safeText(value) {
  return value == null ? "" : String(value);
}

function formatTaxonomy(items = []) {
  return Array.isArray(items)
    ? items
        .map((item) =>
          typeof item === "string" ? item : safeText(item?.name || item?.label),
        )
        .filter(Boolean)
        .join(", ")
    : "";
}

function parseTaxonomyInput(value = "") {
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function mergeTaxonomyOptions(current = [], incoming = []) {
  const map = new Map();

  [...current, ...incoming].forEach((item) => {
    const name =
      typeof item === "string" ? safeText(item) : safeText(item?.name);
    if (!name) return;

    const slug =
      typeof item === "string"
        ? name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
        : safeText(item?.slug);

    map.set(name.toLowerCase(), {
      id: item?.id || slug || name,
      name,
      slug: slug || name.toLowerCase(),
    });
  });

  return Array.from(map.values()).sort((left, right) =>
    left.name.localeCompare(right.name, "id"),
  );
}

function appendTaxonomyValue(currentValue = "", nextValue = "") {
  const items = parseTaxonomyInput(currentValue);
  const normalized = safeText(nextValue).trim();

  if (!normalized) return currentValue;
  if (items.some((item) => item.toLowerCase() === normalized.toLowerCase())) {
    return currentValue;
  }

  return items.length > 0 ? `${items.join(", ")}, ${normalized}` : normalized;
}

function toggleFilterValue(currentValues = [], nextValue = "") {
  const normalized = safeText(nextValue).trim();

  if (!normalized) return currentValues;

  if (currentValues.includes(normalized)) {
    return currentValues.filter((item) => item !== normalized);
  }

  return [...currentValues, normalized];
}

function toForm(post = {}) {
  return {
    ...EMPTY_FORM,
    ...post,
    title: safeText(post.title),
    slug: safeText(post.slug),
    excerpt: safeText(post.excerpt),
    content: safeText(post.content),
    categories: formatTaxonomy(post.categories),
    tags: formatTaxonomy(post.tags),
    meta_title: safeText(post.meta_title),
    meta_description: safeText(post.meta_description),
    focus_keyword: safeText(post.focus_keyword),
    featured_image: safeText(post.featured_image),
    status: safeText(post.status) || "published",
    visibility: safeText(post.visibility) || "public",
    post_password: safeText(post.post_password),
    publish_date: String(post.publish_date || "").split("T")[0],
    originalSlug: safeText(post.slug),
  };
}

function redirectToLogin() {
  if (typeof window === "undefined") return;

  const next = encodeURIComponent(
    `${window.location.pathname}${window.location.search}`,
  );
  window.location.href = `/login?next=${next}`;
}

async function requestJson(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });

  const payload = await response.json().catch(() => ({}));

  if (response.status === 401) {
    redirectToLogin();
    throw new Error("");
  }

  if (!response.ok) {
    throw new Error(payload?.message || "Permintaan gagal.");
  }

  return payload;
}

function buildPostsEndpoint(filters = {}) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value
        .map((item) => safeText(item).trim())
        .filter(Boolean)
        .forEach((item) => params.append(key, item));
      return;
    }

    const normalized = safeText(value).trim();
    if (!normalized) return;

    params.set(key, normalized);
  });

  const query = params.toString();
  return query ? `/api/admin/posts?${query}` : "/api/admin/posts";
}

function normalizePostsPayload(payload, fallbackPerPage = DEFAULT_PER_PAGE) {
  const items = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.data)
      ? payload.data
      : [];
  const total = Number(payload?.total || items.length || 0);
  const perPage = Number(payload?.per_page || fallbackPerPage || total || 1);
  const currentPage = Number(payload?.current_page || 1);
  const lastPage = Number(
    payload?.last_page ||
      (perPage > 0 ? Math.max(1, Math.ceil(total / perPage)) : 1),
  );

  return {
    items,
    pagination: {
      currentPage,
      lastPage,
      perPage,
      total,
      from: Number(
        payload?.from || (total > 0 ? (currentPage - 1) * perPage + 1 : 0),
      ),
      to: Number(
        payload?.to || (total > 0 ? Math.min(total, currentPage * perPage) : 0),
      ),
    },
  };
}

export default function AdminPostsManager({
  initialPosts = [],
  initialPagination = null,
  initialCategories = [],
  initialTags = [],
}) {
  const [posts, setPosts] = useState(initialPosts);
  const [pagination, setPagination] = useState(
    initialPagination || {
      currentPage: 1,
      lastPage: 1,
      perPage: DEFAULT_PER_PAGE,
      total: initialPosts.length,
      from: initialPosts.length > 0 ? 1 : 0,
      to: initialPosts.length,
    },
  );
  const [availableCategories, setAvailableCategories] = useState(
    mergeTaxonomyOptions(initialCategories),
  );
  const [availableTags, setAvailableTags] = useState(
    mergeTaxonomyOptions(initialTags),
  );
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [filters, setFilters] = useState({
    query: "",
    categories: [],
    tags: [],
    status: "",
    taxonomyMode: "any",
    page: 1,
    perPage: initialPagination?.perPage || DEFAULT_PER_PAGE,
  });

  const deferredQuery = useDeferredValue(filters.query);
  const hasActiveFilters = Boolean(
    filters.query.trim() ||
    filters.categories.length > 0 ||
    filters.tags.length > 0 ||
    filters.status,
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts() {
      setLoading(true);

      try {
        const payload = await requestJson(
          buildPostsEndpoint({
            query: deferredQuery,
            category: filters.categories,
            tag: filters.tags,
            status: filters.status,
            taxonomy_mode: filters.taxonomyMode,
            page: filters.page,
            per_page: filters.perPage,
          }),
          { signal: controller.signal },
        );

        const normalized = normalizePostsPayload(payload, filters.perPage);
        setPosts(normalized.items);
        setPagination(normalized.pagination);
      } catch (error) {
        if (error.name !== "AbortError") {
          toast(error.message, "warning");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadPosts();
    return () => {
      controller.abort();
    };
  }, [
    deferredQuery,
    filters.categories,
    filters.tags,
    filters.status,
    filters.taxonomyMode,
    filters.page,
    filters.perPage,
  ]);

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateFilter(key, value) {
    setFilters((current) => {
      if (key === "page") {
        return { ...current, page: value };
      }

      if (key === "perPage") {
        return { ...current, perPage: value, page: 1 };
      }

      return { ...current, [key]: value, page: 1 };
    });
  }

  function toggleMultiFilter(key, value) {
    setFilters((current) => ({
      ...current,
      [key]: toggleFilterValue(current[key], value),
      page: 1,
    }));
  }

  function startCreate() {
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function startEdit(post) {
    setForm(toForm(post));
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setShowForm(false);
  }

  async function refreshPosts() {
    const refreshed = await requestJson(
      buildPostsEndpoint({
        query: filters.query,
        category: filters.categories,
        tag: filters.tags,
        status: filters.status,
        taxonomy_mode: filters.taxonomyMode,
        page: filters.page,
        per_page: filters.perPage,
      }),
    );

    const normalized = normalizePostsPayload(refreshed, filters.perPage);
    setPosts(normalized.items);
    setPagination(normalized.pagination);

    if (
      normalized.items.length === 0 &&
      normalized.pagination.currentPage > 1 &&
      normalized.pagination.lastPage < normalized.pagination.currentPage
    ) {
      setFilters((current) => ({
        ...current,
        page: normalized.pagination.lastPage,
      }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);

    try {
      const payload = await requestJson(
        form.originalSlug
          ? `/api/admin/posts/${form.originalSlug}`
          : "/api/admin/posts",
        {
          method: form.originalSlug ? "PUT" : "POST",
          body: JSON.stringify({
            title: form.title,
            slug: form.slug,
            excerpt: form.excerpt,
            content: form.content,
            categories: parseTaxonomyInput(form.categories),
            tags: parseTaxonomyInput(form.tags),
            meta_title: form.meta_title,
            meta_description: form.meta_description,
            focus_keyword: form.focus_keyword,
            publish_date: form.publish_date || null,
            featured_image: form.featured_image,
            status: form.status,
            visibility: form.visibility,
            post_password:
              form.visibility === "password" ? form.post_password : null,
          }),
        },
      );

      setAvailableCategories((current) =>
        mergeTaxonomyOptions(current, payload.categories || []),
      );
      setAvailableTags((current) =>
        mergeTaxonomyOptions(current, payload.tags || []),
      );
      await refreshPosts();
      resetForm();
      toast(
        form.originalSlug
          ? "Artikel berhasil diperbarui."
          : "Artikel berhasil ditambahkan.",
      );
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(post) {
    if (!window.confirm(`Hapus artikel ${post.title}?`)) return;

    try {
      await requestJson(`/api/admin/posts/${post.slug}`, { method: "DELETE" });
      await refreshPosts();

      if (form.originalSlug === post.slug) {
        resetForm();
      }

      toast("Artikel berhasil dihapus.");
    } catch (error) {
      toast(error.message, "error");
    }
  }

  const selectedCategoryCount = filters.categories.length;
  const selectedTagCount = filters.tags.length;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-gray-500">
              {hasActiveFilters ? "Artikel ditemukan" : "Total artikel"}
            </p>
            <p className="mt-1 text-3xl font-black text-dark">
              {pagination.total}
            </p>
            <p className="mt-1 text-sm text-gray-600">
              {hasActiveFilters
                ? "Daftar artikel mengikuti filter server yang sedang aktif."
                : "Form tambah dipisah dari daftar agar pengelolaan konten lebih rapi."}
            </p>
          </div>
          <button
            type="button"
            onClick={showForm ? resetForm : startCreate}
            className="rounded-full bg-primary px-5 py-3 text-sm font-bold text-dark transition-colors hover:bg-primary-hover"
          >
            {showForm ? "Tutup form" : "+ Tambah artikel"}
          </button>
        </div>
      </section>

      {showForm ? (
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-primary">Form artikel</p>
              <h2 className="mt-1 text-2xl font-black text-dark">
                {form.originalSlug
                  ? "Edit artikel lama"
                  : "Tambah artikel baru"}
              </h2>
            </div>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-full border border-gray-300 px-3 py-1.5 text-sm font-bold text-dark"
            >
              Batal
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                Judul
              </label>
              <input
                value={form.title}
                onChange={(event) => updateField("title", event.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                required
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Slug
                </label>
                <input
                  value={form.slug}
                  onChange={(event) => updateField("slug", event.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                  placeholder="biarkan kosong untuk slug lama atau otomatis"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Tanggal publish
                </label>
                <input
                  type="date"
                  value={form.publish_date}
                  onChange={(event) =>
                    updateField("publish_date", event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Kategori
                </label>
                <input
                  value={form.categories}
                  onChange={(event) =>
                    updateField("categories", event.target.value)
                  }
                  list="post-categories-list"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                  placeholder="Servis iPhone, Tips Perawatan"
                />
                <datalist id="post-categories-list">
                  {availableCategories.map((item) => (
                    <option
                      key={`category-option-${item.slug}`}
                      value={item.name}
                    />
                  ))}
                </datalist>
                {availableCategories.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {availableCategories.map((item) => (
                      <button
                        key={`category-chip-${item.slug}`}
                        type="button"
                        onClick={() =>
                          updateField(
                            "categories",
                            appendTaxonomyValue(form.categories, item.name),
                          )
                        }
                        className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-200"
                      >
                        {item.name}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Tag
                </label>
                <input
                  value={form.tags}
                  onChange={(event) => updateField("tags", event.target.value)}
                  list="post-tags-list"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                  placeholder="lcd, baterai, iphone"
                />
                <datalist id="post-tags-list">
                  {availableTags.map((item) => (
                    <option key={`tag-option-${item.slug}`} value={item.name} />
                  ))}
                </datalist>
                {availableTags.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {availableTags.map((item) => (
                      <button
                        key={`tag-chip-${item.slug}`}
                        type="button"
                        onClick={() =>
                          updateField(
                            "tags",
                            appendTaxonomyValue(form.tags, item.name),
                          )
                        }
                        className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary hover:bg-primary/20"
                      >
                        #{item.name}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                Excerpt
              </label>
              <textarea
                value={form.excerpt}
                onChange={(event) => updateField("excerpt", event.target.value)}
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
              />
            </div>

            <RichContentEditor
              label="Konten HTML"
              value={form.content}
              onChange={(value) => updateField("content", value)}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Meta title
                </label>
                <input
                  value={form.meta_title}
                  onChange={(event) =>
                    updateField("meta_title", event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Focus keyword
                </label>
                <input
                  value={form.focus_keyword}
                  onChange={(event) =>
                    updateField("focus_keyword", event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                Meta description
              </label>
              <textarea
                value={form.meta_description}
                onChange={(event) =>
                  updateField("meta_description", event.target.value)
                }
                rows={3}
                maxLength={160}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
              />
              <p className="mt-1 text-xs text-gray-500">
                {form.meta_description.length}/160 karakter
              </p>
            </div>

            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                Gambar unggulan
              </label>
              <input
                value={form.featured_image}
                onChange={(event) =>
                  updateField("featured_image", event.target.value)
                }
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                placeholder="/storage/posts/nama-gambar.jpg"
              />
            </div>

            <SeoAssistant
              title={form.title}
              content={form.content}
              excerpt={form.excerpt}
              slug={form.slug}
              metaTitle={form.meta_title}
              metaDescription={form.meta_description}
              focusKeyword={form.focus_keyword}
              featuredImage={form.featured_image}
              onApply={(draft) => {
                setForm((current) => ({
                  ...current,
                  slug: current.slug || draft.slug,
                  meta_title: draft.meta_title,
                  meta_description: draft.meta_description,
                  focus_keyword: current.focus_keyword || draft.focus_keyword,
                  excerpt: current.excerpt || draft.excerpt,
                }));
                toast("Saran SEO artikel diterapkan.");
              }}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(event) =>
                    updateField("status", event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Visibilitas
                </label>
                <select
                  value={form.visibility}
                  onChange={(event) =>
                    updateField("visibility", event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                >
                  <option value="public">Publik</option>
                  <option value="password">Password</option>
                </select>
              </div>
            </div>

            {form.visibility === "password" ? (
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Kata sandi artikel
                </label>
                <input
                  value={form.post_password}
                  onChange={(event) =>
                    updateField("post_password", event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                />
              </div>
            ) : null}

            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-primary px-6 py-3 font-bold text-dark transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              {saving
                ? "Menyimpan..."
                : form.originalSlug
                  ? "Simpan perubahan"
                  : "Tambah artikel"}
            </button>
          </form>
        </section>
      ) : null}

      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-4">
          <p className="text-sm font-semibold text-primary">Daftar artikel</p>
          <h2 className="mt-1 text-2xl font-black text-dark">
            Konten yang sudah tersimpan
          </h2>
        </div>

        <div className="mb-5 space-y-4 rounded-3xl bg-gray-50 p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <input
              value={filters.query}
              onChange={(event) => updateFilter("query", event.target.value)}
              className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-primary"
              placeholder="Cari judul, slug, atau ringkasan"
            />
            <div className="grid gap-4 md:grid-cols-3">
              <select
                value={filters.status}
                onChange={(event) => updateFilter("status", event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-primary"
              >
                <option value="">Semua status</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
                <option value="archived">Archived</option>
              </select>
              <select
                value={filters.taxonomyMode}
                onChange={(event) =>
                  updateFilter("taxonomyMode", event.target.value)
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-primary"
              >
                <option value="any">Cocok salah satu taxonomy</option>
                <option value="all">Harus cocok semua taxonomy</option>
              </select>
              <select
                value={filters.perPage}
                onChange={(event) =>
                  updateFilter("perPage", Number(event.target.value))
                }
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-primary"
              >
                {PER_PAGE_OPTIONS.map((option) => (
                  <option key={`admin-per-page-${option}`} value={option}>
                    {option} per halaman
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 xl:grid-cols-2">
            <div className="rounded-2xl border border-gray-200 bg-white p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-gray-700">Kategori</p>
                  <p className="text-xs text-gray-500">
                    {selectedCategoryCount > 0
                      ? `${selectedCategoryCount} kategori aktif`
                      : "Pilih satu atau beberapa kategori"}
                  </p>
                </div>
                {selectedCategoryCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => updateFilter("categories", [])}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    Reset kategori
                  </button>
                ) : null}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {availableCategories.map((item) => {
                  const active = filters.categories.includes(item.slug);

                  return (
                    <button
                      key={`filter-category-${item.slug}`}
                      type="button"
                      onClick={() => toggleMultiFilter("categories", item.slug)}
                      className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                        active
                          ? "bg-primary text-dark"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>
              {selectedCategoryCount > 1 ? (
                <p className="mt-3 text-xs text-gray-500">
                  Mode saat ini:{" "}
                  {filters.taxonomyMode === "all"
                    ? "harus cocok semua kategori yang dipilih"
                    : "cukup cocok salah satu kategori yang dipilih"}
                </p>
              ) : null}
            </div>

            <div className="rounded-2xl border border-gray-200 bg-white p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-gray-700">Tag</p>
                  <p className="text-xs text-gray-500">
                    {selectedTagCount > 0
                      ? `${selectedTagCount} tag aktif`
                      : "Pilih satu atau beberapa tag"}
                  </p>
                </div>
                {selectedTagCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => updateFilter("tags", [])}
                    className="text-xs font-bold text-primary hover:underline"
                  >
                    Reset tag
                  </button>
                ) : null}
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {availableTags.map((item) => {
                  const active = filters.tags.includes(item.slug);

                  return (
                    <button
                      key={`filter-tag-${item.slug}`}
                      type="button"
                      onClick={() => toggleMultiFilter("tags", item.slug)}
                      className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                        active
                          ? "bg-primary text-dark"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      #{item.name}
                    </button>
                  );
                })}
              </div>
              {selectedTagCount > 1 ? (
                <p className="mt-3 text-xs text-gray-500">
                  Mode saat ini:{" "}
                  {filters.taxonomyMode === "all"
                    ? "harus cocok semua tag yang dipilih"
                    : "cukup cocok salah satu tag yang dipilih"}
                </p>
              ) : null}
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {loading ? (
            <div className="rounded-3xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm">
              Memuat artikel admin...
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-3xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm">
              {hasActiveFilters
                ? "Tidak ada artikel yang cocok dengan filter saat ini."
                : "Belum ada artikel tersimpan."}
            </div>
          ) : (
            posts.map((post) => (
              <article
                key={post.slug || post.id}
                className="rounded-3xl border border-gray-200 bg-gray-50 p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-dark">
                      {post.title}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600 line-clamp-2">
                      {post.excerpt || "Tanpa ringkasan"}
                    </p>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-gray-600">
                    {post.status || "published"}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-gray-500">
                  <span className="rounded-full bg-white px-2.5 py-1">
                    /{post.slug}
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-1">
                    {post.publish_date || "tanpa tanggal"}
                  </span>
                  {(post.categories || []).map((item) => (
                    <span
                      key={`category-${post.slug}-${item.slug || item.name}`}
                      className="rounded-full bg-white px-2.5 py-1"
                    >
                      {item.name}
                    </span>
                  ))}
                  {(post.tags || []).map((item) => (
                    <span
                      key={`tag-${post.slug}-${item.slug || item.name}`}
                      className="rounded-full bg-primary/10 px-2.5 py-1 text-primary"
                    >
                      #{item.name}
                    </span>
                  ))}
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(post)}
                    className="rounded-full border border-blue-200 px-3 py-1.5 text-sm font-bold text-blue-700"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(post)}
                    className="rounded-full border border-red-200 px-3 py-1.5 text-sm font-bold text-red-600"
                  >
                    Hapus
                  </button>
                </div>
              </article>
            ))
          )}
        </div>

        {pagination.lastPage > 1 ? (
          <div className="mt-6 flex flex-col gap-4 border-t border-gray-200 pt-5 md:flex-row md:items-center md:justify-between">
            <p className="text-sm text-gray-500">
              Menampilkan {pagination.from}-{pagination.to} dari{" "}
              {pagination.total} artikel
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={filters.page <= 1}
                onClick={() =>
                  updateFilter("page", Math.max(1, filters.page - 1))
                }
                className="rounded-full border border-gray-300 px-3 py-1.5 text-sm font-bold text-dark disabled:cursor-not-allowed disabled:opacity-40"
              >
                Sebelumnya
              </button>
              {Array.from(
                { length: pagination.lastPage },
                (_, index) => index + 1,
              )
                .filter((page) => {
                  return (
                    page === 1 ||
                    page === pagination.lastPage ||
                    Math.abs(page - filters.page) <= 1
                  );
                })
                .map((page, index, pages) => {
                  const previousPage = pages[index - 1];
                  const needsGap = previousPage && page - previousPage > 1;

                  return (
                    <span
                      key={`page-slot-${page}`}
                      className="flex items-center gap-2"
                    >
                      {needsGap ? (
                        <span className="px-1 text-sm text-gray-400">...</span>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => updateFilter("page", page)}
                        className={`rounded-full px-3 py-1.5 text-sm font-bold ${
                          filters.page === page
                            ? "bg-primary text-dark"
                            : "border border-gray-300 text-dark"
                        }`}
                      >
                        {page}
                      </button>
                    </span>
                  );
                })}
              <button
                type="button"
                disabled={filters.page >= pagination.lastPage}
                onClick={() =>
                  updateFilter(
                    "page",
                    Math.min(pagination.lastPage, filters.page + 1),
                  )
                }
                className="rounded-full border border-gray-300 px-3 py-1.5 text-sm font-bold text-dark disabled:cursor-not-allowed disabled:opacity-40"
              >
                Berikutnya
              </button>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
