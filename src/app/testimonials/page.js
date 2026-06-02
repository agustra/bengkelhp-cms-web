import Link from "next/link";
import { buildWhatsAppHref, getSiteSettings } from "@/lib/api";
import { getContentValue } from "@/lib/siteContent";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const siteSettings = await getSiteSettings();

  return {
    title:
      getContentValue(
        siteSettings.content_blocks,
        "metadata.testimonials_title",
      ) ||
      `${getContentValue(siteSettings.content_blocks, "home.testimonials_badge")} | ${
        getContentValue(siteSettings.content_blocks, "metadata.site_name") ||
        siteSettings.site_name
      }`,
    description:
      getContentValue(
        siteSettings.content_blocks,
        "metadata.testimonials_description",
      ) ||
      getContentValue(
        siteSettings.content_blocks,
        "home.testimonials_description",
      ),
  };
}

export default async function TestimonialsPage() {
  const siteSettings = await getSiteSettings();
  const testimonials = siteSettings.testimonials || [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white px-6 py-10 shadow-sm dark:border-gray-800 dark:bg-dark-card md:px-10 md:py-14">
        <div className="absolute left-0 top-0 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative max-w-3xl">
          <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-sm font-semibold text-yellow-700 dark:text-primary">
            {getContentValue(
              siteSettings.content_blocks,
              "testimonials_page.hero_badge",
            )}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold text-dark dark:text-light md:text-5xl">
            {getContentValue(
              siteSettings.content_blocks,
              "testimonials_page.hero_title",
            )}
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            {getContentValue(
              siteSettings.content_blocks,
              "testimonials_page.hero_description",
            )}
          </p>
        </div>
      </section>

      {testimonials.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-gray-50 p-10 text-center dark:bg-gray-800">
          <p className="text-gray-500">
            {getContentValue(
              siteSettings.content_blocks,
              "testimonials_page.empty_label",
            )}
          </p>
        </div>
      ) : (
        <section className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {testimonials.map((item) => (
            <article
              key={`${item.name}-${item.text}`}
              className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-dark-card"
            >
              <div className="mb-4 text-3xl text-primary">&ldquo;</div>
              <p className="text-gray-600 dark:text-gray-400">{item.text}</p>
              <p className="mt-5 text-lg font-bold text-dark dark:text-light">
                {item.name}
              </p>
            </article>
          ))}
        </section>
      )}

      <section className="mt-12 rounded-3xl bg-dark p-8 text-white shadow-lg">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold">
              {getContentValue(
                siteSettings.content_blocks,
                "testimonials_page.cta_title",
              )}
            </h2>
            <p className="mt-3 max-w-2xl text-gray-300">
              {getContentValue(
                siteSettings.content_blocks,
                "testimonials_page.cta_description",
              )}
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <a
              href={buildWhatsAppHref(
                siteSettings.whatsapp_phone,
                getContentValue(
                  siteSettings.content_blocks,
                  "testimonials_page.cta_primary_message",
                ),
              )}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-primary px-7 py-3 text-center font-bold text-dark transition-colors hover:bg-primary-hover"
            >
              {getContentValue(
                siteSettings.content_blocks,
                "testimonials_page.cta_primary_label",
              )}
            </a>
            <Link
              href="/contact#branches"
              className="rounded-full border border-gray-700 px-7 py-3 text-center font-bold text-white transition-colors hover:border-primary"
            >
              {getContentValue(
                siteSettings.content_blocks,
                "testimonials_page.cta_secondary_label",
              )}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
