"use client";

import { useState } from "react";
import { toast } from "@/components/Toast";
import {
  getHomeVariantMeta,
  HOME_VARIANT_OPTIONS,
  normalizeHomeVariantContent,
  resolveHomeHeroContent,
} from "@/lib/homeVariants";

const SETTINGS_TABS = [
  {
    id: "general",
    label: "Umum",
    description: "Identitas bisnis dan aset global.",
  },
  {
    id: "homepage",
    label: "Homepage",
    description: "Varian layout dan hero per homepage.",
  },
  {
    id: "contact",
    label: "Kontak",
    description: "Kontak utama, alamat, jam buka, dan alasan pelanggan.",
  },
  {
    id: "header",
    label: "Header",
    description: "Navigasi dan CTA header publik.",
  },
  {
    id: "footer",
    label: "Footer",
    description: "Blok footer dan shortcut layanan.",
  },
  {
    id: "blog",
    label: "Blog & SEO",
    description: "Metadata dan label filter blog publik.",
  },
  {
    id: "testimonials",
    label: "Testimoni",
    description: "Daftar testimoni aktif pelanggan.",
  },
  {
    id: "advanced",
    label: "Advanced",
    description: "Editor field lengkap untuk section lanjutan.",
  },
];

const ADVANCED_SECTION_CONFIGS = [
  {
    key: "home",
    title: "Home Content",
    description:
      "Label, CTA, statistik, dan blok konten homepage lintas variant.",
  },
  {
    key: "contact",
    title: "Contact Page",
    description: "Hero, card alasan, dan CTA halaman kontak.",
  },
  {
    key: "about_page",
    title: "About Page",
    description: "Label tambahan halaman tentang.",
  },
  {
    key: "team_page",
    title: "Team Page",
    description: "CTA dan pesan untuk halaman tim.",
  },
  {
    key: "branches_page",
    title: "Branches Page",
    description: "CTA dan empty state untuk halaman cabang.",
  },
  {
    key: "testimonials_page",
    title: "Testimonials Page",
    description: "Hero, empty state, dan CTA halaman testimoni.",
  },
  {
    key: "services_page",
    title: "Services Page",
    description: "Hero, empty state, dan CTA halaman layanan.",
  },
  {
    key: "service_detail",
    title: "Service Detail",
    description: "Label dan CTA pada detail layanan publik.",
  },
  {
    key: "blog_detail",
    title: "Blog Detail",
    description: "Label artikel detail, penulis, kategori, dan CTA.",
  },
  {
    key: "taxonomy_page",
    title: "Taxonomy Page",
    description: "Label archive kategori dan tag blog.",
  },
];

const HOMEPAGE_EDITOR_SECTIONS = [
  { id: "layout", label: "Layout" },
  { id: "defaultHero", label: "Hero Default" },
  { id: "variantHero", label: "Hero Per Variant" },
];

const BLOG_EDITOR_SECTIONS = [
  { id: "metadata", label: "Metadata" },
  { id: "blogPage", label: "Blog Page" },
];

function formatReasons(value = []) {
  return Array.isArray(value) ? value.join("\n") : "";
}

