"use client";

import { useState } from "react";
import { toast } from "@/components/Toast";

function formatReasons(value = []) {
  return Array.isArray(value) ? value.join("\n") : "";
}

function formatTestimonials(value = []) {
  return JSON.stringify(Array.isArray(value) ? value : [], null, 2);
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

export default function AdminSettingsManager({ initialSettings }) {
  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    site_name: initialSettings.site_name || "BENGKEL HP",
    hero_badge: initialSettings.hero_badge || "",
    hero_title: initialSettings.hero_title || "",
    hero_description: initialSettings.hero_description || "",
    whatsapp_phone: initialSettings.whatsapp_phone || "",
    contact_email: initialSettings.contact_email || "",
    main_address: initialSettings.main_address || "",
    opening_hours: initialSettings.opening_hours || "",
    reasons: formatReasons(initialSettings.reasons),
    testimonials: formatTestimonials(initialSettings.testimonials),
    og_image: initialSettings.og_image || "",
  });

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);

    try {
      const reasons = form.reasons
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean);
      const testimonials = JSON.parse(form.testimonials || "[]");

      const payload = await requestJson("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({
          site_name: form.site_name,
          hero_badge: form.hero_badge,
          hero_title: form.hero_title,
          hero_description: form.hero_description,
          whatsapp_phone: form.whatsapp_phone,
          contact_email: form.contact_email,
          main_address: form.main_address,
          opening_hours: form.opening_hours,
          reasons,
          testimonials,
          og_image: form.og_image,
        }),
      });

      setSettings(payload);
      setForm((current) => ({
        ...current,
        reasons: formatReasons(payload.reasons),
        testimonials: formatTestimonials(payload.testimonials),
      }));
      toast("Pengaturan situs berhasil diperbarui.");
    } catch (error) {
      toast(
        error.message.includes("JSON")
          ? "Format testimoni harus JSON array yang valid."
          : error.message,
        "error",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
      <section className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">
        <p className="text-sm font-semibold text-primary">
          Form pengaturan situs
        </p>
        <h2 className="mt-1 text-2xl font-black text-dark">
          Homepage dan identitas bisnis
        </h2>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                Nama situs
              </label>
              <input
                value={form.site_name}
                onChange={(event) =>
                  updateField("site_name", event.target.value)
                }
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                Hero badge
              </label>
              <input
                value={form.hero_badge}
                onChange={(event) =>
                  updateField("hero_badge", event.target.value)
                }
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-gray-600">
              Hero title
            </label>
            <input
              value={form.hero_title}
              onChange={(event) =>
                updateField("hero_title", event.target.value)
              }
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-gray-600">
              Hero description
            </label>
            <textarea
              value={form.hero_description}
              onChange={(event) =>
                updateField("hero_description", event.target.value)
              }
              rows={4}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                WhatsApp utama
              </label>
              <input
                value={form.whatsapp_phone}
                onChange={(event) =>
                  updateField("whatsapp_phone", event.target.value)
                }
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                Email
              </label>
              <input
                value={form.contact_email}
                onChange={(event) =>
                  updateField("contact_email", event.target.value)
                }
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-bold text-gray-600">
                Alamat utama
              </label>
              <textarea
                value={form.main_address}
                onChange={(event) =>
                  updateField("main_address", event.target.value)
                }
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
              />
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
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-gray-600">
              Alasan pelanggan menghubungi
            </label>
            <textarea
              value={form.reasons}
              onChange={(event) => updateField("reasons", event.target.value)}
              rows={5}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
              placeholder="Satu alasan per baris"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-gray-600">
              Testimoni aktif
            </label>
            <textarea
              value={form.testimonials}
              onChange={(event) =>
                updateField("testimonials", event.target.value)
              }
              rows={8}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 font-mono text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-bold text-gray-600">
              OG image
            </label>
            <input
              value={form.og_image}
              onChange={(event) => updateField("og_image", event.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-primary px-6 py-3 font-bold text-dark transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            {saving ? "Menyimpan..." : "Simpan pengaturan"}
          </button>
        </form>
      </section>

      <section className="space-y-4">
        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-semibold text-primary">Preview live</p>
          <h3 className="mt-2 text-2xl font-black text-dark">
            {settings.hero_title}
          </h3>
          <p className="mt-3 text-gray-600">{settings.hero_description}</p>
          <div className="mt-4 grid gap-3 text-sm">
            <div className="rounded-2xl bg-gray-50 p-3">
              <p className="font-bold text-gray-500">WhatsApp</p>
              <p className="mt-1 text-dark">{settings.whatsapp_phone}</p>
            </div>
            <div className="rounded-2xl bg-gray-50 p-3">
              <p className="font-bold text-gray-500">Alamat</p>
              <p className="mt-1 text-dark">{settings.main_address}</p>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="text-xl font-bold text-dark">Testimoni saat ini</h3>
          <div className="mt-4 space-y-3">
            {(settings.testimonials || []).map((item) => (
              <div
                key={`${item.name}-${item.text}`}
                className="rounded-2xl bg-gray-50 p-4"
              >
                <p className="text-sm text-gray-600">{item.text}</p>
                <p className="mt-2 font-bold text-dark">{item.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
