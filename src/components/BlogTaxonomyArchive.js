import Link from "next/link";
import { getContentValue } from "@/lib/siteContent";

export default function BlogTaxonomyArchive({
  archive,
  siteSettings,
  type,
  siblingCategories = [],
  siblingTags = [],
}) {
  const entity = archive?.[type];
  const posts = archive?.posts || [];
  const isCategory = type === "category";
  const relatedItems = (isCategory ? siblingTags : siblingCategories).filter(
    (item) => item.slug !== entity?.slug,
  );

  if (!entity) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-32 text-center text-dark dark:text-light">
        <h1 className="mb-4 text-3xl font-bold">
          {getContentValue(
            siteSettings.content_blocks,
            "taxonomy_page.not_found_title",
          )}
        </h1>
        <p className="mb-8 text-gray-500">
          {getContentValue(
            siteSettings.content_blocks,
            "taxonomy_page.not_found_description",
          )}
        </p>
        <Link href="/blog" className="font-bold text-primary hover:underline">
          {getContentValue(
            siteSettings.content_blocks,
            "taxonomy_page.not_found_button_label",
          )}
        </Link>
      </div>
    );
  }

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
        {getContentValue(
          siteSettings.content_blocks,
          "taxonomy_page.back_label",
        )}
      </Link>

      <section className="relative mt-6 overflow-hidden rounded-3xl border border-gray-200 bg-white px-6 py-10 shadow-sm dark:border-gray-800 dark:bg-dark-card md:px-10 md:py-14">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative max-w-3xl">
          <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-sm font-semibold text-yellow-700 dark:text-primary">
            {getContentValue(
              siteSettings.content_blocks,
              isCategory
                ? "taxonomy_page.category_badge"
                : "taxonomy_page.tag_badge",
            )}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold text-dark dark:text-light md:text-5xl">
            {getContentValue(
              siteSettings.content_blocks,
              isCategory
                ? "taxonomy_page.category_title_prefix"
                : "taxonomy_page.tag_title_prefix",
            )}{" "}
            <span className="text-primary">{entity.name}</span>
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            {getContentValue(
              siteSettings.content_blocks,
              "taxonomy_page.description_suffix",
            )}
          </p>
          <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-primary">
            {posts.length}{" "}
            {getContentValue(
              siteSettings.content_blocks,
              "taxonomy_page.posts_count_suffix",
            )}
          </p>
        </div>
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          {posts.length === 0 ? (
            <div className="rounded-2xl bg-gray-50 p-10 text-center dark:bg-gray-800">
              <p className="text-gray-500">
                {getContentValue(
                  siteSettings.content_blocks,
                  "taxonomy_page.empty_label",
                )}
              </p>
            </div>
          ) : (
            <section className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-2">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="flex flex-col justify-between rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-dark-card"
                >
                  <div>
                    <div className="mb-3 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
                      <span>
                        {post.publish_date ||
                          new Date().toISOString().split("T")[0]}
                      </span>
                      {(isCategory ? post.tags : post.categories).map(
                        (item) => (
                          <span
                            key={`${post.slug}-${item.slug}`}
                            className="rounded-full bg-primary/10 px-2.5 py-1"
                          >
                            {item.name}
                          </span>
                        ),
                      )}
                    </div>
                    <h2 className="text-xl font-bold text-dark dark:text-light line-clamp-2">
                      {post.title}
                    </h2>
                    <p className="mt-3 text-gray-600 dark:text-gray-400 line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="mt-6 inline-flex items-center font-bold text-dark transition-colors hover:text-primary dark:text-light"
                  >
                    {getContentValue(
                      siteSettings.content_blocks,
                      "taxonomy_page.read_more_label",
                    )}
                  </Link>
                </article>
              ))}
            </section>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24">
          <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-dark-card">
            <h3 className="text-lg font-bold text-dark dark:text-light">
              {getContentValue(
                siteSettings.content_blocks,
                isCategory
                  ? "taxonomy_page.related_tags_title"
                  : "taxonomy_page.related_categories_title",
              )}
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {relatedItems.length > 0 ? (
                relatedItems.map((item) => (
                  <Link
                    key={`related-${type}-${item.slug}`}
                    href={
                      isCategory
                        ? `/blog/tags/${item.slug}`
                        : `/blog/categories/${item.slug}`
                    }
                    className="rounded-full bg-gray-100 px-3 py-1.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                  >
                    {isCategory ? `#${item.name}` : item.name}
                  </Link>
                ))
              ) : (
                <p className="text-sm text-gray-500">
                  {getContentValue(
                    siteSettings.content_blocks,
                    "taxonomy_page.empty_label",
                  )}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-3xl bg-dark p-5 text-white shadow-lg">
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">
              {getContentValue(
                siteSettings.content_blocks,
                isCategory
                  ? "taxonomy_page.browse_tags_label"
                  : "taxonomy_page.browse_categories_label",
              )}
            </p>
            <p className="mt-2 text-sm text-gray-300">
              {getContentValue(
                siteSettings.content_blocks,
                "taxonomy_page.description_suffix",
              )}
            </p>
            <Link
              href="/blog"
              className="mt-4 inline-block font-bold text-primary hover:underline"
            >
              {getContentValue(
                siteSettings.content_blocks,
                "taxonomy_page.back_label",
              )}
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
