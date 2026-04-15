import Link from "next/link";
import { getPosts, getServices, getSiteSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [posts, services, siteSettings] = await Promise.all([
    getPosts(),
    getServices(),
    getSiteSettings(),
  ]);

  const stats = [
    { label: "Artikel", value: posts.length, note: "modul konten & SEO" },
    { label: "Layanan", value: services.length, note: "service utama bisnis" },
    {
      label: "Cabang",
      value: siteSettings.branches?.length || 0,
      note: "lokasi & maps",
    },
    {
      label: "Testimoni",
      value: siteSettings.testimonials?.length || 0,
      note: "trust signal homepage",
    },
  ];

  const modules = [
    {
      href: "/admin/posts",
      title: "Artikel",
      description:
        "Meniru modul post lama: judul, excerpt, status publikasi, dan metadata SEO.",
    },
    {
      href: "/admin/services",
      title: "Layanan",
      description:
        "Fokus pada katalog servis, detail konten, dan value proposition tiap layanan.",
    },
    {
      href: "/admin/branches",
      title: "Cabang & Peta",
      description:
        "Mengikuti pola map lama agar alamat, WA, dan arah ke cabang tetap mudah diatur.",
    },
    {
      href: "/admin/settings",
      title: "Pengaturan Situs",
      description:
        "Untuk homepage, kontak, hero, testimoni, dan identitas bisnis global.",
    },
    {
      href: "/admin/migration",
      title: "Migrasi Legacy",
      description:
        "Memindahkan isi database lama ke struktur baru tanpa mengganggu slug dan SEO.",
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <p className="text-sm font-semibold text-primary">Dashboard admin</p>
        <h1 className="mt-2 text-3xl font-black text-dark md:text-4xl">
          Next.js untuk panel, Laravel untuk API
        </h1>
        <p className="mt-3 max-w-3xl text-gray-600">
          Ini pola yang paling mirip sistem lama: dashboard ringkasan, modul
          artikel, modul layanan, cabang, dan pengaturan situs. Bedanya,
          sekarang tampilan admin kita bangun di Next.js agar lebih fleksibel.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            href="/admin/posts"
            className="rounded-full bg-primary px-5 py-2.5 font-bold text-dark transition-colors hover:bg-primary-hover"
          >
            Kelola artikel
          </Link>
          <Link
            href="/admin/settings"
            className="rounded-full border border-gray-300 px-5 py-2.5 font-bold text-dark transition-colors hover:border-primary"
          >
            Buka pengaturan situs
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">{item.label}</p>
            <p className="mt-2 text-3xl font-black text-dark">{item.value}</p>
            <p className="mt-1 text-sm text-gray-600">{item.note}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        {modules.map((module) => (
          <Link
            key={module.href}
            href={module.href}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
          >
            <h2 className="text-xl font-bold text-dark">{module.title}</h2>
            <p className="mt-2 text-gray-600">{module.description}</p>
            <span className="mt-4 inline-flex font-bold text-primary">
              Buka modul →
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}
