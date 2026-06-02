"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  getContentLinkList,
  getContentValue,
} from "@/lib/siteContent";
import styles from "./ClientFooter.module.css";

export default function ClientFooter({ siteSettings }) {
  const pathname = usePathname();
  if (pathname && pathname.startsWith("/admin")) return null;

  const siteName =
    getContentValue(siteSettings.content_blocks, "metadata.site_name") ||
    siteSettings.site_name ||
    "BENGKEL HP";

  const navLinks = getContentLinkList(
    siteSettings.content_blocks,
    "header.nav_links",
    [],
  );

  const categories = (siteSettings.content_blocks?.footer?.popular_categories ||
    siteSettings.content_blocks?.footer?.quick_services || []);

  const copyright =
    getContentValue(siteSettings.content_blocks, "footer.copyright") ||
    `${siteName}, All Right Reserved.`;

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.row}>
          <div className={styles.col}>
            <div className={styles.footerLink}>
              <h2>Popular Categories</h2>
              {navLinks.slice(0, 5).map(({ href, label }) => (
                <Link key={href} href={href}>{label}</Link>
              ))}
            </div>
          </div>

          <div className={styles.col}>
            <div className={styles.footerLink}>
              <h2>Useful Pages</h2>
              {navLinks.map(({ href, label }) => (
                <Link key={href} href={href}>{label}</Link>
              ))}
            </div>
          </div>

          <div className={styles.col}>
            <div className={styles.newsletter}>
              <h2>Newsletter</h2>
              <p>
                Dapatkan update terbaru tentang tips perawatan HP, review
                gadget, dan promo menarik langsung di email Anda.
              </p>
              <div className={styles.form}>
                <input className={styles.formControl} placeholder="Email here" readOnly />
                <button className={styles.btn} type="button">Submit</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.containerCopyright}>
        <div className={styles.row}>
          <div className={styles.colHalf}>
            <p>
              &copy;{" "}
              <Link href="/">{siteName}</Link>, All Right Reserved.
            </p>
          </div>
          <div className={styles.colHalfRight}>
            <p>
              Designed By <Link href="/">{siteName}</Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
