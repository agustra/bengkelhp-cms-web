"use client";

import { useEffect, useState } from "react";
import { toast } from "@/components/Toast";

const EMPTY_FORM = {
  name: "",
  slug: "",
  originalSlug: "",
};

function safeText(value) {
  return value == null ? "" : String(value);
}

function toForm(item = {}) {
  return {
    ...EMPTY_FORM,
    name: safeText(item.name),
    slug: safeText(item.slug),
    originalSlug: safeText(item.slug),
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

function TaxonomySection({
  title,
  description,
  emptyLabel,
  endpoint,
  itemLabel,
  accentClass,
  items,
  setItems,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function startCreate() {
    setForm(EMPTY_FORM);
    setShowForm(true);
  }

  function startEdit(item) {
    setForm(toForm(item));
    setShowForm(true);
  }

  function resetForm() {
    setForm(EMPTY_FORM);
    setShowForm(false);
  }

  const lockedItemsCount = items.filter(
    (item) => (item.posts_count || 0) > 0,
  ).length;

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);

    try {
      const payload = await requestJson(
        form.originalSlug ? `${endpoint}/${form.originalSlug}` : endpoint,
        {
          method: form.originalSlug ? "PUT" : "POST",
          body: JSON.stringify({
            name: form.name,
            slug: form.slug,
          }),
        },
      );

      setItems((current) => {
        const next = current.filter((item) => item.slug !== form.originalSlug);
        return [...next, payload].sort((left, right) =>
          left.name.localeCompare(right.name, "id"),
        );
      });
      resetForm();
      toast(
        form.originalSlug
          ? `${itemLabel} berhasil diperbarui.`
          : `${itemLabel} berhasil ditambahkan.`,
      );
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if ((item.posts_count || 0) > 0) {
      toast(
        `${itemLabel} sedang digunakan oleh artikel. Lepas relasinya terlebih dulu.`,
        "warning",
      );
      return;
    }

    if (!window.confirm(`Hapus ${itemLabel.toLowerCase()} ${item.name}?`)) {
      return;
    }

    try {
      await requestJson(`${endpoint}/${item.slug}`, { method: "DELETE" });
      setItems((current) =>
        current.filter((entry) => entry.slug !== item.slug),
      );
      if (form.originalSlug === item.slug) {
        resetForm();
      }
      toast(`${itemLabel} berhasil dihapus.`);
    } catch (error) {
      toast(error.message, "error");
    }
  }

  return (
    <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <p className={`text-sm font-semibold ${accentClass}`}>{title}</p>
          <h2 className="mt-1 text-2xl font-black text-dark">
            {items.length} {itemLabel.toLowerCase()} tersimpan
          </h2>
          <p className="mt-2 text-sm text-gray-600">{description}</p>
          <p className="mt-1 text-xs text-gray-500">
            {lockedItemsCount} {itemLabel.toLowerCase()} masih dipakai artikel
            dan akan dikunci dari aksi hapus.
          </p>
        </div>
        <button
          type="button"
          onClick={showForm ? resetForm : startCreate}
          className="rounded-full bg-primary px-5 py-3 text-sm font-bold text-dark transition-colors hover:bg-primary-hover"
        >
          {showForm ? "Tutup form" : `+ Tambah ${itemLabel.toLowerCase()}`}
        </button>
      </div>

      {showForm ? (
        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-4 rounded-3xl bg-gray-50 p-4 md:p-5"
        >
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                Nama {itemLabel.toLowerCase()}
              </label>
              <input
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-primary"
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
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-primary"
                placeholder="kosongkan untuk generate otomatis"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-primary px-6 py-3 font-bold text-dark transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            {saving
              ? "Menyimpan..."
              : form.originalSlug
                ? "Simpan perubahan"
                : `Tambah ${itemLabel.toLowerCase()}`}
          </button>
        </form>
      ) : null}

      <div className="mt-6 space-y-3">
        {items.length === 0 ? (
          <div className="rounded-3xl border border-gray-200 bg-white p-5 text-sm text-gray-500 shadow-sm">
            {emptyLabel}
          </div>
        ) : (
          items.map((item) => {
            const isLocked = (item.posts_count || 0) > 0;

            return (
              <article
                key={item.slug || item.id}
                className="rounded-3xl border border-gray-200 bg-gray-50 p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-dark">{item.name}</h3>
                    <p className="mt-1 text-sm text-gray-500">/{item.slug}</p>
                  </div>
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <span className="rounded-full bg-white px-2.5 py-1 text-xs font-bold text-gray-600">
                      {item.posts_count || 0} artikel
                    </span>
                    {isLocked ? (
                      <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
                        Dipakai artikel
                      </span>
                    ) : null}
                  </div>
                </div>
                {isLocked ? (
                  <p className="mt-3 text-sm text-gray-600">
                    Hapus relasi dari artikel terlebih dulu jika ingin menghapus{" "}
                    {itemLabel.toLowerCase()} ini.
                  </p>
                ) : null}
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="rounded-full border border-blue-200 px-3 py-1.5 text-sm font-bold text-blue-700"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="rounded-full border border-red-200 px-3 py-1.5 text-sm font-bold text-red-600"
                  >
                    Hapus
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

export default function AdminTaxonomiesManager({
  initialCategories = [],
  initialTags = [],
}) {
  const [categories, setCategories] = useState(initialCategories);
  const [tags, setTags] = useState(initialTags);

  useEffect(() => {
    let active = true;

    async function loadTaxonomies() {
      try {
        const [categoryPayload, tagPayload] = await Promise.all([
          requestJson("/api/admin/categories"),
          requestJson("/api/admin/tags"),
        ]);

        if (!active) return;

        setCategories(Array.isArray(categoryPayload) ? categoryPayload : []);
        setTags(Array.isArray(tagPayload) ? tagPayload : []);
      } catch (error) {
        toast(error.message, "warning");
      }
    }

    loadTaxonomies();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Kategori</p>
          <p className="mt-2 text-3xl font-black text-dark">
            {categories.length}
          </p>
          <p className="mt-1 text-sm text-gray-600">Topik utama artikel.</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Tag</p>
          <p className="mt-2 text-3xl font-black text-dark">{tags.length}</p>
          <p className="mt-1 text-sm text-gray-600">Label detail pembahasan.</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Total node taxonomy</p>
          <p className="mt-2 text-3xl font-black text-dark">
            {categories.length + tags.length}
          </p>
          <p className="mt-1 text-sm text-gray-600">
            Dipakai untuk navigasi dan arsip blog.
          </p>
        </div>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <TaxonomySection
          title="Kategori"
          description="Gunakan kategori untuk topik utama seperti jenis kerusakan, edukasi, atau panduan servis."
          emptyLabel="Belum ada kategori tersimpan."
          endpoint="/api/admin/categories"
          itemLabel="Kategori"
          accentClass="text-primary"
          items={categories}
          setItems={setCategories}
        />

        <TaxonomySection
          title="Tag"
          description="Gunakan tag untuk detail yang lebih spesifik seperti komponen, merek, atau gejala masalah."
          emptyLabel="Belum ada tag tersimpan."
          endpoint="/api/admin/tags"
          itemLabel="Tag"
          accentClass="text-primary"
          items={tags}
          setItems={setTags}
        />
      </div>
    </div>
  );
}
