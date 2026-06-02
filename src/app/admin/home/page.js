import AdminHomeManager from "@/components/AdminHomeManager";
import { getSiteSettings } from "@/lib/api";

export const metadata = {
  title: "Pengaturan Home | BENGKEL HP Admin",
};

export default async function AdminHomePage() {
  const siteSettings = await getSiteSettings();

  return <AdminHomeManager initialSettings={siteSettings} />;
}
