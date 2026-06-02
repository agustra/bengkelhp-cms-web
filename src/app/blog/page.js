import Link from "next/link";
import {
  getCategories,
  getPostsPage,
  getSiteSettings,
  getTags,
} from "@/lib/api";
import { getContentValue } from "@/lib/siteContent";

export const dynamic = "force-dynamic";

const DEFAULT_BLOG_PER_PAGE = 9;
const BLOG_PER_PAGE_OPTIONS = [6, 9, 12, 18];

export async function generateMetadata() {
  const siteSettings = await getSiteSettings();

  return {
    title: getContentValue(siteSettings.content_blocks, "metadata.blog_title"),
    description: getContentValue(
      siteSettings.content_blocks,
      "metadata.blog_description",
    ),
  };
}

function normalizeSearchList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === "string") {
    return value
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function toggleFilterItem(items, item) {
  return items.includes(item)
    ? items.filter((entry) => entry !== item)
    : [...items, item];
}

function buildFilterHref({
  categories = [],
  tags = [],
  taxonomyMode = "any",
  page = 1,
  perPage = DEFAULT_BLOG_PER_PAGE,
}) {
  const params = new URLSearchParams();

  categories.forEach((category) => params.append("category", category));
  tags.forEach((tag) => params.append("tag", tag));

  if (taxonomyMode && taxonomyMode !== "any") {
    params.set("taxonomy_mode", taxonomyMode);
  }

  if (page > 1) {
    params.set("page", String(page));
  }

  if (perPage !== DEFAULT_BLOG_PER_PAGE) {
    params.set("per_page", String(perPage));
  }

  const query = params.toString();
  return query ? `/blog?${query}` : "/blog";
}

export default async function BlogPage({ searchParams }) {
  const resolvedSearchParams = (await searchParams) || {};
  const activeCategorySlugs = normalizeSearchList(
    resolvedSearchParams.category,
  );
  const activeTagSlugs = normalizeSearchList(resolvedSearchParams.tag);
  const activeTaxonomyMode =
    typeof resolvedSearchParams.taxonomy_mode === "string" &&
    resolvedSearchParams.taxonomy_mode === "all"
      ? "all"
      : "any";
  const activePage = Math.max(
    1,
    Number.parseInt(String(resolvedSearchParams.page || "1"), 10) || 1,
  );
  const activePerPage = BLOG_PER_PAGE_OPTIONS.includes(
    Number.parseInt(
      String(resolvedSearchParams.per_page || DEFAULT_BLOG_PER_PAGE),
      10,
    ),
  )
    ? Number.parseInt(
        String(resolvedSearchParams.per_page || DEFAULT_BLOG_PER_PAGE),
        10,
      )
    : DEFAULT_BLOG_PER_PAGE;

  const [postsPage, siteSettings, categories, tags] = await Promise.all([
    getPostsPage({
      category: activeCategorySlugs,
      tag: activeTagSlugs,
      taxonomy_mode: activeTaxonomyMode,
      page: activePage,
      per_page: activePerPage,
    }),
    getSiteSettings(),
    getCategories(),
    getTags(),
  ]);
  const posts = postsPage.items;
  const pagination = postsPage.pagination;
  const hasActiveFilters = Boolean(
    activeCategorySlugs.length > 0 || activeTagSlugs.length > 0,
  );
  const featuredPost = activePage === 1 ? posts[0] : null;
  const otherPosts = activePage === 1 ? posts.slice(1) : posts;

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white px-6 py-10 shadow-sm dark:border-gray-800 dark:bg-dark-card md:px-10 md:py-14">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative max-w-3xl">
          <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-sm font-semibold text-yellow-700 dark:text-primary">
            {getContentValue(
              siteSettings.content_blocks,
              "blog_page.hero_badge",
            )}
          </span>
          <h1 className="mt-4 text-4xl font-extrabold text-dark dark:text-light md:text-5xl">
            {getContentValue(
              siteSettings.content_blocks,
              "blog_page.hero_title",
            )}
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            {getContentValue(
              siteSettings.content_blocks,
              "blog_page.hero_description",
            )}
          </p>
        </div>
      </section>

      {posts.length === 0 && !hasActiveFilters ? (
        <div className="mt-10 rounded-2xl bg-gray-50 p-10 text-center dark:bg-gray-800">
          <p className="text-gray-500">
            {getContentValue(
              siteSettings.content_blocks,
              "blog_page.empty_label",
            )}
          </p>
        </div>
      ) : (
        <>
          <section className="mt-10 rounded-3xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-dark-card">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-dark dark:text-light">
                  {getContentValue(
                    siteSettings.content_blocks,
                    "blog_page.filters_title",
                  )}
                </h2>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  {hasActiveFilters
                    ? `${pagination.total} artikel cocok dengan filter aktif.`
                    : `${pagination.total} artikel tersedia untuk dijelajahi.`}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                    {getContentValue(
                      siteSettings.content_blocks,
                      "blog_page.per_page_label",
                    )}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {BLOG_PER_PAGE_OPTIONS.map((option) => (
                      <Link
                        key={`blog-per-page-${option}`}
                        href={buildFilterHref({
                          categories: activeCategorySlugs,
                          tags: activeTagSlugs,
                          taxonomyMode: activeTaxonomyMode,
                          page: 1,
                          perPage: option,
                        })}
                        className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                          activePerPage === option
                            ? "bg-primary text-dark"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                        }`}
                      >
                        {option}
                      </Link>
                    ))}
                  </div>
                </div>
                <Link
                  href="/blog"
                  className="text-sm font-bold text-primary hover:underline"
                >
                  {getContentValue(
                    siteSettings.content_blocks,
                    "blog_page.clear_filter_label",
                  )}
                </Link>
              </div>
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <div>
                <p className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {getContentValue(
                    siteSettings.content_blocks,
                    "blog_page.categories_title",
                  )}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={buildFilterHref({
                      categories: [],
                      tags: activeTagSlugs,
                      taxonomyMode: activeTaxonomyMode,
                      page: 1,
                      perPage: activePerPage,
                    })}
                    className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                      activeCategorySlugs.length === 0
                        ? "bg-primary text-dark"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                    }`}
                  >
                    {getContentValue(
                      siteSettings.content_blocks,
                      "blog_page.all_filter_label",
                    )}
                  </Link>
                  {categories.map((item) => (
                    <Link
                      key={`category-filter-${item.slug}`}
                      href={buildFilterHref({
                        categories: toggleFilterItem(
                          activeCategorySlugs,
                          item.slug,
                        ),
                        tags: activeTagSlugs,
                        taxonomyMode: activeTaxonomyMode,
                        page: 1,
                        perPage: activePerPage,
                      })}
                      className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                        activeCategorySlugs.includes(item.slug)
                          ? "bg-primary text-dark"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                      }`}
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
                {activeCategorySlugs.length > 1 ? (
                  <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                    {activeTaxonomyMode === "all"
                      ? getContentValue(
                          siteSettings.content_blocks,
                          "blog_page.taxonomy_mode_all_hint",
                        )
                      : getContentValue(
                          siteSettings.content_blocks,
                          "blog_page.taxonomy_mode_any_hint",
                        )}
                  </p>
                ) : null}
              </div>

              <div>
                <p className="mb-3 text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {getContentValue(
                    siteSettings.content_blocks,
                    "blog_page.tags_title",
                  )}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={buildFilterHref({
                      categories: activeCategorySlugs,
                      tags: [],
                      taxonomyMode: activeTaxonomyMode,
                      page: 1,
                      perPage: activePerPage,
                    })}
                    className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                      activeTagSlugs.length === 0
                        ? "bg-primary text-dark"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                    }`}
                  >
                    {getContentValue(
                      siteSettings.content_blocks,
                      "blog_page.all_filter_label",
                    )}
                  </Link>
                  {tags.map((item) => (
                    <Link
                      key={`tag-filter-${item.slug}`}
                      href={buildFilterHref({
                        categories: activeCategorySlugs,
                        tags: toggleFilterItem(activeTagSlugs, item.slug),
                        taxonomyMode: activeTaxonomyMode,
                        page: 1,
                        perPage: activePerPage,
                      })}
                      className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                        activeTagSlugs.includes(item.slug)
                          ? "bg-primary text-dark"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                      }`}
                    >
                      #{item.name}
                    </Link>
                  ))}
                </div>
                {activeTagSlugs.length > 1 ? (
                  <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                    {activeTaxonomyMode === "all"
                      ? getContentValue(
                          siteSettings.content_blocks,
                          "blog_page.taxonomy_mode_all_hint",
                        )
                      : getContentValue(
                          siteSettings.content_blocks,
                          "blog_page.taxonomy_mode_any_hint",
                        )}
                  </p>
                ) : null}
              </div>
            </div>

            {(activeCategorySlugs.length > 1 || activeTagSlugs.length > 1) && (
              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-gray-200 pt-5 dark:border-gray-800">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  {getContentValue(
                    siteSettings.content_blocks,
                    "blog_page.taxonomy_mode_label",
                  )}
                </span>
                <Link
                  href={buildFilterHref({
                    categories: activeCategorySlugs,
                    tags: activeTagSlugs,
                    taxonomyMode: "any",
                    page: 1,
                    perPage: activePerPage,
                  })}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                    activeTaxonomyMode === "any"
                      ? "bg-primary text-dark"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                  }`}
                >
                  {getContentValue(
                    siteSettings.content_blocks,
                    "blog_page.taxonomy_mode_any_label",
                  )}
                </Link>
                <Link
                  href={buildFilterHref({
                    categories: activeCategorySlugs,
                    tags: activeTagSlugs,
                    taxonomyMode: "all",
                    page: 1,
                    perPage: activePerPage,
                  })}
                  className={`rounded-full px-3 py-1.5 text-sm font-semibold transition-colors ${
                    activeTaxonomyMode === "all"
                      ? "bg-primary text-dark"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                  }`}
                >
                  {getContentValue(
                    siteSettings.content_blocks,
                    "blog_page.taxonomy_mode_all_label",
                  )}
                </Link>
              </div>
            )}
          </section>

          {posts.length === 0 ? (
            <div className="mt-10 rounded-2xl bg-gray-50 p-10 text-center dark:bg-gray-800">
              <p className="text-gray-500">
                {getContentValue(
                  siteSettings.content_blocks,
                  hasActiveFilters
                    ? "blog_page.filtered_empty_label"
                    : "blog_page.empty_label",
                )}
              </p>
            </div>
          ) : (
            <>
              {featuredPost && (
                <section className="mt-10">
                  <div className="mb-5 flex items-center justify-between gap-4">
                    <h2 className="text-2xl font-bold text-dark dark:text-light">
                      {getContentValue(
                        siteSettings.content_blocks,
                        "blog_page.featured_title",
                      )}
                    </h2>
                    <span className="text-sm font-semibold text-primary">
                      {getContentValue(
                        siteSettings.content_blocks,
                        "blog_page.featured_label",
                      )}
                    </span>
                  </div>

                  <Link
                    href={`/blog/${featuredPost.slug}`}
                    className="block rounded-3xl border border-gray-200 bg-dark p-8 text-white shadow-lg transition-transform hover:-translate-y-1 dark:border-gray-800"
                  >
                    <div className="mb-3 text-sm font-semibold text-primary">
                      {featuredPost.publish_date ||
                        getContentValue(
                          siteSettings.content_blocks,
                          "blog_page.featured_date_fallback",
                        )}
                    </div>
                    <h3 className="max-w-3xl text-3xl font-extrabold leading-tight">
                      {featuredPost.title}
                    </h3>
                    <div className="mt-4 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
                      {(featuredPost.categories || []).map((item) => (
                        <span
                          key={`featured-category-${item.slug}`}
                          className="rounded-full bg-white/10 px-2.5 py-1 text-white"
                        >
                          {item.name}
                        </span>
                      ))}
                      {(featuredPost.tags || []).map((item) => (
                        <span
                          key={`featured-tag-${item.slug}`}
                          className="rounded-full bg-primary/20 px-2.5 py-1"
                        >
                          #{item.name}
                        </span>
                      ))}
                    </div>
                    <p className="mt-4 max-w-2xl text-gray-300">
                      {featuredPost.excerpt ||
                        getContentValue(
                          siteSettings.content_blocks,
                          "blog_page.featured_excerpt_fallback",
                        )}
                    </p>
                    <span className="mt-6 inline-flex items-center font-bold text-primary">
                      {getContentValue(
                        siteSettings.content_blocks,
                        "blog_page.featured_button_label",
                      )}
                    </span>
                  </Link>
                </section>
              )}

              <section className="mt-12">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-dark dark:text-light">
                    {getContentValue(
                      siteSettings.content_blocks,
                      "blog_page.other_title",
                    )}
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
                  {otherPosts.map((post) => (
                    <article
                      key={post.id}
                      className="flex flex-col justify-between rounded-3xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-dark-card"
                    >
                      <div>
                        <div className="mb-3 text-sm font-bold uppercase tracking-wide text-primary">
                          {post.publish_date ||
                            new Date().toISOString().split("T")[0]}
                        </div>
                        <div className="mb-3 flex flex-wrap gap-2 text-xs font-semibold uppercase tracking-wide text-primary">
                          {(post.categories || []).map((item) => (
                            <Link
                              key={`card-category-${post.slug}-${item.slug}`}
                              href={`/blog/categories/${item.slug}`}
                              className="rounded-full bg-primary/10 px-2.5 py-1 hover:bg-primary/20"
                            >
                              {item.name}
                            </Link>
                          ))}
                          {(post.tags || []).map((item) => (
                            <Link
                              key={`card-tag-${post.slug}-${item.slug}`}
                              href={`/blog/tags/${item.slug}`}
                              className="rounded-full bg-gray-100 px-2.5 py-1 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300"
                            >
                              #{item.name}
                            </Link>
                          ))}
                        </div>
                        <h3 className="mb-3 text-xl font-bold text-dark dark:text-light line-clamp-2">
                          {post.title}
                        </h3>
                        <p className="mb-6 text-gray-600 dark:text-gray-400 line-clamp-3">
                          {post.excerpt ||
                            getContentValue(
                              siteSettings.content_blocks,
                              "blog_page.other_excerpt_fallback",
                            )}
                        </p>
                      </div>
                      <Link
                        href={`/blog/${post.slug}`}
                        className="inline-flex items-center font-bold text-dark transition-colors hover:text-primary dark:text-light"
                      >
                        {getContentValue(
                          siteSettings.content_blocks,
                          "blog_page.other_button_label",
                        )}
                        <svg
                          className="ml-2 h-5 w-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M17 8l4 4m0 0l-4 4m4-4H3"
                          ></path>
                        </svg>
                      </Link>
                    </article>
                  ))}
                </div>

                {pagination.lastPage > 1 ? (
                  <div className="mt-8 flex flex-col gap-4 border-t border-gray-200 pt-6 dark:border-gray-800 md:flex-row md:items-center md:justify-between">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {pagination.from}-{pagination.to} / {pagination.total}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Link
                        href={buildFilterHref({
                          categories: activeCategorySlugs,
                          tags: activeTagSlugs,
                          taxonomyMode: activeTaxonomyMode,
                          page: Math.max(1, activePage - 1),
                          perPage: activePerPage,
                        })}
                        aria-disabled={activePage <= 1}
                        className={`rounded-full border px-3 py-1.5 text-sm font-bold ${
                          activePage <= 1
                            ? "pointer-events-none border-gray-200 text-gray-400 dark:border-gray-800"
                            : "border-gray-300 text-dark hover:border-primary dark:text-light"
                        }`}
                      >
                        {getContentValue(
                          siteSettings.content_blocks,
                          "blog_page.pagination_previous_label",
                        )}
                      </Link>
                      {Array.from(
                        { length: pagination.lastPage },
                        (_, index) => index + 1,
                      )
                        .filter((page) => {
                          return (
                            page === 1 ||
                            page === pagination.lastPage ||
                            Math.abs(page - activePage) <= 1
                          );
                        })
                        .map((page, index, pages) => {
                          const previousPage = pages[index - 1];
                          const needsGap =
                            previousPage && page - previousPage > 1;

                          return (
                            <span
                              key={`blog-page-slot-${page}`}
                              className="flex items-center gap-2"
                            >
                              {needsGap ? (
                                <span className="px-1 text-sm text-gray-400">
                                  ...
                                </span>
                              ) : null}
                              <Link
                                href={buildFilterHref({
                                  categories: activeCategorySlugs,
                                  tags: activeTagSlugs,
                                  taxonomyMode: activeTaxonomyMode,
                                  page,
                                  perPage: activePerPage,
                                })}
                                className={`rounded-full px-3 py-1.5 text-sm font-bold ${
                                  activePage === page
                                    ? "bg-primary text-dark"
                                    : "border border-gray-300 text-dark hover:border-primary dark:text-light"
                                }`}
                              >
                                {page}
                              </Link>
                            </span>
                          );
                        })}
                      <Link
                        href={buildFilterHref({
                          categories: activeCategorySlugs,
                          tags: activeTagSlugs,
                          taxonomyMode: activeTaxonomyMode,
                          page: Math.min(pagination.lastPage, activePage + 1),
                          perPage: activePerPage,
                        })}
                        aria-disabled={activePage >= pagination.lastPage}
                        className={`rounded-full border px-3 py-1.5 text-sm font-bold ${
                          activePage >= pagination.lastPage
                            ? "pointer-events-none border-gray-200 text-gray-400 dark:border-gray-800"
                            : "border-gray-300 text-dark hover:border-primary dark:text-light"
                        }`}
                      >
                        {getContentValue(
                          siteSettings.content_blocks,
                          "blog_page.pagination_next_label",
                        )}
                      </Link>
                    </div>
                  </div>
                ) : null}
              </section>
            </>
          )}
        </>
      )}
    </div>
  );
}
