import Link from "next/link";
import {
  getCategories,
  getPosts,
  getServices,
  getSiteSettings,
  getTags,
} from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [posts, services, siteSettings, categories, tags] = await Promise.all([
    getPosts(),
    getServices(),
    getSiteSettings(),
    getCategories(),
    getTags(),
  ]);

  const categorizedPosts = posts.filter(
    (post) => (post.categories || []).length > 0,
  );
  const taggedPosts = posts.filter((post) => (post.tags || []).length > 0);
  const fullyClassifiedPosts = posts.filter(
    (post) =>
      (post.categories || []).length > 0 && (post.tags || []).length > 0,
  );
  const uncategorizedPosts = posts.filter(
    (post) => (post.categories || []).length === 0,
  );
  const untaggedPosts = posts.filter((post) => (post.tags || []).length === 0);
  const topCategories = [...categories]
    .sort((left, right) => right.posts_count - left.posts_count)
    .slice(0, 3);
  const topTags = [...tags]
    .sort((left, right) => right.posts_count - left.posts_count)
    .slice(0, 4);

  const stats = [
    { label: "Artikel", value: posts.length, note: "modul konten & SEO" },
    { label: "Layanan", value: services.length, note: "service utama bisnis" },
    {
      label: "Kategori",
      value: categories.length,
      note: "struktur topik artikel",
    },
    { label: "Tag", value: tags.length, note: "label detail pembahasan" },
    {
      label: "Cabang",
      value: siteSettings.branches?.length || 0,
      note: "cabang & peta",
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
      href: "/admin/taxonomies",
      title: "Kategori & Tag",
      description:
        "Saat ini taxonomy dikelola dari modul artikel. Dashboard ini membantu melihat apakah klasifikasi konten sudah rapi.",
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

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-sm font-semibold text-primary">
                Kesehatan taxonomy
              </p>
              <h2 className="mt-1 text-2xl font-black text-dark">
                Seberapa rapi klasifikasi artikel blog
              </h2>
            </div>
            <Link
              href="/admin/posts"
              className="text-sm font-bold text-primary hover:underline"
            >
              Rapikan dari modul artikel
            </Link>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Artikel berkategori</p>
              <p className="mt-2 text-3xl font-black text-dark">
                {categorizedPosts.length}
              </p>
              <p className="mt-1 text-sm text-gray-600">
                Sudah punya minimal satu kategori.
              </p>
            </div>
            <div className="rounded-2xl bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Artikel bertag</p>
              <p className="mt-2 text-3xl font-black text-dark">
                {taggedPosts.length}
              </p>
              <p className="mt-1 text-sm text-gray-600">
                Sudah punya minimal satu tag.
              </p>
            </div>
            <div className="rounded-2xl bg-primary/10 p-4">
              <p className="text-sm text-gray-700">Artikel lengkap</p>
              <p className="mt-2 text-3xl font-black text-dark">
                {fullyClassifiedPosts.length}
              </p>
              <p className="mt-1 text-sm text-gray-700">
                Punya kategori dan tag sekaligus.
              </p>
            </div>
            <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
              <p className="text-sm text-red-500">Tanpa kategori</p>
              <p className="mt-2 text-3xl font-black text-dark">
                {uncategorizedPosts.length}
              </p>
              <p className="mt-1 text-sm text-gray-600">
                Perlu diberi topik utama.
              </p>
            </div>
            <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4">
              <p className="text-sm text-amber-600">Tanpa tag</p>
              <p className="mt-2 text-3xl font-black text-dark">
                {untaggedPosts.length}
              </p>
              <p className="mt-1 text-sm text-gray-600">
                Masih bisa diperkaya detail topiknya.
              </p>
            </div>
            <div className="rounded-2xl bg-dark p-4 text-white">
              <p className="text-sm text-primary">Cakupan taxonomy</p>
              <p className="mt-2 text-3xl font-black">
                {categories.length + tags.length}
              </p>
              <p className="mt-1 text-sm text-gray-300">
                Total node kategori dan tag yang sudah tersedia.
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-primary">
              Kategori teratas
            </p>
            <div className="mt-4 space-y-3">
              {topCategories.length > 0 ? (
                topCategories.map((item) => (
                  <div
                    key={`top-category-${item.slug}`}
                    className="flex items-center justify-between rounded-2xl bg-gray-50 px-4 py-3"
                  >
                    <div>
                      <p className="font-bold text-dark">{item.name}</p>
                      <p className="text-sm text-gray-500">
                        /blog/categories/{item.slug}
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-sm font-bold text-dark">
                      {item.posts_count}
                    </span>
                  </div>
                ))
              ) : (
                <p className="rounded-2xl bg-gray-50 px-4 py-4 text-sm text-gray-500">
                  Belum ada kategori aktif.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm">
            <p className="text-sm font-semibold text-primary">
              Tag yang paling sering dipakai
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {topTags.length > 0 ? (
                topTags.map((item) => (
                  <span
                    key={`top-tag-${item.slug}`}
                    className="rounded-full bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary"
                  >
                    #{item.name} · {item.posts_count}
                  </span>
                ))
              ) : (
                <p className="rounded-2xl bg-gray-50 px-4 py-4 text-sm text-gray-500">
                  Belum ada tag aktif.
                </p>
              )}
            </div>
          </div>
        </div>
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
