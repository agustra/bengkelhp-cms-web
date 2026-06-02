import AdminPostsManager from "@/components/AdminPostsManager";
import { getCategories, getPostsPage, getTags } from "@/lib/api";

export const metadata = {
  title: "Artikel Admin | BENGKEL HP",
};

export default async function AdminPostsPage() {
  const [postsPage, categories, tags] = await Promise.all([
    getPostsPage({ page: 1, per_page: 12 }),
    getCategories(),
    getTags(),
  ]);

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

      <AdminPostsManager
        initialPosts={postsPage.items}
        initialPagination={postsPage.pagination}
        initialCategories={categories}
        initialTags={tags}
      />
    </div>
  );
}
