import Link from "next/link";
import {
  buildWhatsAppHref,
  getPosts,
  getServices,
  getSiteSettings,
} from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [normalizedServices, posts, siteSettings] = await Promise.all([
    getServices(),
    getPosts(),
    getSiteSettings(),
  ]);

  const featuredServices = normalizedServices.slice(0, 6);
  const latestPosts = posts.slice(0, 3);

  const highlights = [
    { value: "15+", label: "Tahun pengalaman" },
    { value: "4", label: "Titik layanan" },
    { value: "Fast", label: "Diagnosa awal" },
  ];

  const team = [
    { name: "Dani", role: "Kepala Cabang Neusu", icon: "👨‍🔧" },
    { name: "Kamarot", role: "Kepala Cabang Lampaseh", icon: "👨‍🔧" },
    { name: "Iskandar", role: "Kepala Cabang Keutapang", icon: "👨‍🔧" },
    { name: "Nadir", role: "Kepala Cabang Cot Mesjid", icon: "👨‍🔧" },
  ];

  const testimonials = siteSettings.testimonials || [];
  const branches = siteSettings.branches || [];

  return (
    <div className="flex flex-col gap-20 pb-20">
      <section className="relative overflow-hidden px-4 pt-10 sm:px-6 lg:px-8">
        <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-primary/15 via-transparent to-transparent" />
        <div className="absolute -top-10 right-0 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
        <div className="absolute left-0 top-24 h-56 w-56 rounded-full bg-sky-500/10 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="py-10 lg:py-20">
            <span className="inline-flex rounded-full border border-primary/30 bg-primary/15 px-4 py-1 text-sm font-semibold text-yellow-700 dark:text-primary">
              {siteSettings.hero_badge}
            </span>
            <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-dark dark:text-light sm:text-5xl lg:text-6xl">
              {siteSettings.hero_title}
            </h1>
            <p className="mt-5 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
              {siteSettings.hero_description}
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#services"
                className="rounded-full bg-primary px-7 py-3.5 text-center font-bold text-dark shadow-lg transition-all hover:bg-primary-hover hover:shadow-primary/30"
              >
                Lihat Layanan
              </a>
              <a
                href={buildWhatsAppHref(siteSettings.whatsapp_phone)}
                target="_blank"
                rel="noreferrer"
                className="rounded-full border border-gray-300 bg-white px-7 py-3.5 text-center font-bold text-dark transition-colors hover:border-primary dark:border-gray-700 dark:bg-dark-card dark:text-light"
              >
                Konsultasi via WhatsApp
              </a>
            </div>

            <div className="mt-8 grid max-w-xl grid-cols-3 gap-3">
              {highlights.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-gray-200 bg-white/90 p-4 text-center shadow-sm dark:border-gray-800 dark:bg-dark-card"
                >
                  <div className="text-2xl font-extrabold text-dark dark:text-light">
                    {item.value}
                  </div>
                  <div className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    {item.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 lg:pl-4">
            <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-xl dark:border-gray-800 dark:bg-dark-card">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-primary">
                    Layanan unggulan
                  </p>
                  <h2 className="text-2xl font-bold text-dark dark:text-light">
                    Bisa ditunggu
                  </h2>
                </div>
                <span className="text-3xl">⚡</span>
              </div>
              <div className="space-y-3">
                {featuredServices.slice(0, 3).map((service) => (
                  <div
                    key={service.id}
                    className="rounded-2xl bg-gray-50 px-4 py-3 dark:bg-gray-800/70"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-2xl">{service.icon || "🔧"}</span>
                      <div>
                        <p className="font-bold text-dark dark:text-light">
                          {service.title}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                          {service.description}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-primary/20 bg-dark p-6 text-white shadow-lg">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                Nilai utama
              </p>
              <h3 className="mt-2 text-2xl font-bold">Mudah, Cepat, Hemat</h3>
              <p className="mt-2 text-sm text-gray-300">
                Fokus kami bukan hanya memperbaiki perangkat, tetapi juga
                memberi penjelasan yang jujur dan tindakan yang sesuai.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        id="services"
        className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="mb-10 flex flex-col gap-3 text-center md:mb-14">
          <span className="mx-auto rounded-full bg-primary/15 px-3 py-1 text-sm font-semibold text-yellow-700 dark:text-primary">
            Data layanan terpusat
          </span>
          <h2 className="text-3xl font-bold text-dark dark:text-light">
            Layanan yang paling sering dicari pelanggan
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Daftar ini siap dihubungkan ke backend internal agar pembaruan
            konten lebih fleksibel.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {featuredServices.map((srv) => (
            <Link
              key={srv.id}
              href={srv.slug ? `/services/${srv.slug}` : "/services"}
              className="group block rounded-3xl border border-gray-200 bg-white p-7 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl dark:border-gray-800 dark:bg-dark-card"
            >
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-2xl transition-colors group-hover:bg-primary">
                {srv.icon || "🔧"}
              </div>
              <h3 className="mb-2 text-xl font-bold text-dark dark:text-light">
                {srv.title}
              </h3>
              <p className="mb-4 text-gray-600 dark:text-gray-400 line-clamp-3">
                {srv.description}
              </p>
              <span className="inline-flex items-center text-sm font-bold text-primary">
                Lihat detail →
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-primary/90 px-4 py-16">
        <div className="mx-auto max-w-5xl text-center">
          <h2 className="text-3xl font-extrabold text-dark sm:text-4xl">
            Tempat servis yang mengutamakan kejelasan tindakan
          </h2>
          <p className="mx-auto mt-4 max-w-3xl text-lg text-yellow-950">
            Setiap perangkat diperiksa lebih dulu, lalu kami jelaskan masalah,
            estimasi pengerjaan, dan opsi penanganannya dengan bahasa yang mudah
            dipahami.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold text-dark dark:text-light">
            Teknisi yang siap membantu
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Tim berpengalaman di beberapa titik layanan Banda Aceh.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {team.map((member) => (
            <div key={member.name} className="text-center">
              <div className="relative mx-auto mt-4 mb-4 flex h-28 w-28 items-center justify-center rounded-full border-4 border-white bg-gray-100 text-5xl shadow-xl dark:border-dark dark:bg-gray-800">
                {member.icon}
                <span className="absolute -bottom-2 rounded-full bg-primary px-2 py-1 text-xs font-bold uppercase text-dark">
                  Ahli
                </span>
              </div>
              <h3 className="text-xl font-bold text-dark dark:text-light">
                {member.name}
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                {member.role}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-dark dark:text-light">
              Artikel terbaru dari CMS
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Konten edukasi ini siap ditarik dari backend internal dan tetap
              aman dengan fallback bawaan.
            </p>
          </div>
          <Link
            href="/blog"
            className="text-sm font-bold text-primary hover:underline"
          >
            Lihat semua artikel
          </Link>
        </div>

        {latestPosts.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {latestPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-dark-card"
              >
                <div className="mb-3 text-sm font-semibold text-primary">
                  {post.publish_date || "Artikel terbaru"}
                </div>
                <h3 className="mb-2 text-xl font-bold text-dark dark:text-light line-clamp-2">
                  {post.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400 line-clamp-3">
                  {post.excerpt || "Artikel akan segera diperbarui."}
                </p>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center text-gray-500 dark:border-gray-800 dark:bg-dark-card">
            Artikel belum tersedia.
          </div>
        )}
      </section>

      <section className="bg-gray-50 px-4 py-18 dark:bg-dark-card">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 text-center">
            <h2 className="text-3xl font-bold text-dark dark:text-light">
              Apa kata pelanggan kami
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Testimoni singkat dari pelanggan yang pernah menggunakan layanan
              Bengkel HP.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <div
                key={item.name}
                className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-dark"
              >
                <div className="mb-4 text-3xl text-primary">“</div>
                <p className="text-gray-600 dark:text-gray-400">{item.text}</p>
                <p className="mt-5 font-bold text-dark dark:text-light">
                  {item.name}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section
        id="location"
        className="border-y border-gray-200 bg-gray-50 py-20 dark:border-gray-800 dark:bg-dark-card"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12 text-center">
            <h2 className="text-3xl font-bold text-dark dark:text-light">
              Lokasi cabang yang lebih mudah dijangkau
            </h2>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Pilih cabang terdekat lalu buka arah atau chat langsung.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {branches.map((branch) => (
              <div
                key={branch.name}
                className="flex flex-col justify-between rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition-transform hover:-translate-y-1 dark:border-gray-700 dark:bg-dark"
              >
                <div>
                  <h3 className="mb-2 flex items-center gap-2 text-xl font-bold text-dark dark:text-light">
                    <span className="h-3 w-3 rounded-full bg-primary"></span>
                    {branch.name}
                  </h3>
                  <p className="mb-4 text-gray-600 dark:text-gray-400">
                    {branch.address}
                  </p>
                </div>
                <div className="flex gap-3">
                  <a
                    href={buildWhatsAppHref(branch.phone)}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 rounded-xl bg-green-500 px-4 py-2 text-center font-bold text-white transition-colors hover:bg-green-600"
                  >
                    WhatsApp
                  </a>
                  <a
                    href={branch.maps}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 rounded-xl bg-gray-100 px-4 py-2 text-center font-bold text-dark transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-light dark:hover:bg-gray-700"
                  >
                    Lihat peta
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto mt-2 w-full max-w-4xl px-4 text-center">
        <div className="relative overflow-hidden rounded-3xl bg-dark p-10 text-white md:p-14">
          <div className="absolute left-0 top-0 h-2 w-full bg-primary"></div>
          <h2 className="text-3xl font-bold">Butuh bantuan lebih cepat?</h2>
          <p className="mx-auto mt-4 max-w-2xl text-gray-300">
            Hubungi teknisi kami untuk konsultasi awal, lalu datang ke cabang
            terdekat dengan membawa perangkat Anda.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href={buildWhatsAppHref(siteSettings.whatsapp_phone)}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-primary px-8 py-3 font-extrabold text-dark transition-colors hover:bg-primary-hover"
            >
              Chat sekarang
            </a>
            <Link
              href="/services"
              className="rounded-full border border-gray-700 px-8 py-3 font-bold text-white transition-colors hover:border-primary"
            >
              Jelajahi semua layanan
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
