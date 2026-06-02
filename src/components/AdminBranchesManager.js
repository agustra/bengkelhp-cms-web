"use client";

import { useEffect, useState } from "react";
import { toast } from "@/components/Toast";

const EMPTY_FORM = {
  name: "",
  address: "",
  phone: "",
  map_url: "",
  latitude: "",
  longitude: "",
  opening_hours: "",
  sort_order: 0,
  is_active: true,
  id: null,
};

function safeText(value) {
  return value == null ? "" : String(value);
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

function toForm(branch = {}) {
  return {
    ...EMPTY_FORM,
    ...branch,
    name: safeText(branch.name),
    address: safeText(branch.address),
    phone: safeText(branch.phone),
    map_url: safeText(branch.map_url || branch.maps),
    latitude: branch.latitude ?? "",
    longitude: branch.longitude ?? "",
    opening_hours: safeText(branch.opening_hours),
  };
}

function getBranchKey(branch = {}, index = 0) {
  return (
    branch.id ??
    [branch.name, branch.phone, branch.address, branch.sort_order, index]
      .filter(Boolean)
      .join("-")
  );
}

export default function AdminBranchesManager({
  initialBranches = [],
  siteSettings,
}) {
  const [branches, setBranches] = useState(initialBranches);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadBranches() {
      try {
        const payload = await requestJson("/api/admin/branches");
        if (active) {
          setBranches(Array.isArray(payload) ? payload : []);
        }
      } catch (error) {
        toast(error.message, "warning");
      }
    }

    loadBranches();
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

  function startEdit(branch) {
    setForm(toForm(branch));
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
        form.id ? `/api/admin/branches/${form.id}` : "/api/admin/branches",
        {
          method: form.id ? "PUT" : "POST",
          body: JSON.stringify({
            name: form.name,
            address: form.address,
            phone: form.phone,
            map_url: form.map_url,
            latitude: form.latitude !== "" ? Number(form.latitude) : null,
            longitude: form.longitude !== "" ? Number(form.longitude) : null,
            opening_hours: form.opening_hours,
            sort_order: Number(form.sort_order || 0),
            is_active: Boolean(form.is_active),
          }),
        },
      );

      setBranches((current) => {
        const next = current.filter((item) => item.id !== form.id);
        return [...next, payload].sort(
          (a, b) => (a.sort_order || 0) - (b.sort_order || 0),
        );
      });
      resetForm();
      toast(
        form.id
          ? "Cabang berhasil diperbarui."
          : "Cabang berhasil ditambahkan.",
      );
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(branch) {
    if (!window.confirm(`Hapus cabang ${branch.name}?`)) return;

    try {
      await requestJson(`/api/admin/branches/${branch.id}`, {
        method: "DELETE",
      });
      setBranches((current) => current.filter((item) => item.id !== branch.id));
      if (form.id === branch.id) {
        resetForm();
      }
      toast("Cabang berhasil dihapus.");
    } catch (error) {
      toast(error.message, "error");
    }
  }

  return (
    <div className="space-y-6">
      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Alamat utama</p>
          <p className="mt-2 font-bold text-dark">
            {siteSettings.main_address}
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Jam operasional</p>
          <p className="mt-2 font-bold text-dark">
            {siteSettings.opening_hours}
          </p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm text-gray-500">Jumlah cabang</p>
          <p className="mt-2 text-3xl font-black text-dark">
            {branches.length}
          </p>
        </div>
      </section>

      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-primary">Kelola cabang</p>
            <h2 className="mt-1 text-2xl font-black text-dark">
              Form tambah dipisah dari daftar cabang
            </h2>
          </div>
          <button
            type="button"
            onClick={showForm ? resetForm : startCreate}
            className="rounded-full bg-primary px-5 py-3 text-sm font-bold text-dark transition-colors hover:bg-primary-hover"
          >
            {showForm ? "Tutup form" : "+ Tambah cabang"}
          </button>
        </div>
      </section>

      {showForm ? (
        <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-primary">Form cabang</p>
              <h2 className="mt-1 text-2xl font-black text-dark">
                {form.id ? "Edit cabang" : "Tambah cabang baru"}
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
                Nama cabang
              </label>
              <input
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                Alamat
              </label>
              <textarea
                value={form.address}
                onChange={(event) => updateField("address", event.target.value)}
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                required
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Telepon
                </label>
                <input
                  value={form.phone}
                  onChange={(event) => updateField("phone", event.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Urutan
                </label>
                <input
                  type="number"
                  value={form.sort_order}
                  onChange={(event) =>
                    updateField("sort_order", event.target.value)
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                Tautan peta
              </label>
              <input
                value={form.map_url}
                onChange={(event) => updateField("map_url", event.target.value)}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
              />
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Latitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={form.latitude}
                  onChange={(event) => updateField("latitude", event.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                  placeholder="contoh: 5.537263"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Longitude
                </label>
                <input
                  type="number"
                  step="any"
                  value={form.longitude}
                  onChange={(event) => updateField("longitude", event.target.value)}
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                  placeholder="contoh: 95.315368"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                Jam operasional
              </label>
              <input
                value={form.opening_hours}
                onChange={(event) =>
                  updateField("opening_hours", event.target.value)
                }
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
              />
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold text-gray-600">
              <input
                type="checkbox"
                checked={Boolean(form.is_active)}
                onChange={(event) =>
                  updateField("is_active", event.target.checked)
                }
              />
              Cabang aktif
            </label>

            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-primary px-6 py-3 font-bold text-dark transition-colors hover:bg-primary-hover disabled:opacity-60"
            >
              {saving
                ? "Menyimpan..."
                : form.id
                  ? "Simpan perubahan"
                  : "Tambah cabang"}
            </button>
          </form>
        </section>
      ) : null}

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-1">
        {branches.map((branch, index) => (
          <article
            key={getBranchKey(branch, index)}
            className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <h3 className="text-xl font-bold text-dark">{branch.name}</h3>
            <p className="mt-2 text-gray-600">{branch.address}</p>
            <p className="mt-3 text-sm font-semibold text-primary">
              {branch.phone}
            </p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-gray-500">
              <span className="rounded-full bg-gray-100 px-2.5 py-1">
                Urutan {branch.sort_order || 0}
              </span>
              <span className="rounded-full bg-gray-100 px-2.5 py-1">
                {branch.is_active ? "Aktif" : "Nonaktif"}
              </span>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => startEdit(branch)}
                className="rounded-full border border-blue-200 px-3 py-1.5 text-sm font-bold text-blue-700"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDelete(branch)}
                className="rounded-full border border-red-200 px-3 py-1.5 text-sm font-bold text-red-600"
              >
                Hapus
              </button>
              {branch.maps ? (
                <a
                  href={branch.maps}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-gray-200 px-3 py-1.5 text-sm font-bold text-dark"
                >
                  Peta
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
