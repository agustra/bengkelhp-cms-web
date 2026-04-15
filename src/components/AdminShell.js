"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import AdminLogoutButton from "@/components/AdminLogoutButton";

const menuGroups = [
  {
    title: "Ringkasan",
    items: [{ href: "/admin", label: "Dashboard", icon: "📊" }],
  },
  {
    title: "Konten",
    items: [
      { href: "/admin/posts", label: "Artikel", icon: "📝" },
      { href: "/admin/services", label: "Layanan", icon: "🛠️" },
    ],
  },
  {
    title: "Operasional",
    items: [
      { href: "/admin/branches", label: "Cabang & Peta", icon: "📍" },
      { href: "/admin/settings", label: "Pengaturan Situs", icon: "⚙️" },
      { href: "/admin/migration", label: "Migrasi Legacy", icon: "🗂️" },
    ],
  },
];

const futureModules = ["Kategori", "Media", "Users & Roles"];

function isActive(pathname, href) {
  if (href === "/admin") return pathname === href;
  return pathname?.startsWith(href);
}

export default function AdminShell({ children }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-100 text-dark">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 shrink-0 border-r border-gray-200 bg-dark text-white lg:flex lg:flex-col">
          <div className="border-b border-gray-800 px-6 py-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Admin Internal
            </p>
            <h1 className="mt-2 text-2xl font-black">
              BENGKEL <span className="text-primary">HP</span>
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Next.js untuk admin, Laravel untuk API.
            </p>
          </div>

          <nav className="flex-1 space-y-6 px-4 py-6">
            {menuGroups.map((group) => (
              <div key={group.title}>
                <p className="px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-gray-500">
                  {group.title}
                </p>
                <div className="mt-2 space-y-1">
                  {group.items.map((item) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                          active
                            ? "bg-primary text-dark"
                            : "text-gray-300 hover:bg-gray-800 hover:text-white"
                        }`}
                      >
                        <span>{item.icon}</span>
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="border-t border-gray-800 px-6 py-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
              Tahap berikutnya
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {futureModules.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-gray-700 px-2.5 py-1 text-xs text-gray-300"
                >
                  {item}
                </span>
              ))}
            </div>
            <Link
              href="/"
              className="mt-4 inline-flex text-sm font-bold text-primary hover:underline"
            >
              Lihat website publik
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/90 backdrop-blur">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
                  Pola admin lama
                </p>
                <p className="text-sm font-semibold text-dark">
                  Dashboard, konten, cabang, pengaturan, dan migrasi data lama
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden text-xs font-semibold text-gray-500 sm:inline">
                  Sesi admin terlindungi
                </span>
                <AdminLogoutButton />
              </div>
            </div>
          </header>

          <div className="border-b border-gray-200 bg-white px-4 py-3 lg:hidden">
            <div className="flex gap-2 overflow-x-auto">
              {menuGroups
                .flatMap((group) => group.items)
                .map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold ${
                        active
                          ? "bg-primary text-dark"
                          : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
            </div>
          </div>

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
