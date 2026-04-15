import Link from "next/link";
import { buildWhatsAppHref, getSiteSettings } from "@/lib/api";

export const metadata = {
  title: "Kontak | BENGKEL HP",
  description:
    "Hubungi BENGKEL HP di Banda Aceh untuk konsultasi servis smartphone, lokasi cabang, dan arahan menuju toko terdekat.",
};

export default async function ContactPage() {
  const siteSettings = await getSiteSettings();
  const branches = siteSettings.branches || [];
  const reasons = siteSettings.reasons || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white px-6 py-10 shadow-sm dark:border-gray-800 dark:bg-dark-card md:px-10 md:py-14">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-sm font-semibold text-yellow-700 dark:text-primary">
              Kontak & lokasi cabang
            </span>
            <h1 className="mt-4 text-4xl font-extrabold text-dark dark:text-light md:text-5xl">
              Hubungi Bengkel HP dengan cara yang paling cepat.
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
              Jika HP Anda bermasalah, silakan chat dulu via WhatsApp atau
              datang ke cabang terdekat untuk pemeriksaan awal.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href={buildWhatsAppHref(
                  siteSettings.whatsapp_phone,
                  "Halo, saya ingin konsultasi servis HP.",
                )}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-primary px-7 py-3 text-center font-bold text-dark transition-colors hover:bg-primary-hover"
              >
                Chat via WhatsApp
              </a>
              <Link
                href="/services"
                className="rounded-full border border-gray-300 px-7 py-3 text-center font-bold text-dark transition-colors hover:border-primary dark:border-gray-700 dark:text-light"
              >
                Lihat layanan
              </Link>
            </div>
          </div>

          <div className="rounded-3xl bg-dark p-6 text-white shadow-lg">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Kenapa pelanggan menghubungi kami?
            </p>
            <ul className="mt-4 space-y-3 text-sm text-gray-300">
              {reasons.map((reason) => (
                <li key={reason} className="flex items-start gap-2">
                  <span className="mt-0.5 text-primary">•</span>
                  <span>{reason}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-2xl bg-white/10 p-4">
              <p className="text-sm text-gray-300">Jam operasional</p>
              <p className="mt-1 text-xl font-bold">
                {siteSettings.opening_hours}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-12 grid gap-6 md:grid-cols-3">
        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-dark-card">
          <div className="text-3xl">💬</div>
          <h2 className="mt-4 text-xl font-bold text-dark dark:text-light">
            WhatsApp cepat
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Cocok untuk tanya gejala awal, lokasi, dan estimasi pengecekan.
          </p>
          <a
            href={buildWhatsAppHref(
              siteSettings.whatsapp_phone,
              "Halo, saya ingin konsultasi servis HP.",
            )}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block font-bold text-primary hover:underline"
          >
            Mulai chat
          </a>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-dark-card">
          <div className="text-3xl">📍</div>
          <h2 className="mt-4 text-xl font-bold text-dark dark:text-light">
            Cabang terdekat
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Beberapa titik layanan siap membantu pelanggan di area Banda Aceh.
          </p>
          <a
            href="#branches"
            className="mt-4 inline-block font-bold text-primary hover:underline"
          >
            Lihat cabang
          </a>
        </div>

        <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-dark-card">
          <div className="text-3xl">🛠️</div>
          <h2 className="mt-4 text-xl font-bold text-dark dark:text-light">
            Layanan lengkap
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Mulai dari LCD, baterai, charger, hingga software dan audio.
          </p>
          <Link
            href="/services"
            className="mt-4 inline-block font-bold text-primary hover:underline"
          >
            Jelajahi layanan
          </Link>
        </div>
      </section>

      <section id="branches" className="mt-14">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-dark dark:text-light">
            Pilih cabang yang paling dekat
          </h2>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Anda bisa langsung membuka peta atau memulai chat dengan cabang
            terkait.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {branches.map((branch) => (
            <div
              key={branch.name}
              className="flex flex-col justify-between rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-dark-card"
            >
              <div>
                <h3 className="text-xl font-bold text-dark dark:text-light">
                  {branch.name}
                </h3>
                <p className="mt-3 text-gray-600 dark:text-gray-400">
                  {branch.address}
                </p>
                <p className="mt-3 text-sm font-semibold text-primary">
                  {branch.phone}
                </p>
              </div>
              <div className="mt-6 flex gap-3">
                <a
                  href={buildWhatsAppHref(
                    branch.phone,
                    `Halo, saya ingin bertanya tentang servis HP di cabang ${branch.name}.`,
                  )}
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
                  Peta
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
