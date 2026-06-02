import Link from "next/link";
import { getCategories, getSiteSettings } from "@/lib/api";
import { getContentValue } from "@/lib/siteContent";

export const dynamic = "force-dynamic";

export async function generateMetadata() {
  const siteSettings = await getSiteSettings();
  const siteName =
    getContentValue(siteSettings.content_blocks, "metadata.site_name") ||
    siteSettings.site_name;

  return {
    title: `${getContentValue(siteSettings.content_blocks, "taxonomy_page.browse_categories_label")} | ${siteName}`,
    description:
      getContentValue(
        siteSettings.content_blocks,
        "taxonomy_page.description_suffix",
      ) || "Jelajahi seluruh kategori artikel yang tersedia.",
  };
}

export default async function BlogCategoriesPage() {
  const [siteSettings, categories] = await Promise.all([
    getSiteSettings(),
    getCategories(),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <Link
        href="/blog"
        className="inline-flex items-center text-gray-500 transition-colors hover:text-primary dark:text-gray-400"
      >
        <svg
          className="mr-2 h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M7 16l-4-4m0 0l4-4m-4 4h18"
          ></path>
        </svg>
        {getContentValue(siteSettings.content_blocks, "taxonomy_page.back_label")}
      </Link>

      <section className="relative mt-6 overflow-hidden rounded-3xl border border-gray-200 bg-white px-6 py-10 shadow-sm dark:border-gray-800 dark:bg-dark-card md:px-10 md:py-14">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative max-w-3xl">
          <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-sm font-semibold text-yellow-700 dark:text-primary">
            {getContentValue(
              siteSettings.content_blocks,
              "taxonomy_page.category_badge",
            )}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold text-dark dark:text-light md:text-5xl">
            {getContentValue(
              siteSettings.content_blocks,
              "taxonomy_page.browse_categories_label",
            )}
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            {getContentValue(
              siteSettings.content_blocks,
              "taxonomy_page.description_suffix",
            )}
          </p>
        </div>
      </section>

      <section className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {categories.length > 0 ? (
          categories.map((category) => (
            <Link
              key={category.slug}
              href={`/blog/categories/${category.slug}`}
              className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg dark:border-gray-800 dark:bg-dark-card"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                    Category
                  </p>
                  <h2 className="mt-2 text-2xl font-bold text-dark dark:text-light">
                    {category.name}
                  </h2>
                </div>
                <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-bold text-yellow-700 dark:text-primary">
                  {category.posts_count}
                </span>
              </div>
              <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                {getContentValue(
                  siteSettings.content_blocks,
                  "taxonomy_page.posts_count_suffix",
                )}
              </p>
            </Link>
          ))
        ) : (
          <div className="rounded-2xl bg-gray-50 p-10 text-center text-gray-500 dark:bg-gray-800 md:col-span-2 xl:col-span-3">
            {getContentValue(siteSettings.content_blocks, "taxonomy_page.empty_label")}
          </div>
        )}
      </section>
    </div>
  );
}