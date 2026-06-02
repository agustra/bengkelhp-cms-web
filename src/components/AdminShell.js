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
      { href: "/admin/taxonomies", label: "Kategori & Tag", icon: "🏷️" },
      { href: "/admin/services", label: "Layanan", icon: "🛠️" },
    ],
  },
  {
    title: "Operasional",
    items: [
      { href: "/admin/branches", label: "Cabang & Peta", icon: "📍" },
      { href: "/admin/home", label: "Halaman Home", icon: "🏠" },
      { href: "/admin/settings", label: "Pengaturan Situs", icon: "⚙️" },
      { href: "/admin/migration", label: "Migrasi Legacy", icon: "🗂️" },
    ],
  },
];

const futureModules = ["Media", "Users & Roles"];

const pageTitles = {
  "/admin": "Dashboard",
  "/admin/posts": "Artikel",
  "/admin/taxonomies": "Kategori & Tag",
  "/admin/services": "Layanan",
  "/admin/branches": "Cabang & Peta",
  "/admin/home": "Halaman Home",
  "/admin/settings": "Pengaturan Situs",
  "/admin/migration": "Migrasi Legacy",
};

function isActive(pathname, href) {
  if (href === "/admin") return pathname === href;
  return pathname?.startsWith(href);
}

function resolvePageTitle(pathname) {
  const matchedEntry = Object.entries(pageTitles)
    .sort(([leftPath], [rightPath]) => rightPath.length - leftPath.length)
    .find(([routePath]) => isActive(pathname, routePath));

  return matchedEntry?.[1] || "Admin";
}

export default function AdminShell({ children }) {
  const pathname = usePathname();
  const currentPageTitle = resolvePageTitle(pathname);

  return (
    <div className="min-h-screen bg-[#fffdf5] text-dark">
      <div className="flex min-h-screen">
        <aside className="hidden w-[255px] shrink-0 border-r border-gray-200 bg-white lg:flex lg:flex-col">
          <div className="px-7 py-8">
            <div className="text-5xl font-black tracking-tight text-primary">
              BH
            </div>
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-gray-400">
              Admin Panel
            </p>
          </div>

          <nav className="flex-1 space-y-8 px-4 pb-6">
            {menuGroups.map((group) => (
              <div key={group.title}>
                <p className="px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-400">
                  {group.title}
                </p>
                <div className="mt-2 space-y-1">
                  {group.items.map((item) => {
                    const active = isActive(pathname, item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-all ${
                          active
                            ? "bg-primary/15 font-semibold text-dark"
                            : "text-gray-600 hover:bg-gray-50 hover:text-dark"
                        }`}
                      >
                        <span className="text-base">{item.icon}</span>
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="border-t border-gray-200 px-6 py-5">
            <p className="text-xs font-semibold uppercase tracking-[0.08em] text-gray-400">
              Tahap berikutnya
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {futureModules.map((item) => (
                <span
                  key={item}
                  className="rounded-full border border-gray-200 bg-gray-50 px-2.5 py-1 text-xs text-gray-500"
                >
                  {item}
                </span>
              ))}
            </div>
            <Link
              href="/"
              className="mt-4 inline-flex text-sm font-semibold text-primary hover:underline"
            >
              Lihat website publik
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="border-b border-gray-200 bg-white">
            <div className="flex items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-gray-200 bg-white text-gray-500 lg:hidden"
                >
                  <span className="text-lg">≡</span>
                </button>
                <div className="py-1">
                  <h1 className="text-sm font-semibold text-dark">
                    {currentPageTitle}
                  </h1>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span className="hidden items-center gap-1 md:inline-flex">
                  <span className="text-xs">◔</span>
                  Backup
                </span>
                <span className="hidden items-center gap-1 md:inline-flex">
                  <span className="text-xs">⟳</span>
                  Clear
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
                      className={`whitespace-nowrap rounded-md border px-3 py-2 text-sm ${
                        active
                          ? "border-primary bg-primary/15 font-semibold text-dark"
                          : "border-gray-200 bg-white text-gray-700"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
            </div>
          </div>

          <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