function buildInitialVariantContent(settings = {}) {
  return normalizeHomeVariantContent(settings.home_variant_content, {
    hero_badge: settings.hero_badge,
    hero_title: settings.hero_title,
    hero_description: settings.hero_description,
  });
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function humanizeKey(value = "") {
  return String(value)
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function shouldUseTextarea(key, value) {
  return (
    typeof value === "string" &&
    (value.length > 90 ||
      /description|text|message|content|excerpt|copyright/i.test(key))
  );
}

function createEmptyValue(template) {
  if (Array.isArray(template)) {
    if (template.length === 0) {
      return "";
    }

    return createEmptyValue(template[0]);
  }

  if (isPlainObject(template)) {
    return Object.fromEntries(
      Object.entries(template).map(([key, value]) => [
        key,
        createEmptyValue(value),
      ]),
    );
  }

  if (typeof template === "boolean") {
    return false;
  }

  if (typeof template === "number") {
    return 0;
  }

  return "";
}

function VariantMiniPreview({ option, active, onSelect, content }) {
  const tones = {
    "home-1": {
      shell: "bg-white",
      accent: "bg-primary/15",
      block: "bg-gray-100",
    },
    "home-2": {
      shell: "bg-dark text-white",
      accent: "bg-primary/25",
      block: "bg-white/10",
    },
    "home-3": {
      shell: "bg-gray-50",
      accent: "bg-primary/20",
      block: "bg-white",
    },
  };
  const tone = tones[option.value] || tones["home-1"];

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`rounded-lg border bg-white p-4 text-left transition-all ${
        active
          ? "border-primary shadow-sm"
          : "border-gray-200 hover:border-primary/50"
      }`}
    >
      <div className={`rounded-md border border-gray-200 p-4 ${tone.shell}`}>
        <div className={`h-2.5 w-24 rounded-full ${tone.accent}`} />
        <div className="mt-3 space-y-2">
          <div className={`h-4 w-4/5 rounded-full ${tone.block}`} />
          <div className={`h-4 w-3/5 rounded-full ${tone.block}`} />
          <div className={`h-3 w-full rounded-full ${tone.block}`} />
        </div>
      </div>
      <div className="mt-4 flex items-start justify-between gap-3">
        <div>
          <p className="font-black text-dark">{option.label}</p>
          <p className="mt-1 text-sm text-gray-500">{option.description}</p>
        </div>
        {active ? (
          <span className="rounded-md bg-primary px-2.5 py-1 text-xs font-bold text-dark">
            Aktif
          </span>
        ) : null}
      </div>
      <p className="mt-3 line-clamp-2 text-sm font-semibold text-gray-700">
        {content.hero_title}
      </p>
    </button>
  );
}

function TabButton({ tab, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`whitespace-nowrap rounded-md border px-4 py-2 text-sm font-semibold transition-all ${
        active
          ? "border-primary bg-primary text-dark shadow-sm"
          : "border-transparent bg-white text-gray-600 hover:border-gray-300 hover:text-dark"
      }`}
    >
      {tab.label}
    </button>
  );
}

function SubTabButton({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`whitespace-nowrap rounded-md border px-3 py-1.5 text-sm font-semibold transition-all ${
        active
          ? "border-primary bg-primary text-dark"
          : "border-transparent bg-white text-gray-600 hover:border-gray-300 hover:text-dark"
      }`}
    >
      {label}
    </button>
  );
}

