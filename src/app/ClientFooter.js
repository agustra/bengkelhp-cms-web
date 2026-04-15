"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

function buildWhatsAppLink(phone = "082260264310") {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "https://wa.me/6282260264310";

  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}`;
}

export default function ClientFooter({ siteSettings }) {
  const pathname = usePathname();

  if (pathname && pathname.startsWith("/admin")) return null;

  const whatsappPhone = siteSettings?.whatsapp_phone || "082260264310";
  const mainAddress =
    siteSettings?.main_address ||
    siteSettings?.branches?.[0]?.address ||
    "Jl. Hasan Saleh, Neusu Aceh, Banda Aceh";
  const openingHours =
    siteSettings?.opening_hours || "Setiap hari, 09:00 - 24:00";

  return (
    <footer className="border-t border-gray-800 bg-dark py-12 text-gray-300">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <h3 className="mb-4 text-2xl font-bold text-white">
            BENGKEL <span className="text-primary">HP</span>
          </h3>
          <p className="text-sm leading-6">
            Layanan perbaikan smartphone di Banda Aceh dengan fokus pada proses
            yang cepat, jelas, dan hemat.
          </p>
        </div>

        <div>
          <h4 className="mb-4 font-bold text-white">Navigasi</h4>
          <ul className="space-y-2 text-sm">
            <li>
              <Link href="/" className="hover:text-primary">
                Beranda
              </Link>
            </li>
            <li>
              <Link href="/services" className="hover:text-primary">
                Layanan
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-primary">
                Blog
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-primary">
                Kontak
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-primary">
                Portal Admin
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-bold text-white">Layanan cepat</h4>
          <ul className="space-y-2 text-sm">
            <li>Ganti LCD dan baterai</li>
            <li>Perbaikan port charger</li>
            <li>Masalah software</li>
            <li>Kamera, speaker, dan mic</li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 font-bold text-white">Kontak utama</h4>
          <p className="text-sm leading-6">{mainAddress}</p>
          <a
            href={buildWhatsAppLink(whatsappPhone)}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block font-bold text-primary hover:underline"
          >
            WhatsApp: {whatsappPhone}
          </a>
          <p className="mt-2 text-sm">Jam buka: {openingHours}</p>
        </div>
      </div>

      <div className="mx-auto mt-10 max-w-7xl border-t border-gray-800 px-4 pt-8 text-center text-sm sm:px-6 lg:px-8">
        <p>
          &copy; {new Date().getFullYear()} BENGKEL HP. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
