"use client";

import { useState } from "react";
import { toast } from "@/components/Toast";

const TABS = [
  { id: "carousel", label: "Carousel" },
  { id: "about", label: "About" },
  { id: "stats", label: "Stats" },
  { id: "services", label: "Layanan" },
  { id: "team", label: "Tim" },
  { id: "location", label: "Lokasi" },
  { id: "faq", label: "FAQ" },
  { id: "testimonials", label: "Testimoni" },
  { id: "blog", label: "Blog" },
];

function redirectToLogin() {
  const next = encodeURIComponent(`${window.location.pathname}${window.location.search}`);
  window.location.href = `/login?next=${next}`;
}

async function requestJson(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {}),
    },
  });
  const payload = await res.json().catch(() => ({}));
  if (res.status === 401) { redirectToLogin(); throw new Error(""); }
  if (!res.ok) throw new Error(payload?.message || "Permintaan gagal.");
  return payload;
}

function Field({ label, value, onChange, textarea, placeholder, type = "text" }) {
  return (
    <div>
      <label className="mb-1 block text-sm font-bold text-gray-600">{label}</label>
      {textarea ? (
        <textarea
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          rows={4}
          placeholder={placeholder}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
        />
      ) : (
        <input
          type={type}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-primary"
        />
      )}
    </div>
  );
}

function SectionHeader({ badge, title }) {
  return (
    <div className="mb-5">
      <p className="text-sm font-semibold text-primary">{badge}</p>
      <h3 className="mt-1 text-xl font-black text-dark">{title}</h3>
    </div>
  );
}

// ── Carousel ──────────────────────────────────────────────────────────────────
function CarouselTab({ home, onChange }) {
  const items = Array.isArray(home.carousel_items) ? home.carousel_items : [];

  function updateItem(index, key, value) {
    const next = items.map((item, i) => i === index ? { ...item, [key]: value } : item);
    onChange({ ...home, carousel_items: next });
  }

  function addItem() {
    onChange({ ...home, carousel_items: [...items, { title: "", subtitle: "", href: "", image: "", button_label: "Baca selengkapnya" }] });
  }

  function removeItem(index) {
    onChange({ ...home, carousel_items: items.filter((_, i) => i !== index) });
  }

  return (
    <div className="space-y-4">
      <SectionHeader badge="Carousel" title="Kelola slide carousel homepage" />
      {items.map((item, index) => (
        <div key={index} className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-bold text-dark">Slide #{index + 1}</p>
            <button type="button" onClick={() => removeItem(index)} className="rounded-lg border border-red-200 px-3 py-1 text-xs font-bold text-red-500">Hapus</button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Judul" value={item.title} onChange={(v) => updateItem(index, "title", v)} />
            <Field label="Subtitle" value={item.subtitle} onChange={(v) => updateItem(index, "subtitle", v)} />
            <Field label="URL halaman (href)" value={item.href} onChange={(v) => updateItem(index, "href", v)} placeholder="/blog/slug" />
            <Field label="Label tombol" value={item.button_label} onChange={(v) => updateItem(index, "button_label", v)} />
            <div className="md:col-span-2">
              <Field label="URL gambar" value={item.image} onChange={(v) => updateItem(index, "image", v)} placeholder="https://..." />
              {item.image ? <img src={item.image} alt={item.title} className="mt-2 h-32 w-full rounded-lg object-cover" /> : null}
            </div>
          </div>
        </div>
      ))}
      <button type="button" onClick={addItem} className="rounded-xl border-2 border-dashed border-gray-300 px-5 py-3 text-sm font-bold text-gray-500 hover:border-primary hover:text-primary w-full">
        + Tambah slide
      </button>
    </div>
  );
}

// ── About ─────────────────────────────────────────────────────────────────────
function AboutTab({ home, onChange }) {
  return (
    <div className="space-y-4">
      <SectionHeader badge="About" title="Konten section tentang kami" />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Badge" value={home.about_badge} onChange={(v) => onChange({ ...home, about_badge: v })} />
        <Field label="Judul utama" value={home.about_title} onChange={(v) => onChange({ ...home, about_title: v })} />
        <Field label="Judul alternatif" value={home.about_title_alt} onChange={(v) => onChange({ ...home, about_title_alt: v })} />
      </div>
      <Field label="Deskripsi 1" value={home.about_description_1 || home.about_description} textarea onChange={(v) => onChange({ ...home, about_description_1: v, about_description: v })} />
      <Field label="Deskripsi 2" value={home.about_description_2} textarea onChange={(v) => onChange({ ...home, about_description_2: v })} />
      <Field label="Deskripsi 3" value={home.about_description_3} textarea onChange={(v) => onChange({ ...home, about_description_3: v })} />
    </div>
  );
}

