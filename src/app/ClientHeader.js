"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";

function buildWhatsAppLink(phone = "082260264310") {
  const digits = String(phone || "").replace(/\D/g, "");
  if (!digits) return "https://wa.me/6282260264310";

  const normalized = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return `https://wa.me/${normalized}`;
}

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/#services", label: "Layanan" },
  { href: "/services", label: "Semua Layanan" },
  { href: "/blog", label: "Blog" },
  { href: "/contact", label: "Kontak" },
  { href: "/#location", label: "Lokasi" },
];

export default function ClientHeader({ whatsappPhone = "082260264310" }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-dark/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center font-bold text-dark text-xl">
              HP
            </div>
            <span className="font-extrabold text-xl tracking-tight text-dark dark:text-light">
              BENGKEL <span className="text-primary">HP</span>
            </span>
          </Link>

          <nav className="hidden md:flex space-x-8">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="font-semibold text-gray-700 dark:text-gray-300 hover:text-primary transition-colors"
              >
                {label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex">
            <a
              href={buildWhatsAppLink(whatsappPhone)}
              target="_blank"
              rel="noreferrer"
              className="bg-primary hover:bg-primary-hover text-dark font-bold px-5 py-2 rounded-full transition-all shadow-lg hover:shadow-primary/30 active:scale-95"
            >
              Hubungi Kami
            </a>
          </div>

          <button
            className="md:hidden p-2 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {menuOpen ? (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-dark px-4 py-4 flex flex-col gap-3">
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setMenuOpen(false)}
              className="font-semibold text-gray-700 dark:text-gray-300 hover:text-primary py-2 transition-colors"
            >
              {label}
            </Link>
          ))}
          <a
            href={buildWhatsAppLink(whatsappPhone)}
            target="_blank"
            rel="noreferrer"
            className="bg-primary text-dark font-bold px-5 py-3 rounded-full text-center mt-2 transition-all active:scale-95"
          >
            Hubungi Kami
          </a>
        </div>
      )}
    </header>
  );
}