function StructuredFieldEditor({
  label,
  value,
  onChange,
  templateValue,
  depth = 0,
}) {
  const displayLabel = humanizeKey(label);

  if (Array.isArray(value)) {
    const itemsAreObjects = value.some((item) => isPlainObject(item));
    const arrayTemplateValue = Array.isArray(templateValue)
      ? templateValue[0]
      : templateValue;

    return (
      <div className="rounded-md border border-gray-200 bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-gray-200 px-4 py-3">
          <div>
            <p className="text-sm font-bold text-dark">{displayLabel}</p>
            <p className="text-xs text-gray-500">
              {value.length} item tersimpan
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              onChange([...(value || []), createEmptyValue(arrayTemplateValue)])
            }
            className="rounded-md bg-primary px-3 py-1.5 text-xs font-bold text-dark transition-colors hover:bg-primary-hover"
          >
            Tambah item
          </button>
        </div>

        <div className="space-y-3 p-4">
          {value.length === 0 ? (
            <div className="rounded-md border border-dashed border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-500">
              Belum ada item. Tambahkan item baru untuk mengisi section ini.
            </div>
          ) : null}

          {value.map((item, index) => {
            const removeItem = () =>
              onChange(
                value.filter((_, currentIndex) => currentIndex !== index),
              );

            if (itemsAreObjects && isPlainObject(item)) {
              return (
                <div
                  key={`${label}-${index}`}
                  className="rounded-md border border-gray-200 bg-gray-50 p-4"
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <p className="text-sm font-bold text-dark">
                      {displayLabel} #{index + 1}
                    </p>
                    <button
                      type="button"
                      onClick={removeItem}
                      className="rounded-md border border-red-200 bg-white px-3 py-1 text-xs font-bold text-red-500"
                    >
                      Hapus
                    </button>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {Object.entries(item).map(([childKey, childValue]) => (
                      <StructuredFieldEditor
                        key={childKey}
                        label={childKey}
                        value={childValue}
                        templateValue={arrayTemplateValue?.[childKey]}
                        depth={depth + 1}
                        onChange={(nextValue) => {
                          const nextItems = value.map(
                            (currentItem, currentIndex) =>
                              currentIndex === index
                                ? {
                                    ...currentItem,
                                    [childKey]: nextValue,
                                  }
                                : currentItem,
                          );
                          onChange(nextItems);
                        }}
                      />
                    ))}
                  </div>
                </div>
              );
            }

            const isLongText = shouldUseTextarea(label, item);

            return (
              <div key={`${label}-${index}`} className="flex gap-3">
                {isLongText ? (
                  <textarea
                    value={item ?? ""}
                    onChange={(event) => {
                      const nextItems = value.map(
                        (currentItem, currentIndex) =>
                          currentIndex === index
                            ? event.target.value
                            : currentItem,
                      );
                      onChange(nextItems);
                    }}
                    rows={3}
                    className="min-h-[92px] flex-1 rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                  />
                ) : (
                  <input
                    value={item ?? ""}
                    onChange={(event) => {
                      const nextItems = value.map(
                        (currentItem, currentIndex) =>
                          currentIndex === index
                            ? event.target.value
                            : currentItem,
                      );
                      onChange(nextItems);
                    }}
                    className="flex-1 rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                  />
                )}
                <button
                  type="button"
                  onClick={removeItem}
                  className="rounded-md border border-red-200 bg-white px-4 py-2 text-xs font-bold text-red-500"
                >
                  Hapus
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (isPlainObject(value)) {
    return (
      <div
        className={`space-y-4 rounded-md border border-gray-200 p-4 ${
          depth > 0 ? "bg-gray-50" : "bg-white"
        }`}
      >
        <div>
          <p className="text-sm font-bold text-dark">{displayLabel}</p>
          <p className="text-xs text-gray-500">
            Kelola field untuk section {displayLabel.toLowerCase()}.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {Object.entries(value).map(([childKey, childValue]) => (
            <StructuredFieldEditor
              key={childKey}
              label={childKey}
              value={childValue}
              templateValue={templateValue?.[childKey]}
              depth={depth + 1}
              onChange={(nextValue) =>
                onChange({
                  ...value,
                  [childKey]: nextValue,
                })
              }
            />
          ))}
        </div>
      </div>
    );
  }

  const isLongText = shouldUseTextarea(label, value);

  return (
    <div className={isLongText ? "md:col-span-2" : ""}>
      <label className="mb-1 block text-sm font-bold text-gray-600">
        {displayLabel}
      </label>
      {typeof value === "boolean" ? (
        <label className="flex items-center gap-3 rounded-xl border border-gray-200 px-4 py-3 text-sm text-dark">
          <input
            type="checkbox"
            checked={Boolean(value)}
            onChange={(event) => onChange(event.target.checked)}
          />
          Aktif
        </label>
      ) : isLongText ? (
        <textarea
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
          rows={4}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
        />
      ) : (
        <input
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
        />
      )}
    </div>
  );
}

function ContentBlockSectionEditor({
  title,
  description,
  value,
  templateValue,
  onChange,
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
        <p className="text-sm font-semibold text-dark">{title}</p>
        <p className="mt-1 text-sm text-gray-500">{description}</p>
      </div>

      <div className="space-y-4 p-4">
        {Object.entries(value || {}).map(([key, sectionValue]) => (
          <StructuredFieldEditor
            key={key}
            label={key}
            value={sectionValue}
            templateValue={templateValue?.[key]}
            onChange={(nextValue) =>
              onChange({
                ...(value || {}),
                [key]: nextValue,
              })
            }
          />
        ))}
      </div>
    </div>
  );
}

function TestimonialsEditor({ value, onChange }) {
  const testimonials = Array.isArray(value) ? value : [];
  const addTestimonial = () => {
    onChange([
      ...testimonials,
      {
        name: "",
        text: "",
      },
    ]);
  };

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3">
        <div>
          <p className="text-sm font-semibold text-dark">Testimoni</p>
          <h3 className="mt-1 text-lg font-black text-dark">
            Kelola testimoni per pelanggan
          </h3>
        </div>
        <button
          type="button"
          onClick={addTestimonial}
          className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-dark transition-colors hover:bg-primary-hover"
        >
          Tambah testimoni
        </button>
      </div>

      <div className="space-y-4 p-4 md:p-5">
        {testimonials.length === 0 ? (
          <div className="rounded-md border border-dashed border-gray-300 bg-gray-50 px-4 py-3 text-sm text-gray-500">
            Belum ada testimoni. Tambahkan testimoni baru dari form ini.
          </div>
        ) : null}

        {testimonials.map((item, index) => (
          <div
            key={`${item.name}-${index}`}
            className="rounded-md border border-gray-200 bg-gray-50 p-4"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm font-bold text-dark">
                Testimoni #{index + 1}
              </p>
              <button
                type="button"
                onClick={() =>
                  onChange(
                    testimonials.filter(
                      (_, currentIndex) => currentIndex !== index,
                    ),
                  )
                }
                className="rounded-md border border-red-200 bg-white px-3 py-1 text-xs font-bold text-red-500"
              >
                Hapus
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Nama pelanggan
                </label>
                <input
                  value={item.name || ""}
                  onChange={(event) => {
                    const nextItems = testimonials.map(
                      (currentItem, currentIndex) =>
                        currentIndex === index
                          ? {
                              ...currentItem,
                              name: event.target.value,
                            }
                          : currentItem,
                    );
                    onChange(nextItems);
                  }}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-primary"
                />
              </div>

              <div className="md:col-span-2">
                <label className="mb-1 block text-sm font-bold text-gray-600">
                  Isi testimoni
                </label>
                <textarea
                  value={item.text || ""}
                  onChange={(event) => {
                    const nextItems = testimonials.map(
                      (currentItem, currentIndex) =>
                        currentIndex === index
                          ? {
                              ...currentItem,
                              text: event.target.value,
                            }
                          : currentItem,
                    );
                    onChange(nextItems);
                  }}
                  rows={4}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-primary"
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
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
  const initialContentBlocks =
    initialSettings.content_blocks &&
    typeof initialSettings.content_blocks === "object"
      ? initialSettings.content_blocks
      : {};

  const [settings, setSettings] = useState(initialSettings);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [activeHomepageSection, setActiveHomepageSection] = useState("layout");
  const [activeBlogSection, setActiveBlogSection] = useState("metadata");
  const [activeAdvancedSection, setActiveAdvancedSection] = useState(
    ADVANCED_SECTION_CONFIGS[0]?.key || "home",
  );
  const [form, setForm] = useState({
    site_name: initialSettings.site_name || "BENGKEL HP",
    home_variant: initialSettings.home_variant || "home-1",
    home_variant_content: buildInitialVariantContent(initialSettings),
    hero_badge: initialSettings.hero_badge || "",
    hero_title: initialSettings.hero_title || "",
    hero_description: initialSettings.hero_description || "",
    whatsapp_phone: initialSettings.whatsapp_phone || "",
    contact_email: initialSettings.contact_email || "",
    main_address: initialSettings.main_address || "",
    opening_hours: initialSettings.opening_hours || "",
    reasons: formatReasons(initialSettings.reasons),
    testimonials: Array.isArray(initialSettings.testimonials)
      ? initialSettings.testimonials
      : [],
    og_image: initialSettings.og_image || "",
    content_blocks_object: initialContentBlocks,
  });

  function updateField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function updateVariantContent(variant, key, value) {
    setForm((current) => ({
      ...current,
      home_variant_content: {
        ...current.home_variant_content,
        [variant]: {
          ...(current.home_variant_content?.[variant] || {}),
          [key]: value,
        },
      },
    }));
  }

  function syncContentBlocksObject(nextObject) {
    setForm((current) => ({
      ...current,
      content_blocks_object: nextObject,
    }));
  }

  function updateContentBlockSection(sectionKey, nextSectionValue) {
    setForm((current) => ({
      ...current,
      content_blocks_object: {
        ...current.content_blocks_object,
        [sectionKey]: nextSectionValue,
      },
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);

    try {
      const reasons = form.reasons
        .split(/\r?\n/)
        .map((item) => item.trim())
        .filter(Boolean);
      const testimonials = (
        Array.isArray(form.testimonials) ? form.testimonials : []
      )
        .map((item) => ({
          name: String(item?.name || "").trim(),
          text: String(item?.text || "").trim(),
        }))
        .filter((item) => item.name && item.text);

      const payload = await requestJson("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({
          site_name: form.site_name,
          home_variant: form.home_variant,
          home_variant_content: form.home_variant_content,
          hero_badge: form.hero_badge,
          hero_title: form.hero_title,
          hero_description: form.hero_description,
          whatsapp_phone: form.whatsapp_phone,
          contact_email: form.contact_email,
          main_address: form.main_address,
          opening_hours: form.opening_hours,
          reasons,
          testimonials,
          content_blocks: form.content_blocks_object,
          og_image: form.og_image,
        }),
      });

      setSettings(payload);
      syncContentBlocksObject(payload.content_blocks || {});
      setForm((current) => ({
        ...current,
        home_variant_content: buildInitialVariantContent(payload),
        reasons: formatReasons(payload.reasons),
        testimonials: Array.isArray(payload.testimonials)
          ? payload.testimonials
          : [],
      }));
      toast("Pengaturan situs berhasil diperbarui.");
    } catch (error) {
      toast(error.message || "Gagal menyimpan pengaturan.", "error");
    } finally {
      setSaving(false);
    }
  }

  const variantMeta = getHomeVariantMeta(form.home_variant);
  const previewSettings = {
    ...settings,
    home_variant: form.home_variant,
    home_variant_content: form.home_variant_content,
    hero_badge: form.hero_badge,
    hero_title: form.hero_title,
    hero_description: form.hero_description,
    whatsapp_phone: form.whatsapp_phone,
    main_address: form.main_address,
  };
  const previewHero = resolveHomeHeroContent(
    previewSettings,
    form.home_variant,
  );
  const activeTabMeta =
    SETTINGS_TABS.find((tab) => tab.id === activeTab) || SETTINGS_TABS[0];
  const activeAdvancedMeta =
    ADVANCED_SECTION_CONFIGS.find(
      (section) => section.key === activeAdvancedSection,
    ) || ADVANCED_SECTION_CONFIGS[0];

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <div className="mb-3 px-1">
          <h6 className="text-sm font-semibold text-dark">Pengaturan situs</h6>
        </div>

        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-200 px-4 py-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-semibold text-dark">
                {activeTabMeta.label}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {activeTabMeta.description}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-600 md:block">
                Tab aktif:{" "}
                <span className="font-bold text-dark">
                  {activeTabMeta.label}
                </span>
              </div>
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-primary px-5 py-2 text-sm font-bold text-dark transition-colors hover:bg-primary-hover disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : "Simpan pengaturan"}
              </button>
            </div>
          </div>

          <div className="border-b border-gray-200 bg-white px-4 py-3">
            <div className="flex gap-2 overflow-x-auto">
              {SETTINGS_TABS.map((tab) => (
                <TabButton
                  key={tab.id}
                  tab={tab}
                  active={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                />
              ))}
            </div>
          </div>

          <div className="grid gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3 md:grid-cols-3">
            <div className="rounded-md border border-gray-200 bg-white px-4 py-3 text-sm">
              <p className="font-bold text-gray-500">Nama situs</p>
              <p className="mt-1 text-dark">{form.site_name}</p>
            </div>
            <div className="rounded-md border border-gray-200 bg-white px-4 py-3 text-sm">
              <p className="font-bold text-gray-500">Varian aktif</p>
              <p className="mt-1 text-dark">{variantMeta.label}</p>
            </div>
            <div className="rounded-md border border-gray-200 bg-white px-4 py-3 text-sm">
              <p className="font-bold text-gray-500">WhatsApp</p>
              <p className="mt-1 text-dark">
                {form.whatsapp_phone || "Belum diisi"}
              </p>
            </div>
          </div>

          <section className="p-4 md:p-5">
            {activeTab === "general" ? (
              <div>
                <div className="mb-5">
                  <p className="text-sm font-semibold text-primary">Umum</p>
                  <h3 className="mt-1 text-xl font-black text-dark">
                    Identitas bisnis dan aset global
                  </h3>
                </div>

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
                      OG image
                    </label>
                    <input
                      value={form.og_image}
                      onChange={(event) =>
                        updateField("og_image", event.target.value)
                      }
                      className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                      placeholder="/storage/og/default.jpg"
                    />
                  </div>
                </div>
              </div>
            ) : null}

            {activeTab === "homepage" ? (
              <div className="space-y-5">
                <div>
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-primary">
                      Homepage
                    </p>
                    <h3 className="mt-1 text-xl font-black text-dark">
                      Pilih layout dan kontrol hero per varian
                    </h3>
                  </div>

                  <div className="mb-5 flex gap-2 overflow-x-auto rounded-md border border-gray-200 bg-gray-50 p-2">
                    {HOMEPAGE_EDITOR_SECTIONS.map((section) => (
                      <SubTabButton
                        key={section.id}
                        label={section.label}
                        active={activeHomepageSection === section.id}
                        onClick={() => setActiveHomepageSection(section.id)}
                      />
                    ))}
                  </div>

                  {activeHomepageSection === "layout" ? (
                    <div className="space-y-5">
                      <div className="grid gap-4 md:grid-cols-3">
                        {HOME_VARIANT_OPTIONS.map((option) => (
                          <VariantMiniPreview
                            key={option.value}
                            option={option}
                            active={form.home_variant === option.value}
                            onSelect={() =>
                              updateField("home_variant", option.value)
                            }
                            content={form.home_variant_content[option.value]}
                          />
                        ))}
                      </div>

                      <div className="rounded-lg border border-gray-200 bg-white p-4">
                        <div className="mb-4">
                          <p className="text-sm font-semibold text-primary">
                            Preview cabang di homepage
                          </p>
                          <p className="mt-1 text-sm text-gray-500">
                            Batasi jumlah cabang yang tampil di homepage agar
                            layout tetap rapi meski jumlah cabang terus
                            bertambah.
                          </p>
                        </div>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div>
                            <label className="mb-1 block text-sm font-bold text-gray-600">
                              Jumlah cabang tampil di home
                            </label>
                            <input
                              type="number"
                              min="1"
                              step="1"
                              value={
                                form.content_blocks_object.home
                                  ?.branch_preview_limit ?? 4
                              }
                              onChange={(event) =>
                                updateContentBlockSection("home", {
                                  ...(form.content_blocks_object.home || {}),
                                  branch_preview_limit: event.target.value,
                                })
                              }
                              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                            />
                          </div>

                          <div>
                            <label className="mb-1 block text-sm font-bold text-gray-600">
                              Label tombol lihat semua cabang
                            </label>
                            <input
                              value={
                                form.content_blocks_object.home
                                  ?.branch_preview_button_label || ""
                              }
                              onChange={(event) =>
                                updateContentBlockSection("home", {
                                  ...(form.content_blocks_object.home || {}),
                                  branch_preview_button_label:
                                    event.target.value,
                                })
                              }
                              className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ) : null}

                  {activeHomepageSection === "defaultHero" ? (
                    <div>
                      <div className="mb-5 grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-sm font-bold text-gray-600">
                            Varian homepage
                          </label>
                          <select
                            value={form.home_variant}
                            onChange={(event) =>
                              updateField("home_variant", event.target.value)
                            }
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                          >
                            {HOME_VARIANT_OPTIONS.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label} - {option.description}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="rounded-md border border-gray-200 bg-gray-50 p-4 text-sm text-gray-600">
                          Dipakai sebagai fallback jika hero khusus per varian
                          belum diisi.
                        </div>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div>
                          <label className="mb-1 block text-sm font-bold text-gray-600">
                            Hero default badge
                          </label>
                          <input
                            value={form.hero_badge}
                            onChange={(event) =>
                              updateField("hero_badge", event.target.value)
                            }
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-sm font-bold text-gray-600">
                            Hero default title
                          </label>
                          <input
                            value={form.hero_title}
                            onChange={(event) =>
                              updateField("hero_title", event.target.value)
                            }
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                          />
                        </div>
                      </div>

                      <div className="mt-4">
                        <label className="mb-1 block text-sm font-bold text-gray-600">
                          Hero default description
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

                      <div className="mt-5 rounded-md border border-gray-200 bg-slate-800 p-5 text-white">
                        <span className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-primary">
                          {previewHero.hero_badge}
                        </span>
                        <h3 className="mt-4 text-2xl font-black leading-tight">
                          {previewHero.hero_title}
                        </h3>
                        <p className="mt-3 text-sm text-gray-300">
                          {previewHero.hero_description}
                        </p>
                      </div>
                    </div>
                  ) : null}

                  {activeHomepageSection === "variantHero" ? (
                    <div>
                      <div className="mb-5 flex items-center justify-between gap-4">
                        <div>
                          <p className="text-sm font-semibold text-primary">
                            Hero per varian
                          </p>
                          <h3 className="mt-1 text-xl font-black text-dark">
                            Badge, title, dan description tiap home
                          </h3>
                        </div>
                        <span className="rounded-md bg-primary px-3 py-1 text-xs font-bold text-dark">
                          {variantMeta.label} aktif
                        </span>
                      </div>

                      <div className="space-y-4">
                        {HOME_VARIANT_OPTIONS.map((option) => {
                          const content =
                            form.home_variant_content[option.value];

                          return (
                            <div
                              key={option.value}
                              className="rounded-md border border-gray-200 bg-gray-50 p-4"
                            >
                              <div className="mb-4 flex items-center justify-between gap-3">
                                <div>
                                  <p className="font-black text-dark">
                                    {option.label}
                                  </p>
                                  <p className="text-sm text-gray-500">
                                    {option.description}
                                  </p>
                                </div>
                                {form.home_variant === option.value ? (
                                  <span className="rounded-md bg-primary px-3 py-1 text-xs font-bold text-dark">
                                    Digunakan sekarang
                                  </span>
                                ) : null}
                              </div>

                              <div className="grid gap-4">
                                <div>
                                  <label className="mb-1 block text-sm font-bold text-gray-600">
                                    Badge
                                  </label>
                                  <input
                                    value={content.hero_badge}
                                    onChange={(event) =>
                                      updateVariantContent(
                                        option.value,
                                        "hero_badge",
                                        event.target.value,
                                      )
                                    }
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-primary"
                                  />
                                </div>

                                <div>
                                  <label className="mb-1 block text-sm font-bold text-gray-600">
                                    Title
                                  </label>
                                  <input
                                    value={content.hero_title}
                                    onChange={(event) =>
                                      updateVariantContent(
                                        option.value,
                                        "hero_title",
                                        event.target.value,
                                      )
                                    }
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-primary"
                                  />
                                </div>

                                <div>
                                  <label className="mb-1 block text-sm font-bold text-gray-600">
                                    Description
                                  </label>
                                  <textarea
                                    value={content.hero_description}
                                    onChange={(event) =>
                                      updateVariantContent(
                                        option.value,
                                        "hero_description",
                                        event.target.value,
                                      )
                                    }
                                    rows={3}
                                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-primary"
                                  />
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}

            {activeTab === "contact" ? (
              <div className="rounded-lg border border-gray-200 bg-white p-5">
                <div className="mb-5">
                  <p className="text-sm font-semibold text-primary">Kontak</p>
                  <h3 className="mt-1 text-xl font-black text-dark">
                    Info utama yang tampil di berbagai halaman publik
                  </h3>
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

                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-sm font-bold text-gray-600">
                      Alamat utama
                    </label>
                    <textarea
                      value={form.main_address}
                      onChange={(event) =>
                        updateField("main_address", event.target.value)
                      }
                      rows={4}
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

                <div className="mt-4">
                  <label className="mb-1 block text-sm font-bold text-gray-600">
                    Alasan pelanggan menghubungi
                  </label>
                  <textarea
                    value={form.reasons}
                    onChange={(event) =>
                      updateField("reasons", event.target.value)
                    }
                    rows={6}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
                    placeholder="Satu alasan per baris"
                  />
                </div>
              </div>
            ) : null}

            {activeTab === "header" ? (
              <ContentBlockSectionEditor
                title="Header"
                description="Kelola label tombol kontak dan struktur navigasi header publik per field."
                value={form.content_blocks_object.header || {}}
                templateValue={initialContentBlocks.header || {}}
                onChange={(value) => updateContentBlockSection("header", value)}
              />
            ) : null}

            {activeTab === "footer" ? (
              <ContentBlockSectionEditor
                title="Footer"
                description="Atur deskripsi footer, quick services, label kontak, dan copyright per field."
                value={form.content_blocks_object.footer || {}}
                templateValue={initialContentBlocks.footer || {}}
                onChange={(value) => updateContentBlockSection("footer", value)}
              />
            ) : null}

            {activeTab === "blog" ? (
              <div>
                <div className="mb-4 flex gap-2 overflow-x-auto rounded-md border border-gray-200 bg-gray-50 p-2">
                  {BLOG_EDITOR_SECTIONS.map((section) => (
                    <SubTabButton
                      key={section.id}
                      label={section.label}
                      active={activeBlogSection === section.id}
                      onClick={() => setActiveBlogSection(section.id)}
                    />
                  ))}
                </div>

                {activeBlogSection === "metadata" ? (
                  <ContentBlockSectionEditor
                    title="Metadata"
                    description="Atur title dan description default untuk SEO seluruh situs, termasuk title page blog dan taxonomy archive."
                    value={form.content_blocks_object.metadata || {}}
                    templateValue={initialContentBlocks.metadata || {}}
                    onChange={(value) =>
                      updateContentBlockSection("metadata", value)
                    }
                  />
                ) : null}

                {activeBlogSection === "blogPage" ? (
                  <ContentBlockSectionEditor
                    title="Blog Page"
                    description="Label filter, mode taxonomy, pagination, dan teks bantu halaman blog publik per field."
                    value={form.content_blocks_object.blog_page || {}}
                    templateValue={initialContentBlocks.blog_page || {}}
                    onChange={(value) =>
                      updateContentBlockSection("blog_page", value)
                    }
                  />
                ) : null}
              </div>
            ) : null}

            {activeTab === "testimonials" ? (
              <TestimonialsEditor
                value={form.testimonials}
                onChange={(value) => updateField("testimonials", value)}
              />
            ) : null}

            {activeTab === "advanced" ? (
              <div>
                <div className="mb-4 rounded-md border border-gray-200 bg-gray-50 p-4">
                  <p className="text-sm font-semibold text-primary">
                    Advanced structured editor
                  </p>
                  <h3 className="mt-1 text-lg font-black text-dark">
                    Kelola section lanjutan tanpa JSON mentah
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    Semua section yang sebelumnya digabung dalam satu textarea
                    kini dipisah menjadi field individual agar lebih aman
                    diedit.
                  </p>
                </div>

                <div className="mb-4 flex gap-2 overflow-x-auto rounded-md border border-gray-200 bg-gray-50 p-2">
                  {ADVANCED_SECTION_CONFIGS.map((section) => (
                    <SubTabButton
                      key={section.key}
                      label={section.title}
                      active={activeAdvancedSection === section.key}
                      onClick={() => setActiveAdvancedSection(section.key)}
                    />
                  ))}
                </div>

                <ContentBlockSectionEditor
                  title={activeAdvancedMeta.title}
                  description={activeAdvancedMeta.description}
                  value={
                    form.content_blocks_object[activeAdvancedMeta.key] || {}
                  }
                  templateValue={
                    initialContentBlocks[activeAdvancedMeta.key] || {}
                  }
                  onChange={(value) =>
                    updateContentBlockSection(activeAdvancedMeta.key, value)
                  }
                />
              </div>
            ) : null}
          </section>
        </div>
      </div>
    </form>
  );
}
