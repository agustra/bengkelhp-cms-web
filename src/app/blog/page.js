import Link from "next/link";
import { getPosts } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Kabar & Blog | BENGKEL HP",
};

export default async function BlogPage() {
  const posts = await getPosts();
  const featuredPost = posts[0];
  const otherPosts = posts.slice(1);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-3xl border border-gray-200 bg-white px-6 py-10 shadow-sm dark:border-gray-800 dark:bg-dark-card md:px-10 md:py-14">
        <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-primary/20 blur-3xl" />
        <div className="relative max-w-3xl">
          <span className="inline-flex rounded-full bg-primary/15 px-3 py-1 text-sm font-semibold text-yellow-700 dark:text-primary">
            Artikel edukasi & tips
          </span>
          <h1 className="mt-4 text-4xl font-extrabold text-dark dark:text-light md:text-5xl">
            Blog Bengkel HP untuk tips, edukasi, dan panduan servis.
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">
            Konten blog ini membantu pengunjung memahami gejala kerusakan HP,
            perawatan perangkat, dan langkah awal sebelum datang ke teknisi.
          </p>
        </div>
      </section>

      {posts.length === 0 ? (
        <div className="mt-10 rounded-2xl bg-gray-50 p-10 text-center dark:bg-gray-800">
          <p className="text-gray-500">Belum ada artikel diterbitkan.</p>
        </div>
      ) : (
        <>
          {featuredPost && (
            <section className="mt-10">
              <div className="mb-5 flex items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-dark dark:text-light">
                  Artikel unggulan
                </h2>
                <span className="text-sm font-semibold text-primary">
                  Terbaru
                </span>
              </div>

              <Link
                href={`/blog/${featuredPost.slug}`}
                className="block rounded-3xl border border-gray-200 bg-dark p-8 text-white shadow-lg transition-transform hover:-translate-y-1 dark:border-gray-800"
              >
                <div className="mb-3 text-sm font-semibold text-primary">
                  {featuredPost.publish_date || "Artikel terbaru"}
                </div>
                <h3 className="max-w-3xl text-3xl font-extrabold leading-tight">
                  {featuredPost.title}
                </h3>
                <p className="mt-4 max-w-2xl text-gray-300">
                  {featuredPost.excerpt || "Artikel terbaru akan segera hadir."}
                </p>
                <span className="mt-6 inline-flex items-center font-bold text-primary">
                  Baca artikel ini →
                </span>
              </Link>
            </section>
          )}

          <section className="mt-12">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-dark dark:text-light">
                Artikel lainnya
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
                    <h3 className="mb-3 text-xl font-bold text-dark dark:text-light line-clamp-2">
                      {post.title}
                    </h3>
                    <p className="mb-6 text-gray-600 dark:text-gray-400 line-clamp-3">
                      {post.excerpt || "Artikel terbaru akan segera hadir."}
                    </p>
                  </div>
                  <Link
                    href={`/blog/${post.slug}`}
                    className="inline-flex items-center font-bold text-dark transition-colors hover:text-primary dark:text-light"
                  >
                    Baca Selengkapnya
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
          </section>
        </>
      )}
    </div>
  );
}
