import AdminPostsManager from "@/components/AdminPostsManager";
import { getPosts } from "@/lib/api";

export const metadata = {
  title: "Artikel Admin | BENGKEL HP",
};

export default async function AdminPostsPage() {
  const posts = await getPosts();

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <p className="text-sm font-semibold text-primary">Modul artikel</p>
        <h1 className="mt-2 text-3xl font-black text-dark">
          Arsip artikel & SEO
        </h1>
        <p className="mt-3 max-w-3xl text-gray-600">
          Konten lama kini bisa ditambah, diubah, dan dihapus langsung dari
          panel admin tanpa melepas slug serta metadata SEO yang sudah ada.
        </p>
      </section>

      <AdminPostsManager initialPosts={posts} />
    </div>
  );
}
