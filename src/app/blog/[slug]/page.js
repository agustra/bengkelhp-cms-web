import Image from "next/image";
import Link from "next/link";
import { buildAbsoluteUrl, getPostBySlug } from "@/lib/api";

function buildWhatsAppLink(title = "servis HP") {
  const message = `Halo, saya membaca artikel ${title} dan ingin konsultasi lebih lanjut.`;
  return `https://wa.me/6282260264310?text=${encodeURIComponent(message)}`;
}

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const post = await getPostBySlug(resolvedParams.slug);
  const title =
    post?.meta_title ||
    `${post?.title || resolvedParams.slug.replace(/-/g, " ")} | BENGKEL HP`;
  const description =
    post?.meta_description ||
    "Bergerak di bidang perbaikan smartphone termurah, tepercaya, dan bergaransi.";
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
  const post = await getPostBySlug(resolvedParams.slug);

  if (!post) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-32 text-center text-dark dark:text-light">
        <h1 className="mb-4 text-3xl font-bold">Artikel Tidak Ditemukan</h1>
        <p className="mb-8 text-gray-500">
          Wah, tampaknya artikel yang Anda cari sudah dipindahkan atau statusnya
          bukan publik.
        </p>
        <Link href="/blog" className="font-bold text-primary hover:underline">
          ← Kembali ke Blog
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
        Kembali ke Kumpulan Artikel
      </Link>

      <article>
        <header className="rounded-3xl border border-gray-200 bg-white p-7 shadow-sm dark:border-gray-800 dark:bg-dark-card md:p-10">
          <div className="mb-4 flex flex-wrap items-center gap-3 text-sm font-semibold uppercase tracking-wide text-primary">
            <span>{post.publish_date || "Segera"}</span>
            <span className="rounded-full bg-primary/15 px-3 py-1 text-yellow-700 dark:text-primary">
              Artikel Edukasi
            </span>
          </div>
          <h1 className="max-w-4xl text-4xl font-extrabold leading-tight text-dark dark:text-light md:text-5xl">
            {post.title}
          </h1>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Ditulis oleh{" "}
            <span className="font-bold text-primary">Tim Pakar BENGKEL HP</span>
          </p>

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
                Butuh bantuan langsung?
              </h3>
              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                Jika mengalami gejala serupa, Anda bisa konsultasi lebih dulu
                dengan teknisi kami.
              </p>
              <a
                href={buildWhatsAppLink(post.title)}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block rounded-full bg-primary px-5 py-2.5 font-bold text-dark transition-colors hover:bg-primary-hover"
              >
                Chat WhatsApp
              </a>
            </div>

            <div className="rounded-3xl bg-dark p-5 text-white shadow-lg">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                Layanan terkait
              </p>
              <p className="mt-2 text-sm text-gray-300">
                Kunjungi halaman layanan untuk melihat jenis perbaikan yang
                tersedia.
              </p>
              <Link
                href="/services"
                className="mt-4 inline-block font-bold text-primary hover:underline"
              >
                Buka halaman layanan
              </Link>
            </div>
          </aside>
        </div>
      </article>
    </div>
  );
}
