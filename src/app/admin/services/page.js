import AdminServicesManager from "@/components/AdminServicesManager";
import { getServices } from "@/lib/api";

export const metadata = {
  title: "Layanan Admin | BENGKEL HP",
};

export default async function AdminServicesPage() {
  const services = await getServices();

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-gray-200 bg-white p-6 shadow-sm md:p-8">
        <p className="text-sm font-semibold text-primary">Modul layanan</p>
        <h1 className="mt-2 text-3xl font-black text-dark">
          Manajemen layanan servis
        </h1>
        <p className="mt-3 max-w-3xl text-gray-600">
          Katalog layanan hasil migrasi sekarang bisa dikelola langsung dari
          admin dan tersimpan ke Laravel API.
        </p>
      </section>

      <AdminServicesManager initialServices={services} />
    </div>
  );
}
