import AdminBranchesManager from "@/components/AdminBranchesManager";
import { getSiteSettings } from "@/lib/api";

export const metadata = {
  title: "Cabang Admin | BENGKEL HP",
};

export default async function AdminBranchesPage() {
  const siteSettings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <p className="text-sm font-semibold text-primary">
          Modul cabang & peta
        </p>
        <h1 className="mt-2 text-3xl font-black text-dark">
          Cabang operasional
        </h1>
        <p className="mt-3 max-w-3xl text-gray-600">
          Data cabang dan tautan peta sekarang dikelola dari panel admin lalu
          disimpan ke struktur migrasi baru di Laravel.
        </p>
      </section>

      <AdminBranchesManager
        initialBranches={siteSettings.branches || []}
        siteSettings={siteSettings}
      />
    </div>
  );
}
