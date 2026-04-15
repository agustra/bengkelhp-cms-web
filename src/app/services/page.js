import Image from "next/image";
import Link from "next/link";
import { getServices } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Layanan Servis | BENGKEL HP",
  description:
    "Daftar lengkap layanan perbaikan smartphone di BENGKEL HP Banda Aceh. Ganti LCD, baterai, port charger, kamera, dan lebih banyak lagi.",
};

export default async function ServicesPage() {
  const normalizedServices = await getServices();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-20 pb-32">
      {/* Header */}
      <div className="text-center mb-16">
        <div className="inline-block py-1 px-3 rounded-full bg-primary/20 text-yellow-600 dark:text-primary font-semibold text-sm mb-4 border border-primary/30">
          Profesional & Bergaransi
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-dark dark:text-light mb-4">
          Layanan <span className="text-primary">Servis Kami</span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Penanganan terbaik untuk setiap jenis kerusakan smartphone Anda oleh
          teknisi berpengalaman.
        </p>
      </div>

      {/* Grid */}
      {normalizedServices.length === 0 ? (
        <div className="text-center p-10 bg-gray-50 dark:bg-gray-800 rounded-2xl">
          <p className="text-gray-500">Layanan belum tersedia.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {normalizedServices.map((srv) => (
            <Link
              key={srv.id}
              href={`/services/${srv.slug}`}
              className="group bg-white dark:bg-dark-card border border-gray-100 dark:border-gray-800 p-8 rounded-2xl shadow-sm hover:shadow-xl hover:border-primary/50 transition-all flex flex-col"
            >
              {/* Icon */}
              <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center mb-6 text-3xl group-hover:bg-primary transition-colors flex-shrink-0">
                {srv.icon || "🔧"}
              </div>

              {/* Featured image */}
              {srv.featured_image && (
                <div className="relative w-full h-40 rounded-xl overflow-hidden mb-5 border border-gray-100 dark:border-gray-800">
                  <Image
                    src={srv.featured_image}
                    alt={srv.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}

              <h2 className="text-xl font-bold text-dark dark:text-light mb-2">
                {srv.title}
              </h2>
              <p className="text-gray-600 dark:text-gray-400 text-sm flex-1 line-clamp-3">
                {srv.description}
              </p>

              <div className="mt-5 flex items-center text-primary font-bold text-sm gap-1 group-hover:gap-2 transition-all">
                Lihat Detail
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M17 8l4 4m0 0l-4 4m4-4H3"
                  />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* CTA */}
      <div className="mt-20 p-8 bg-primary/10 rounded-3xl border border-primary/20 text-center">
        <h3 className="text-2xl font-bold text-dark dark:text-light mb-3">
          Tidak Menemukan Layanan yang Anda Cari?
        </h3>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          Hubungi kami langsung, teknisi kami siap membantu mendiagnosis masalah
          gadget Anda secara gratis.
        </p>
        <a
          href="https://wa.me/+6282260264310"
          target="_blank"
          rel="noreferrer"
          className="inline-block bg-primary hover:bg-primary-hover text-dark font-bold px-8 py-3 rounded-full transition-all shadow-md active:scale-95"
        >
          Chat Teknisi via WhatsApp
        </a>
      </div>
    </div>
  );
}
