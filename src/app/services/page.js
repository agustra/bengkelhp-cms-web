import Link from "next/link";
import { getServices, getSiteSettings } from "@/lib/api";
import { getContentValue } from "@/lib/siteContent";
import styles from "../LegacyPages.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const siteSettings = await getSiteSettings();

  return {
    title: getContentValue(
      siteSettings.content_blocks,
      "metadata.services_title",
    ),
    description: getContentValue(
      siteSettings.content_blocks,
      "metadata.services_description",
    ),
  };
}

export default async function ServicesPage() {
  const [normalizedServices, siteSettings] = await Promise.all([
    getServices(),
    getSiteSettings(),
  ]);
  const heroDescription = getContentValue(
    siteSettings.content_blocks,
    "services_page.hero_description",
  );
  const hasUsefulHeroDescription =
    heroDescription && !/^service\s*\d*$/i.test(heroDescription.trim());

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <div className={styles.breadcrumb}>
          <Link href="/">Home</Link>
          <span>&gt;</span>
          <span>service</span>
        </div>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <p>
              {getContentValue(
                siteSettings.content_blocks,
                "services_page.hero_badge",
              )}
            </p>
            <h1 className={styles.title}>
              {getContentValue(
                siteSettings.content_blocks,
                "services_page.hero_title",
              )}
            </h1>
            {hasUsefulHeroDescription ? (
              <p className={styles.subtitle}>{heroDescription}</p>
            ) : null}
          </div>

          {normalizedServices.length === 0 ? (
            <div className={styles.card}>
              <div className={styles.heroCopy}>
                <p>
                  {getContentValue(
                    siteSettings.content_blocks,
                    "services_page.empty_label",
                  )}
                </p>
              </div>
            </div>
          ) : (
            <div className={styles.serviceGrid}>
              {normalizedServices.map((srv) => (
                <article key={srv.id} className={styles.serviceCard}>
                  <div
                    className={styles.serviceMedia}
                    style={
                      srv.featured_image
                        ? { backgroundImage: `url(${srv.featured_image})` }
                        : undefined
                    }
                  >
                    {!srv.featured_image ? (
                      <div className="flex h-full items-center justify-center text-5xl text-primary">
                        {srv.icon || "🔧"}
                      </div>
                    ) : null}
                    <div className={styles.serviceOverlay}>
                      <p>{srv.description || srv.title}</p>
                    </div>
                  </div>
                  <div className={styles.serviceBody}>
                    <div className={styles.serviceTextWrap}>
                      <h3>{srv.title}</h3>
                    </div>
                    <Link
                      href={`/services/${srv.slug}`}
                      className={styles.squareButton}
                      aria-label={`Lihat detail ${srv.title}`}
                    >
                      +
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
