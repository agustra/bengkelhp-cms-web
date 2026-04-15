"use client";

import { useEffect, useState } from "react";
import RichContentEditor from "@/components/RichContentEditor";
import SeoAssistant from "@/components/SeoAssistant";
import { toast } from "@/components/Toast";

const EMPTY_FORM = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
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

function safeText(value) {
  return value == null ? "" : String(value);
}

function toForm(post = {}) {
  return {
    ...EMPTY_FORM,
    ...post,
    title: safeText(post.title),
    slug: safeText(post.slug),
    excerpt: safeText(post.excerpt),
    content: safeText(post.content),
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

export default function AdminPostsManager({ initialPosts = [] }) {
  const [posts, setPosts] = useState(initialPosts);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadPosts() {
      setLoading(true);
      try {
        const payload = await requestJson("/api/admin/posts");
        if (active) {
          setPosts(Array.isArray(payload) ? payload : []);
        }
      } catch (error) {
        toast(error.message, "warning");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPosts();
    return () => {
      active = false;
    };
  }, []);

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function startCreate() {
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function startEdit(post) {
    setForm(toForm(post));
    setShowForm(true);
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setShowForm(false);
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

      setPosts((current) => {
        const next = current.filter((item) => item.slug !== form.originalSlug);
        return [payload, ...next];
      });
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
      setPosts((current) => current.filter((item) => item.slug !== post.slug));
      if (form.originalSlug === post.slug) {
        resetForm();
      }
      toast("Artikel berhasil dihapus.");
    } catch (error) {
      toast(error.message, "error");
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-gray-500">Total artikel</p>
            <p className="mt-1 text-3xl font-black text-dark">{posts.length}</p>
            <p className="mt-1 text-sm text-gray-600">
              Form tambah dipisah dari daftar agar pengelolaan konten lebih
              rapi.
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

        <div className="space-y-3">
          {loading ? (
            <div className="rounded-3xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm">
              Memuat artikel admin...
            </div>
          ) : posts.length === 0 ? (
            <div className="rounded-3xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm">
              Belum ada artikel.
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
      </section>
    </div>
  );
}
