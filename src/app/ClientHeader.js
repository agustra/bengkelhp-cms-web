"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { getContentValue } from "@/lib/siteContent";

const HEADER_LINKS = [
  {
    href: "/",
    label: "Home",
    isActive: (pathname) => pathname === "/",
  },
  {
    href: "/blog",
    label: "Blog",
    isActive: (pathname) =>
      pathname === "/blog" ||
      Boolean(pathname?.startsWith("/blog/tags/")) ||
      Boolean(pathname?.match(/^\/blog\/[^/]+$/)),
  },
  {
    href: "/blog/categories",
    label: "Categories",
    isActive: (pathname) => Boolean(pathname?.startsWith("/blog/categories")),
  },
  {
    href: "/services",
    label: "Services",
    isActive: (pathname) => Boolean(pathname?.startsWith("/services")),
  },
  {
    href: "/team",
    label: "Team",
    isActive: (pathname) => pathname === "/team",
  },
  {
    href: "/about",
    label: "About",
    isActive: (pathname) => pathname === "/about",
  },
  {
    href: "/contact",
    label: "Contact",
    isActive: (pathname) => pathname === "/contact" || pathname === "/branches",
  },
];

export default function ClientHeader({ siteSettings = {} }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const siteName =
    getContentValue(siteSettings.content_blocks, "metadata.site_name") ||
    siteSettings.site_name ||
    "BENGKEL HP";
  const scheduleTitle =
    getContentValue(siteSettings.content_blocks, "header.schedule_title") ||
    "Jam Buka";
  const scheduleSubtitle =
    getContentValue(siteSettings.content_blocks, "header.schedule_subtitle") ||
    "Senin - Sabtu";
  const openingHours =
    siteSettings.opening_hours || "Senin - Sabtu, 9:00 - 24:00";

  useEffect(() => {
    function handleScroll() {
      setIsScrolled(window.scrollY > 90);
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (pathname?.startsWith("/admin")) return null;

  function isActive(link) {
    return link.isActive(pathname || "");
  }

  return (
    <header className={`legacy-site-header${isScrolled ? " is-scrolled" : ""}`}>
      <div className="wrapper">
        <div className="top-bar">
          <div className="container-fluid">
            <div className="row align-items-center">
              <div className="col-lg-4 col-md-12">
                <div className="logo">
                  <Link href="/">
                    <h1>{siteName}</h1>
                  </Link>
                </div>
              </div>

              <div className="col-lg-8 col-md-7 d-none d-lg-block">
                <div className="row d-flex justify-content-end">
                  <div className="col-4">
                    <div className="top-bar-item">
                      <div className="top-bar-icon" aria-hidden="true">
                        <svg viewBox="0 0 48 48" focusable="false">
                          <rect x="5" y="8" width="28" height="28" rx="2" />
                          <path d="M11 4v8M19 4v8M27 4v8M5 16h28" />
                          <rect x="11" y="20" width="6" height="6" />
                          <rect x="21" y="20" width="6" height="6" />
                          <rect x="11" y="30" width="6" height="6" />
                          <circle cx="33" cy="29" r="9" />
                          <path d="M33 25v5h4" />
                        </svg>
                      </div>
                      <div className="top-bar-text">
                        <p className="legacy-hours-title">{scheduleTitle}</p>
                        <p>
                          {openingHours || `${scheduleSubtitle}, 9:00 - 24:00`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="nav-bar">
          <div className="container-fluid">
            <nav className="navbar navbar-expand-lg bg-dark navbar-dark">
              <Link
                href="/"
                className="navbar-brand"
                onClick={() => setMenuOpen(false)}
              >
                MENU
              </Link>

              <button
                type="button"
                className="navbar-toggler"
                onClick={() => setMenuOpen((value) => !value)}
                aria-label="Toggle navigation"
                aria-controls="navbarCollapse"
                aria-expanded={menuOpen}
              >
                <span className="navbar-toggler-icon" />
              </button>

              <div
                className={`navbar-collapse justify-content-between${menuOpen ? " show" : ""}`}
                id="navbarCollapse"
              >
                <div className="navbar-nav mr-auto">
                  {HEADER_LINKS.map((link) => (
                    <Link
                      key={`${link.href}-${link.label}`}
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className={`nav-item nav-link${isActive(link) ? " active" : ""}`}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              </div>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
