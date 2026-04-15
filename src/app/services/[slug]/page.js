import Image from "next/image";
import Link from "next/link";
import {
  buildAbsoluteUrl,
  getServiceBySlug,
  hasMeaningfulHtml,
} from "@/lib/api";

export const dynamic = "force-dynamic";

function buildWhatsAppLink(serviceTitle = "servis HP") {
  const message = `Halo, saya ingin konsultasi tentang ${serviceTitle} di Bengkel HP.`;
  return `https://wa.me/6282260264310?text=${encodeURIComponent(message)}`;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  const title =
    service?.meta_title ||
    `${service?.title || slug.replace(/-/g, " ")} | BENGKEL HP`;
  const description =
    service?.meta_description ||
    service?.description ||
    "Layanan perbaikan smartphone profesional di BENGKEL HP Banda Aceh.";
  const image = service?.og_image || service?.featured_image || "";
  const canonical = service?.canonical || buildAbsoluteUrl(`/services/${slug}`);

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      images: image ? [buildAbsoluteUrl(image)] : [],
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [buildAbsoluteUrl(image)] : [],
    },
  };
}

export default async function ServiceDetail({ params }) {
  const { slug } = await params;
  const normalizedService = await getServiceBySlug(slug);

  if (!normalizedService) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-32 text-center text-dark dark:text-light">
        <h1 className="mb-4 text-3xl font-bold">Layanan Tidak Ditemukan</h1>
        <p className="mb-8 text-gray-500">
          Layanan yang Anda cari tidak tersedia atau sudah dihapus.
        </p>
        <Link
          href="/services"
          className="font-bold text-primary hover:underline"
        >
          ← Kembali ke Daftar Layanan
        </Link>
      </div>
    );
  }

  const serviceBenefits = [
    "Pengecekan awal gratis",
    "Penjelasan tindakan lebih jelas",
    "Bisa konsultasi via WhatsApp",
  ];

  const workSteps = [
    "Pemeriksaan awal kondisi perangkat",
    "Konfirmasi tindakan dan estimasi",
    "Pengerjaan rapi oleh teknisi",
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Link
        href="/services"
        className="mb-8 inline-flex items-center text-gray-500 transition-colors hover:text-primary dark:text-gray-400"
      >
        <svg
          className="mr-2 h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M7 16l-4-4m0 0l4-4m-4 4h18"
          />
        </svg>
        Kembali ke Daftar Layanan
      </Link>

      <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <article>
          <div className="rounded-3xl border border-gray-200 bg-white p-7 shadow-sm dark:border-gray-800 dark:bg-dark-card md:p-9">
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/20 text-4xl">
              {normalizedService.icon || "🔧"}
            </div>

            <h1 className="mb-4 text-4xl font-extrabold leading-tight text-dark dark:text-light md:text-5xl">
              {normalizedService.title}
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400">
              {normalizedService.description}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {serviceBenefits.map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-semibold text-dark dark:border-gray-700 dark:bg-gray-800 dark:text-light"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          {normalizedService.featured_image && (
            <div className="mt-6 overflow-hidden rounded-3xl border border-gray-100 shadow-sm dark:border-gray-800">
              <Image
                src={normalizedService.featured_image}
                alt={normalizedService.title}
                width={1200}
                height={675}
                sizes="100vw"
                className="max-h-[500px] w-full object-cover"
              />
            </div>
          )}

          <div className="mt-6 rounded-3xl border border-gray-200 bg-white p-7 shadow-sm dark:border-gray-800 dark:bg-dark-card md:p-9">
            <h2 className="mb-5 text-2xl font-bold text-dark dark:text-light">
              Detail layanan
            </h2>

            {hasMeaningfulHtml(normalizedService.content) ? (
              <div
                className="quill-content prose prose-lg max-w-none text-gray-700 dark:prose-invert dark:text-gray-300"
                dangerouslySetInnerHTML={{ __html: normalizedService.content }}
              />
            ) : (
              <div className="rounded-2xl bg-gray-50 p-8 text-center text-gray-400 dark:bg-gray-800">
                <p>Detail konten layanan ini belum tersedia.</p>
              </div>
            )}
          </div>
        </article>

        <aside className="space-y-6 lg:sticky lg:top-24">
          <div className="rounded-3xl border border-primary/20 bg-primary/10 p-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-yellow-700 dark:text-primary">
              Konsultasi cepat
            </p>
            <h3 className="mt-2 text-2xl font-bold text-dark dark:text-light">
              Butuh bantuan untuk layanan ini?
            </h3>
            <p className="mt-3 text-gray-600 dark:text-gray-400">
              Kirim gejala kerusakan lewat WhatsApp agar teknisi kami bisa
              memberi arahan awal sebelum Anda datang ke cabang.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <a
                href={buildWhatsAppLink(normalizedService.title)}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-primary px-6 py-3 text-center font-bold text-dark transition-colors hover:bg-primary-hover"
              >
                Chat via WhatsApp
              </a>
              <Link
                href="/contact"
                className="rounded-full border border-gray-300 bg-white px-6 py-3 text-center font-bold text-dark transition-colors hover:border-primary dark:border-gray-700 dark:bg-dark-card dark:text-light"
              >
                Lihat kontak lengkap
              </Link>
            </div>
          </div>

          <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-dark-card">
            <h3 className="text-xl font-bold text-dark dark:text-light">
              Alur penanganan
            </h3>
            <div className="mt-4 space-y-3">
              {workSteps.map((step, index) => (
                <div key={step} className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-full bg-primary font-bold text-dark">
                    {index + 1}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {step}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-dark p-6 text-white shadow-lg">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              Cabang tersedia
            </p>
            <p className="mt-2 text-2xl font-bold">Banda Aceh dan sekitarnya</p>
            <p className="mt-3 text-sm text-gray-300">
              Datang ke cabang terdekat atau buka halaman kontak untuk melihat
              lokasi dan tombol peta.
            </p>
            <Link
              href="/contact#branches"
              className="mt-4 inline-block font-bold text-primary hover:underline"
            >
              Buka daftar cabang
            </Link>
          </div>
        </aside>
      </section>
    </div>
  );
}
