import Link from "next/link";
import { buildWhatsAppHref, getSiteSettings, normalizeContentUrl } from "@/lib/api";
import { getContentList, getContentValue } from "@/lib/siteContent";
import styles from "../LegacyPages.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const siteSettings = await getSiteSettings();

  return {
    title:
      getContentValue(siteSettings.content_blocks, "metadata.team_title") ||
      `${getContentValue(siteSettings.content_blocks, "home.team_title")} | ${
        getContentValue(siteSettings.content_blocks, "metadata.site_name") ||
        siteSettings.site_name
      }`,
    description:
      getContentValue(
        siteSettings.content_blocks,
        "metadata.team_description",
      ) ||
      getContentValue(siteSettings.content_blocks, "home.team_description"),
  };
}

export default async function TeamPage() {
  const siteSettings = await getSiteSettings();
  const teamMembers = getContentList(
    siteSettings.content_blocks,
    "home.team_members",
    [],
  ).map((member) => ({
    ...member,
    image: normalizeContentUrl(member?.image || member?.photo || ""),
  }));
  const reasons = siteSettings.reasons || [];

  return (
    <div className={styles.page}>
      <div className={styles.shell}>
        <div className={styles.breadcrumb}>
          <Link href="/">Home</Link>
          <span>&gt;</span>
          <span>team</span>
        </div>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <p>
              {getContentValue(
                siteSettings.content_blocks,
                "team_page.hero_badge",
              ) ||
                getContentValue(siteSettings.content_blocks, "home.team_badge")}
            </p>
            <h1 className={styles.title}>
              {getContentValue(
                siteSettings.content_blocks,
                "team_page.hero_title",
              ) ||
                getContentValue(siteSettings.content_blocks, "home.team_title")}
            </h1>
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

        <section className={styles.section}>
          <div className={styles.twoColumn}>
            <div className={styles.card}>
              <div className={styles.heroCopy}>
                <p className={styles.eyebrow}>
                  {getContentValue(
                    siteSettings.content_blocks,
                    "home.reasons_title",
                  )}
                </p>
                <div className="mt-6 space-y-3">
                  {reasons.map((reason) => (
                    <div key={reason}>{reason}</div>
                  ))}
                </div>
              </div>
            </div>

            <div className={styles.darkCard}>
              <h2 className="text-3xl font-bold text-white">
                {getContentValue(
                  siteSettings.content_blocks,
                  "team_page.cta_title",
                )}
              </h2>
              <p className="mt-4">
                {getContentValue(
                  siteSettings.content_blocks,
                  "team_page.cta_description",
                )}
              </p>
              <div className={styles.buttonRow}>
                <a
                  href={buildWhatsAppHref(
                    siteSettings.whatsapp_phone,
                    getContentValue(
                      siteSettings.content_blocks,
                      "team_page.cta_primary_message",
                    ),
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className={styles.primaryButton}
                >
                  {getContentValue(
                    siteSettings.content_blocks,
                    "team_page.cta_primary_label",
                  )}
                </a>
                <Link
                  href="/contact#branches"
                  className={styles.secondaryButton}
                >
                  {getContentValue(
                    siteSettings.content_blocks,
                    "team_page.cta_secondary_label",
                  )}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
