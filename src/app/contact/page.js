import Link from "next/link";
import {
  buildWhatsAppHref,
  getSiteSettings,
  normalizeContentUrl,
  normalizeMapsUrl,
} from "@/lib/api";
import { getContentList, getContentValue } from "@/lib/siteContent";
import styles from "../LegacyPages.module.css";

export async function generateMetadata() {
  const siteSettings = await getSiteSettings();

  return {
    title: getContentValue(
      siteSettings.content_blocks,
      "metadata.contact_title",
    ),
    description: getContentValue(
      siteSettings.content_blocks,
      "metadata.contact_description",
    ),
  };
}

export default async function ContactPage() {
  const siteSettings = await getSiteSettings();
  const branches = siteSettings.branches || [];
  const reasons = siteSettings.reasons || [];
  const heroImage = normalizeContentUrl(
    getContentValue(siteSettings.content_blocks, "contact.hero_image"),
  );
  const cards = getContentList(
    siteSettings.content_blocks,
    "contact.cards",
    [],
  );

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <div className={styles.breadcrumb}>
          <Link href="/">Home</Link>
          <span>&gt;</span>
          <span>contact</span>
        </div>

        <section className={styles.section}>
          <div className={styles.heroCard}>
            <div
              className={styles.heroImage}
              style={
                heroImage ? { backgroundImage: `url(${heroImage})` } : undefined
              }
            />
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                {getContentValue(
                  siteSettings.content_blocks,
                  "contact.hero_badge",
                )}
              </p>
              <h1 className={styles.title}>
                {getContentValue(
                  siteSettings.content_blocks,
                  "contact.hero_title",
                )}
              </h1>
              <p className={styles.subtitle}>
                {getContentValue(
                  siteSettings.content_blocks,
                  "contact.hero_description",
                )}
              </p>
              <div className={styles.buttonRow}>
                <a
                  href={buildWhatsAppHref(
                    siteSettings.whatsapp_phone,
                    "Halo, saya ingin konsultasi servis HP.",
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.primaryButton}
                >
                  {getContentValue(
                    siteSettings.content_blocks,
                    "contact.primary_button_label",
                  )}
                </a>
                <Link href="/services" className={styles.secondaryButton}>
                  {getContentValue(
                    siteSettings.content_blocks,
                    "contact.secondary_button_label",
                  )}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {cards.length > 0 ? (
          <section className={styles.section}>
            <div className={styles.serviceGrid}>
              {cards.map((card, index) => (
                <article key={`${card.title}-${index}`} className={styles.card}>
                  <div className={styles.heroCopy}>
                    <h3 className="text-2xl font-bold text-dark">
                      {card.title}
                    </h3>
                    <p className="mt-3 text-gray-600">{card.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}

        <section id="branches" className={styles.section}>
          <div className={styles.sectionHeader}>
            <p>
              {getContentValue(
                siteSettings.content_blocks,
                "contact.branch_list_badge",
              )}
            </p>
            <h2>
              {getContentValue(
                siteSettings.content_blocks,
                "contact.branches_title",
              )}
            </h2>
          </div>
          <div className={styles.branchGrid}>
            {branches.map((branch) => (
              <article key={branch.name} className={styles.mapCard}>
                <div className={styles.mapPreview}>{branch.name}</div>
                <div className={styles.mapBody}>
                  <p>{branch.address}</p>
                </div>
                <div className={styles.mapActions}>
                  <a
                    href={normalizeMapsUrl(branch.maps, branch.address)}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.mapButton}
                  >
                    {getContentValue(
                      siteSettings.content_blocks,
                      "contact.branch_map_label",
                    )}
                  </a>
                  <a
                    href={buildWhatsAppHref(
                      branch.phone,
                      `Halo, saya ingin bertanya tentang servis HP di cabang ${branch.name}.`,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className={styles.waButton}
                  >
                    {getContentValue(
                      siteSettings.content_blocks,
                      "contact.branch_whatsapp_label",
                    )}{" "}
                    {branch.phone}
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.darkCard}>
            <p className={styles.eyebrow}>
              {getContentValue(
                siteSettings.content_blocks,
                "contact.reasons_title",
              ) || "Kenapa pelanggan menghubungi kami?"}
            </p>
            <div className="mt-6 space-y-3">
              {reasons.map((reason) => (
                <div key={reason}>{reason}</div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
