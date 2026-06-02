import AdminTaxonomiesManager from "@/components/AdminTaxonomiesManager";
import { getCategories, getTags } from "@/lib/api";

export const metadata = {
  title: "Kategori & Tag Admin | BENGKEL HP",
};

export default async function AdminTaxonomiesPage() {
  const [categories, tags] = await Promise.all([getCategories(), getTags()]);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <p className="text-sm font-semibold text-primary">Modul taxonomy</p>
        <h1 className="mt-2 text-3xl font-black text-dark">
          Kategori dan tag artikel
        </h1>
        <p className="mt-3 max-w-3xl text-gray-600">
          Kelola struktur topik blog secara terpisah dari form artikel agar
          klasifikasi konten lebih konsisten, mudah dirapikan, dan tidak selalu
          harus dibuat saat menulis artikel.
        </p>
      </section>

      <AdminTaxonomiesManager
        initialCategories={categories}
        initialTags={tags}
      />
    </div>
  );
}
