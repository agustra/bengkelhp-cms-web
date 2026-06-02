import AdminSettingsManager from "@/components/AdminSettingsManager";
import { getSiteSettings } from "@/lib/api";

export const metadata = {
  title: "Pengaturan Admin | BENGKEL HP",
};

export default async function AdminSettingsPage() {
  const siteSettings = await getSiteSettings();

  return (
    <div className="space-y-4">
      <section className="rounded-lg border border-gray-200 bg-white px-5 py-4">
        <p className="text-sm font-semibold text-dark">
          Kontrol homepage, identitas bisnis, kontak, dan konten publik.
        </p>
        <p className="mt-1 text-sm text-gray-500">
          Semua pengaturan utama kini dikelompokkan dalam tab agar lebih cepat
          diubah dari panel admin.
        </p>
      </section>

      <AdminSettingsManager initialSettings={siteSettings} />
    </div>
  );
}
