"use client";

import { useEffect, useState } from "react";
import RichContentEditor from "@/components/RichContentEditor";
import SeoAssistant from "@/components/SeoAssistant";
import { toast } from "@/components/Toast";

const EMPTY_FORM = {
  title: "",
  slug: "",
  description: "",
  content: "",
  icon: "🔧",
  featured_image: "",
  meta_title: "",
  meta_description: "",
  focus_keyword: "",
  originalSlug: "",
};

function safeText(value) {
  return value == null ? "" : String(value);
}

function toForm(service = {}) {
  return {
    ...EMPTY_FORM,
    ...service,
    title: safeText(service.title),
    slug: safeText(service.slug),
    description: safeText(service.description),
    content: safeText(service.content),
    icon: safeText(service.icon) || "🔧",
    featured_image: safeText(service.featured_image),
    meta_title: safeText(service.meta_title),
    meta_description: safeText(service.meta_description),
    focus_keyword: safeText(service.focus_keyword),
    originalSlug: safeText(service.slug),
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

export default function AdminServicesManager({ initialServices = [] }) {
  const [services, setServices] = useState(initialServices);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadServices() {
      try {
        const payload = await requestJson("/api/admin/services");
        if (active) {
          setServices(Array.isArray(payload) ? payload : []);
        }
      } catch (error) {
        toast(error.message, "warning");
      }
    }

    loadServices();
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

  function startEdit(service) {
    setForm(toForm(service));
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
          ? `/api/admin/services/${form.originalSlug}`
          : "/api/admin/services",
        {
          method: form.originalSlug ? "PUT" : "POST",
          body: JSON.stringify({
            title: form.title,
            slug: form.slug,
            description: form.description,
            content: form.content,
            icon: form.icon,
            featured_image: form.featured_image,
            meta_title: form.meta_title,
            meta_description: form.meta_description,
            focus_keyword: form.focus_keyword,
          }),
        },
      );

      setServices((current) => {
        const next = current.filter((item) => item.slug !== form.originalSlug);
        return [payload, ...next];
      });
      resetForm();
      toast(
        form.originalSlug
          ? "Layanan berhasil diperbarui."
          : "Layanan berhasil ditambahkan.",
      );
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(service) {
    if (!window.confirm(`Hapus layanan ${service.title}?`)) return;

    try {
      await requestJson(`/api/admin/services/${service.slug}`, {
        method: "DELETE",
      });
      setServices((current) =>
        current.filter((item) => item.slug !== service.slug),
      );
      if (form.originalSlug === service.slug) {
        resetForm();
      }
      toast("Layanan berhasil dihapus.");
    } catch (error) {
      toast(error.message, "error");
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm text-gray-500">Total layanan</p>
            <p className="mt-1 text-3xl font-black text-dark">
              {services.length}
            </p>
            <p className="mt-1 text-sm text-gray-600">
              Form tambah sekarang dipisahkan dari daftar layanan.
            </p>
          </div>
          <button
            type="button"
            onClick={showForm ? resetForm : startCreate}
            className="rounded-full bg-primary px-5 py-3 text-sm font-bold text-dark transition-colors hover:bg-primary-hover"
          >
            {showForm ? "Tutup form" : "+ Tambah layanan"}
          </button>
        </div>
      </section>

      {showForm ? (
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-primary">Form layanan</p>
              <h2 className="mt-1 text-2xl font-black text-dark">
                {form.originalSlug ? "Edit layanan" : "Tambah layanan baru"}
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
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Judul layanan
                </label>
                <input
                  value={form.title}
                  onChange={(event) => updateField("title", event.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Slug
                </label>
                <input
                  value={form.slug}
                  onChange={(event) => updateField("slug", event.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Ikon
                </label>
                <input
                  value={form.icon}
                  onChange={(event) => updateField("icon", event.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                />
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
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                Deskripsi singkat
              </label>
              <textarea
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                required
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
            </div>

            <SeoAssistant
              title={form.title}
              content={form.content}
              excerpt={form.description}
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
                  description: current.description || draft.excerpt,
                }));
                toast("Saran SEO layanan diterapkan.");
              }}
            />

            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-primary px-6 py-3 font-bold text-dark transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              {saving
                ? "Menyimpan..."
                : form.originalSlug
                  ? "Simpan perubahan"
                  : "Tambah layanan"}
            </button>
          </form>
        </section>
      ) : null}

      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
        <div className="mb-4">
          <p className="text-sm font-semibold text-primary">Daftar layanan</p>
          <h2 className="mt-1 text-2xl font-black text-dark">
            Layanan yang tersedia
          </h2>
        </div>

        <div className="space-y-3">
          {services.length === 0 ? (
            <div className="rounded-3xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm">
              Belum ada layanan.
            </div>
          ) : (
            services.map((service) => (
              <article
                key={service.slug || service.id}
                className="rounded-3xl border border-gray-200 bg-gray-50 p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-2xl">{service.icon || "🔧"}</p>
                    <h3 className="mt-2 text-lg font-bold text-dark">
                      {service.title}
                    </h3>
                    <p className="mt-1 text-sm text-gray-600 line-clamp-3">
                      {service.description}
                    </p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-gray-500">
                  <span className="rounded-full bg-white px-2.5 py-1">
                    /{service.slug}
                  </span>
                  <span className="rounded-full bg-white px-2.5 py-1">
                    SEO service
                  </span>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(service)}
                    className="rounded-full border border-blue-200 px-3 py-1.5 text-sm font-bold text-blue-700"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(service)}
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
