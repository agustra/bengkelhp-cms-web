import { getPosts, getServices, getSiteSettings } from "@/lib/api";
import {
  exampleApiPayloads,
  laravelControllerBlueprint,
  laravelEndpointContracts,
  legacyApiMappings,
  migrationPhases,
} from "@/lib/laravelApiBlueprint";

export const metadata = {
  title: "Migrasi Legacy | BENGKEL HP",
};

export default async function AdminMigrationPage() {
  const [posts, services, siteSettings] = await Promise.all([
    getPosts(),
    getServices(),
    getSiteSettings(),
  ]);

  const entities = [
    {
      title: "Artikel, kategori, dan tag",
      count: posts.length,
      notes: [
        "slug harus tetap",
        "meta title & description ikut",
        "tanggal publish dipertahankan",
      ],
    },
    {
      title: "Layanan inti",
      count: services.length,
      notes: [
        "URL layanan lama dipetakan",
        "konten tidak ditulis ulang",
        "internal link dijaga",
      ],
    },
    {
      title: "Cabang dan maps",
      count: siteSettings.branches?.length || 0,
      notes: [
        "alamat, WA, dan peta",
        "landing page lokal",
        "trust signal lokal",
      ],
    },
  ];

  const seoRules = [
    "Gunakan dump database lama sebagai sumber utama, bukan input manual ulang.",
    "Pertahankan slug, struktur URL, publish_date, dan metadata yang sudah ranking.",
    "Impor halaman penting terlebih dahulu: homepage, layanan inti, artikel pilar, kontak, cabang.",
    "Siapkan tabel redirect hanya jika ada URL yang benar-benar harus berubah.",
    "Lakukan parity check title, meta description, OG image, dan schema sebelum go live.",
  ];

  const migrationOrder = migrationPhases;
  const apiMappings = legacyApiMappings;

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <p className="text-sm font-semibold text-primary">
          Migrasi data legacy
        </p>
        <h1 className="mt-2 text-3xl font-black text-dark md:text-4xl">
          Pindahkan isi database lama agar SEO tetap aman
        </h1>
        <p className="mt-3 max-w-3xl text-gray-600">
          Ini jalur yang paling aman. Konten dari sistem lama dipakai sebagai
          sumber utama lalu dipindahkan ke struktur Laravel API baru, sehingga
          ranking yang sudah kuat tidak terganggu oleh penulisan ulang yang
          tidak perlu.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {entities.map((entity) => (
          <div
            key={entity.title}
            className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-gray-500">Target migrasi</p>
            <h2 className="mt-2 text-xl font-bold text-dark">{entity.title}</h2>
            <p className="mt-2 text-3xl font-black text-dark">{entity.count}</p>
            <ul className="mt-3 space-y-1 text-sm text-gray-600">
              {entity.notes.map((note) => (
                <li key={note}>• {note}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-bold text-dark">
          Mapping konkret legacy ke API
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {apiMappings.map((item) => (
            <div key={item.legacy} className="rounded-2xl bg-gray-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-primary">
                {item.legacy}
              </p>
              <p className="mt-2 font-bold text-dark">{item.target}</p>
              <p className="mt-2 text-sm text-gray-600">
                Endpoint: {item.endpoint}
              </p>
              <p className="mt-2 text-sm text-gray-600">
                Jaga: {item.preserve}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-bold text-dark">
          Kontrak endpoint Laravel
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {laravelEndpointContracts.map((item) => (
            <div
              key={`${item.method}-${item.path}`}
              className="rounded-2xl bg-gray-50 p-4"
            >
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-dark px-2.5 py-1 text-xs font-bold text-white">
                  {item.method}
                </span>
                <span className="text-sm font-bold text-dark">{item.path}</span>
              </div>
              <p className="mt-2 text-sm text-gray-600">{item.purpose}</p>
              <p className="mt-3 text-xs font-semibold text-gray-500">
                Field penting: {item.fields.join(", ")}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-xl font-bold text-dark">Contoh payload JSON</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="overflow-hidden rounded-2xl bg-dark p-4 text-xs text-gray-200">
            <p className="mb-2 font-bold text-primary">GET /api/posts</p>
            <pre className="overflow-x-auto whitespace-pre-wrap">
              {JSON.stringify(exampleApiPayloads.posts, null, 2)}
            </pre>
          </div>
          <div className="overflow-hidden rounded-2xl bg-dark p-4 text-xs text-gray-200">
            <p className="mb-2 font-bold text-primary">
              GET /api/settings/public
            </p>
            <pre className="overflow-x-auto whitespace-pre-wrap">
              {JSON.stringify(exampleApiPayloads.settings, null, 2)}
            </pre>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-bold text-dark">
            Draft controller Laravel
          </h2>
          <div className="mt-4 space-y-3 text-sm text-gray-700">
            {laravelControllerBlueprint.map((item) => (
              <div key={item.name} className="rounded-2xl bg-gray-50 p-4">
                <p className="font-bold text-dark">{item.name}</p>
                <p className="mt-1 text-gray-600">{item.methods.join(" • ")}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-xl font-bold text-dark">
            Aturan SEO yang wajib dijaga
          </h2>
          <ul className="mt-4 space-y-3 text-sm text-gray-700">
            {seoRules.map((rule) => (
              <li key={rule} className="flex items-start gap-2">
                <span className="mt-0.5 font-bold text-primary">•</span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-primary/20 bg-primary/10 p-5 shadow-sm">
          <h2 className="text-xl font-bold text-dark">
            Urutan kerja yang disarankan
          </h2>
          <ol className="mt-4 space-y-3 text-sm text-gray-700">
            {migrationOrder.map((step, index) => (
              <li key={step} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-primary font-bold text-dark">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}
