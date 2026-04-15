import AdminSettingsManager from "@/components/AdminSettingsManager";
import { getSiteSettings } from "@/lib/api";

export const metadata = {
  title: "Pengaturan Admin | BENGKEL HP",
};

export default async function AdminSettingsPage() {
  const siteSettings = await getSiteSettings();

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <p className="text-sm font-semibold text-primary">Pengaturan situs</p>
        <h1 className="mt-2 text-3xl font-black text-dark">
          Kontrol homepage & identitas bisnis
        </h1>
        <p className="mt-3 max-w-3xl text-gray-600">
          Hero, kontak, alasan pelanggan, testimoni, dan identitas bisnis kini
          bisa diperbarui langsung dari admin.
        </p>
      </section>

      <AdminSettingsManager initialSettings={siteSettings} />
    </div>
  );
}