// ── Stats ─────────────────────────────────────────────────────────────────────
function StatsTab({ home, onChange }) {
  const items = Array.isArray(home.stats) ? home.stats : [];

  function updateItem(index, key, value) {
    const next = items.map((item, i) => i === index ? { ...item, [key]: value } : item);
    onChange({ ...home, stats: next });
  }

  function addItem() {
    onChange({ ...home, stats: [...items, { value: "", label: "" }] });
  }

  function removeItem(index) {
    onChange({ ...home, stats: items.filter((_, i) => i !== index) });
  }

  return (
    <div className="space-y-4">
      <SectionHeader badge="Stats" title="Highlight statistik / keunggulan" />
      {items.map((item, index) => (
        <div key={index} className="rounded-xl border border-gray-200 bg-gray-50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-bold text-dark">Item #{index + 1}</p>
            <button type="button" onClick={() => removeItem(index)} className="rounded-lg border border-red-200 px-3 py-1 text-xs font-bold text-red-500">Hapus</button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Nilai / Judul" value={item.value} onChange={(v) => updateItem(index, "value", v)} placeholder="Teknisi Terampil" />
            <Field label="Deskripsi" value={item.label} onChange={(v) => updateItem(index, "label", v)} placeholder="Teknisi kami ahli..." />
          </div>
        </div>
      ))}
      <button type="button" onClick={addItem} className="rounded-xl border-2 border-dashed border-gray-300 px-5 py-3 text-sm font-bold text-gray-500 hover:border-primary hover:text-primary w-full">
        + Tambah item
      </button>
    </div>
  );
}

// ── Services ──────────────────────────────────────────────────────────────────
function ServicesTab({ home, onChange }) {
  return (
    <div className="space-y-4">
      <SectionHeader badge="Layanan" title="Label section layanan di homepage" />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Badge" value={home.services_badge} onChange={(v) => onChange({ ...home, services_badge: v })} />
        <Field label="Judul" value={home.services_title} onChange={(v) => onChange({ ...home, services_title: v })} />
      </div>
    </div>
  );
}

// ── Team ──────────────────────────────────────────────────────────────────────
function TeamTab({ home, onChange }) {
  const members = Array.isArray(home.team_members) ? home.team_members : [];

  function updateMember(index, key, value) {
    const next = members.map((m, i) => i === index ? { ...m, [key]: value } : m);
    onChange({ ...home, team_members: next });
  }

  function addMember() {
    onChange({ ...home, team_members: [...members, { name: "", role: "", image: "", icon: "👨‍🔧" }] });
  }

  function removeMember(index) {
    onChange({ ...home, team_members: members.filter((_, i) => i !== index) });
  }

  return (
    <div className="space-y-4">
      <SectionHeader badge="Tim" title="Anggota tim yang tampil di homepage" />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Badge section" value={home.team_badge} onChange={(v) => onChange({ ...home, team_badge: v })} />
        <Field label="Judul section" value={home.team_title} onChange={(v) => onChange({ ...home, team_title: v })} />
      </div>
      <div className="space-y-3">
        {members.map((member, index) => (
          <div key={index} className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-bold text-dark">Anggota #{index + 1}</p>
              <button type="button" onClick={() => removeMember(index)} className="rounded-lg border border-red-200 px-3 py-1 text-xs font-bold text-red-500">Hapus</button>
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <Field label="Nama" value={member.name} onChange={(v) => updateMember(index, "name", v)} />
              <Field label="Jabatan / Role" value={member.role} onChange={(v) => updateMember(index, "role", v)} />
              <div className="md:col-span-2">
                <Field label="URL foto" value={member.image} onChange={(v) => updateMember(index, "image", v)} placeholder="https://..." />
                {member.image ? <img src={member.image} alt={member.name} className="mt-2 h-24 w-24 rounded-full object-cover" /> : null}
              </div>
            </div>
          </div>
        ))}
        <button type="button" onClick={addMember} className="rounded-xl border-2 border-dashed border-gray-300 px-5 py-3 text-sm font-bold text-gray-500 hover:border-primary hover:text-primary w-full">
          + Tambah anggota
        </button>
      </div>
    </div>
  );
}

// ── Location ──────────────────────────────────────────────────────────────────
function LocationTab({ home, onChange }) {
  return (
    <div className="space-y-4">
      <SectionHeader badge="Lokasi" title="Label section peta cabang di homepage" />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Badge" value={home.location_badge} onChange={(v) => onChange({ ...home, location_badge: v })} />
        <Field label="Judul" value={home.location_title} onChange={(v) => onChange({ ...home, location_title: v })} />
        <Field label="Label tombol peta" value={home.branch_map_label} onChange={(v) => onChange({ ...home, branch_map_label: v })} />
        <Field label="Label tombol WhatsApp" value={home.branch_whatsapp_label} onChange={(v) => onChange({ ...home, branch_whatsapp_label: v })} />
      </div>
    </div>
  );
}

