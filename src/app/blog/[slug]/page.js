import Image from "next/image";
import Link from "next/link";
import {
  buildAbsoluteUrl,
  buildWhatsAppHref,
  getPostBySlug,
  getSiteSettings,
} from "@/lib/api";
import { getContentValue } from "@/lib/siteContent";

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const [post, siteSettings] = await Promise.all([
    getPostBySlug(resolvedParams.slug),
    getSiteSettings(),
  ]);
  const siteName =
    getContentValue(siteSettings.content_blocks, "metadata.site_name") ||
    siteSettings.site_name;
  const title =
    post?.meta_title ||
    `${post?.title || resolvedParams.slug.replace(/-/g, " ")} | ${siteName}`;
  const description =
    post?.meta_description ||
    getContentValue(
      siteSettings.content_blocks,
      "metadata.default_description",
    );
  const image = post?.og_image || post?.featured_image || "";
  const canonical =
    post?.canonical || buildAbsoluteUrl(`/blog/${resolvedParams.slug}`);

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "article",
      images: image ? [buildAbsoluteUrl(image)] : [],
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      images: image ? [buildAbsoluteUrl(image)] : [],
    },
  };
}

export default async function BlogPost({ params }) {
  const resolvedParams = await params;
  const [post, siteSettings] = await Promise.all([
    getPostBySlug(resolvedParams.slug),
    getSiteSettings(),
  ]);

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-32 text-center text-dark dark:text-light">
        <h1 className="mb-4 text-3xl font-bold">
          {getContentValue(
            siteSettings.content_blocks,
            "blog_detail.not_found_title",
          )}
        </h1>
        <p className="mb-8 text-gray-500">
          {getContentValue(
            siteSettings.content_blocks,
            "blog_detail.not_found_description",
          )}
        </p>
        <Link href="/blog" className="font-bold text-primary hover:underline">
          {getContentValue(
            siteSettings.content_blocks,
            "blog_detail.not_found_button_label",
          )}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <Link
        href="/blog"
        className="mb-8 inline-flex items-center text-gray-500 transition-colors hover:text-primary dark:text-gray-400"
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
          "blog_detail.back_list_label",
        )}
      </Link>

      <article>
        <header className="rounded-3xl border border-gray-200 bg-white p-7 shadow-sm dark:border-gray-800 dark:bg-dark-card md:p-10">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm font-semibold uppercase tracking-wide text-primary">
            <span>
              {post.publish_date ||
                getContentValue(
                  siteSettings.content_blocks,
                  "blog_detail.publish_fallback",
                )}
            </span>
            <span className="rounded-full bg-primary/15 px-3 py-1 text-yellow-700 dark:text-primary">
              {getContentValue(
                siteSettings.content_blocks,
                "blog_detail.article_badge",
              )}
            </span>
          </div>
          <h1 className="max-w-4xl text-4xl font-extrabold leading-tight text-dark dark:text-light md:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            {getContentValue(
              siteSettings.content_blocks,
              "blog_detail.author_prefix",
            )}{" "}
            <span className="font-bold text-primary">
              {getContentValue(
                siteSettings.content_blocks,
                "blog_detail.author_name",
              )}
            </span>
          </p>
          {post.categories?.length || post.tags?.length ? (
            <div className="mt-5 flex flex-wrap gap-3">
              {(post.categories || []).map((item) => (
                <Link
                  key={`post-category-${item.slug}`}
                  href={`/blog/categories/${item.slug}`}
                  className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary"
                >
                  {item.name}
                </Link>
              ))}
              {(post.tags || []).map((item) => (
                <Link
                  key={`post-tag-${item.slug}`}
                  href={`/blog/tags/${item.slug}`}
                  className="rounded-full bg-gray-100 px-3 py-1 text-sm font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                >
                  #{item.name}
                </Link>
              ))}
            </div>
          ) : null}

          {post.featured_image && (
            <div className="mt-8 overflow-hidden rounded-3xl border border-gray-100 shadow-sm dark:border-gray-800">
              <Image
                src={post.featured_image}
                alt={post.title}
                width={1200}
                height={675}
                sizes="100vw"
                className="max-h-[500px] w-full object-cover"
              />
            </div>
          )}
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_280px]">
          <div className="rounded-3xl border border-gray-200 bg-white p-7 shadow-sm dark:border-gray-800 dark:bg-dark-card md:p-10">
            <div
              className="quill-content prose prose-lg prose-yellow max-w-none text-gray-700 dark:prose-invert dark:text-gray-300"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </div>

          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-primary/20 bg-primary/10 p-5">
              <h3 className="text-xl font-bold text-dark dark:text-light">
                {getContentValue(
                  siteSettings.content_blocks,
                  "blog_detail.cta_title",
                )}
              </h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                {getContentValue(
                  siteSettings.content_blocks,
                  "blog_detail.cta_description",
                )}
              </p>
              <a
                href={buildWhatsAppHref(
                  siteSettings.whatsapp_phone,
                  getContentValue(
                    siteSettings.content_blocks,
                    "blog_detail.cta_button_message",
                  ).replace("{title}", post.title),
                )}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block rounded-full bg-primary px-5 py-2.5 font-bold text-dark transition-colors hover:bg-primary-hover"
              >
                {getContentValue(
                  siteSettings.content_blocks,
                  "blog_detail.cta_button_label",
                )}
              </a>
            </div>

            <div className="rounded-3xl bg-dark p-5 text-white shadow-lg">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                {getContentValue(
                  siteSettings.content_blocks,
                  "blog_detail.related_badge",
                )}
              </p>
              <p className="mt-2 text-sm text-gray-300">
                {getContentValue(
                  siteSettings.content_blocks,
                  "blog_detail.related_description",
                )}
              </p>
              <Link
                href="/services"
                className="mt-4 inline-block font-bold text-primary hover:underline"
              >
                {getContentValue(
                  siteSettings.content_blocks,
                  "blog_detail.related_button_label",
                )}
              </Link>
            </div>

            {post.categories?.length ? (
              <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-dark-card">
                <h3 className="text-lg font-bold text-dark dark:text-light">
                  {getContentValue(
                    siteSettings.content_blocks,
                    "blog_detail.categories_title",
                  )}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {post.categories.map((item) => (
                    <Link
                      key={`aside-category-${item.slug}`}
                      href={`/blog/categories/${item.slug}`}
                      className="rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary"
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}

            {post.tags?.length ? (
              <div className="rounded-3xl border border-gray-200 bg-white p-5 shadow-sm dark:border-gray-800 dark:bg-dark-card">
                <h3 className="text-lg font-bold text-dark dark:text-light">
                  {getContentValue(
                    siteSettings.content_blocks,
                    "blog_detail.tags_title",
                  )}
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {post.tags.map((item) => (
                    <Link
                      key={`aside-tag-${item.slug}`}
                      href={`/blog/tags/${item.slug}`}
                      className="rounded-full bg-gray-100 px-3 py-1 text-sm font-semibold text-gray-600 dark:bg-gray-800 dark:text-gray-300"
                    >
                      #{item.name}
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </aside>
        </div>
      </article>
    </div>
  );
}
