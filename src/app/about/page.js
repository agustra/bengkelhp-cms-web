import Link from "next/link";
import { getSiteSettings, normalizeContentUrl, normalizeRichHtml } from "@/lib/api";
import { getContentList, getContentValue } from "@/lib/siteContent";
import styles from "../LegacyPages.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const siteSettings = await getSiteSettings();

  return {
    title:
      getContentValue(siteSettings.content_blocks, "metadata.about_title") ||
      `${getContentValue(siteSettings.content_blocks, "home.about_badge")} | ${
        getContentValue(siteSettings.content_blocks, "metadata.site_name") ||
        siteSettings.site_name
      }`,
    description:
      getContentValue(
        siteSettings.content_blocks,
        "metadata.about_description",
      ) ||
      getContentValue(siteSettings.content_blocks, "home.about_description"),
  };
}

export default async function AboutPage() {
  const siteSettings = await getSiteSettings();
  const reasons = siteSettings.reasons || [];
  const stats = getContentList(siteSettings.content_blocks, "home.stats", []);
  const aboutHtml = normalizeRichHtml(
    getContentValue(
      siteSettings.content_blocks,
      "about_page.body_html",
    ),
  );
  const aboutImage = normalizeContentUrl(
    getContentValue(siteSettings.content_blocks, "about_page.hero_image"),
  );
  const teamMembers = getContentList(
    siteSettings.content_blocks,
    "home.team_members",
    [],
  )
    .map((member) => ({
      ...member,
      image: normalizeContentUrl(member?.image || member?.photo || ""),
    }))
    .slice(0, 4);

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <div className={styles.breadcrumb}>
          <Link href="/">Home</Link>
          <span>&gt;</span>
          <span>about</span>
        </div>

        <section className={styles.section}>
          <div className={styles.heroCard}>
            <div
              className={styles.heroImage}
              style={
                aboutImage
                  ? { backgroundImage: `url(${aboutImage})` }
                  : undefined
              }
            />
            <div className={styles.heroCopy}>
              <p className={styles.eyebrow}>
                {getContentValue(
                  siteSettings.content_blocks,
                  "home.about_badge",
                )}
              </p>
              <h1 className={styles.title}>
                {getContentValue(
                  siteSettings.content_blocks,
                  "home.about_title",
                )}
              </h1>
              <p className={styles.subtitle}>
                {getContentValue(
                  siteSettings.content_blocks,
                  "home.about_description",
                )}
              </p>
              <div className={styles.buttonRow}>
                <Link href="/services" className={styles.primaryButton}>
                  {getContentValue(
                    siteSettings.content_blocks,
                    "home.cta_primary_label",
                  )}
                </Link>
                <Link href="/team" className={styles.secondaryButton}>
                  {getContentValue(
                    siteSettings.content_blocks,
                    "about_page.team_link_label",
                  ) || "Lihat tim kami"}
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.twoColumn}>
            <div className={styles.card}>
              <div className={styles.heroCopy}>
                <div className={styles.htmlContent}>
                  {aboutHtml ? (
                    <div dangerouslySetInnerHTML={{ __html: aboutHtml }} />
                  ) : (
                    <>
                      <p>
                        {getContentValue(
                          siteSettings.content_blocks,
                          "home.about_description_1",
                        )}
                      </p>
                      <p>
                        {getContentValue(
                          siteSettings.content_blocks,
                          "home.about_description_2",
                        )}
                      </p>
                      <p>
                        {getContentValue(
                          siteSettings.content_blocks,
                          "home.about_description_3",
                        )}
                      </p>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className={styles.darkCard}>
              <p className={styles.eyebrow}>
                {getContentValue(
                  siteSettings.content_blocks,
                  "home.reasons_title",
                ) || "Nilai layanan"}
              </p>
              <div className="mt-6 space-y-3">
                {reasons.map((reason) => (
                  <div key={reason}>{reason}</div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <p>
              {getContentValue(siteSettings.content_blocks, "home.team_badge")}
            </p>
            <h2>
              {getContentValue(siteSettings.content_blocks, "home.team_title")}
            </h2>
          </div>
          <div className={styles.teamGrid}>
            {teamMembers.map((member) => (
              <article key={member.name} className={styles.teamCard}>
                <div
                  className={styles.teamImage}
                  style={
                    member.image
                      ? { backgroundImage: `url(${member.image})` }
                      : undefined
                  }
                >
                  {member.image ? null : member.icon}
                </div>
                <div className={styles.teamBody}>
                  <h3>{member.name}</h3>
                  <p>{member.role}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {stats.length > 0 ? (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <p>Highlights</p>
              <h2>Ringkasan Bengkel HP</h2>
            </div>
            <div className={styles.serviceGrid}>
              {stats.map((item) => (
                <article key={item.label} className={styles.card}>
                  <div className={styles.heroCopy}>
                    <h3 className="text-3xl font-extrabold text-dark">
                      {item.value}
                    </h3>
                    <p className="mt-3 text-gray-600">{item.label}</p>
                  </div>
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