// ── FAQ ───────────────────────────────────────────────────────────────────────
function FaqTab({ home, onChange }) {
  const items = Array.isArray(home.faq_items) ? home.faq_items : [];

  function updateItem(index, key, value) {
    const next = items.map((item, i) => i === index ? { ...item, [key]: value } : item);
    onChange({ ...home, faq_items: next });
  }

  function addItem() {
    onChange({ ...home, faq_items: [...items, { question: "", answer: "" }] });
  }

  function removeItem(index) {
    onChange({ ...home, faq_items: items.filter((_, i) => i !== index) });
  }

  return (
    <div className="space-y-4">
      <SectionHeader badge="FAQ" title="Pertanyaan yang sering diajukan (maks. 10)" />
      <p className="text-sm text-gray-500">5 item pertama tampil di kolom kiri, 5 berikutnya di kolom kanan.</p>
      {items.map((item, index) => (
        <div key={index} className={`rounded-xl border p-4 ${index < 5 ? "border-blue-200 bg-blue-50" : "border-orange-200 bg-orange-50"}`}>
          <div className="mb-3 flex items-center justify-between">
            <p className="font-bold text-dark">
              {index < 5 ? "Kolom kiri" : "Kolom kanan"} #{index + 1}
            </p>
            <button type="button" onClick={() => removeItem(index)} className="rounded-lg border border-red-200 bg-white px-3 py-1 text-xs font-bold text-red-500">Hapus</button>
          </div>
          <div className="space-y-3">
            <Field label="Pertanyaan" value={item.question} onChange={(v) => updateItem(index, "question", v)} />
            <Field label="Jawaban" value={item.answer} textarea onChange={(v) => updateItem(index, "answer", v)} />
          </div>
        </div>
      ))}
      {items.length < 10 ? (
        <button type="button" onClick={addItem} className="rounded-xl border-2 border-dashed border-gray-300 px-5 py-3 text-sm font-bold text-gray-500 hover:border-primary hover:text-primary w-full">
          + Tambah pertanyaan ({items.length}/10)
        </button>
      ) : (
        <p className="text-center text-sm text-gray-400">Maksimal 10 pertanyaan tercapai.</p>
      )}
    </div>
  );
}

// ── Testimonials ──────────────────────────────────────────────────────────────
function TestimonialsTab({ home, onChange }) {
  return (
    <div className="space-y-4">
      <SectionHeader badge="Testimoni" title="Label section testimoni di homepage" />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Badge" value={home.testimonials_badge} onChange={(v) => onChange({ ...home, testimonials_badge: v })} />
        <Field label="Judul" value={home.testimonials_title} onChange={(v) => onChange({ ...home, testimonials_title: v })} />
      </div>
      <p className="text-sm text-gray-500">Untuk mengelola isi testimoni, gunakan menu <strong>Pengaturan → Testimoni</strong>.</p>
    </div>
  );
}

// ── Blog ──────────────────────────────────────────────────────────────────────
function BlogTab({ home, onChange }) {
  return (
    <div className="space-y-4">
      <SectionHeader badge="Blog" title="Label section blog terbaru di homepage" />
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Badge" value={home.blog_badge} onChange={(v) => onChange({ ...home, blog_badge: v })} />
        <Field label="Judul" value={home.blog_title} onChange={(v) => onChange({ ...home, blog_title: v })} />
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function AdminHomeManager({ initialSettings }) {
  const initialHome = initialSettings?.content_blocks?.home || {};
  const [home, setHome] = useState(initialHome);
  const [activeTab, setActiveTab] = useState("carousel");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await requestJson("/api/admin/settings", {
        method: "PUT",
        body: JSON.stringify({
          content_blocks: {
            ...(initialSettings?.content_blocks || {}),
            home,
          },
        }),
      });
      toast("Pengaturan home berhasil disimpan.");
    } catch (error) {
      toast(error.message || "Gagal menyimpan.", "error");
    } finally {
      setSaving(false);
    }
  }

  const activeTabMeta = TABS.find((t) => t.id === activeTab);

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div>
          <p className="text-sm font-semibold text-primary">Halaman Home</p>
          <h2 className="mt-1 text-2xl font-black text-dark">Pengaturan per section</h2>
          <p className="mt-1 text-sm text-gray-500">Tab aktif: <strong>{activeTabMeta?.label}</strong></p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="rounded-full bg-primary px-6 py-3 font-bold text-dark transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {saving ? "Menyimpan..." : "Simpan"}
        </button>
      </div>

      {/* Tabs */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="flex gap-1 overflow-x-auto border-b border-gray-200 p-3">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
                activeTab === tab.id
                  ? "bg-primary text-dark shadow-sm"
                  : "text-gray-500 hover:bg-gray-100 hover:text-dark"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {activeTab === "carousel" && <CarouselTab home={home} onChange={setHome} />}
          {activeTab === "about" && <AboutTab home={home} onChange={setHome} />}
          {activeTab === "stats" && <StatsTab home={home} onChange={setHome} />}
          {activeTab === "services" && <ServicesTab home={home} onChange={setHome} />}
          {activeTab === "team" && <TeamTab home={home} onChange={setHome} />}
          {activeTab === "location" && <LocationTab home={home} onChange={setHome} />}
          {activeTab === "faq" && <FaqTab home={home} onChange={setHome} />}
          {activeTab === "testimonials" && <TestimonialsTab home={home} onChange={setHome} />}
          {activeTab === "blog" && <BlogTab home={home} onChange={setHome} />}
        </div>
      </div>
    </div>
  );
}
