import "./globals.css";
import ClientHeader from "./ClientHeader";
import ClientFooter from "./ClientFooter";
import ToastProvider from "@/components/Toast";
import { buildAbsoluteUrl, getSiteSettings } from "@/lib/api";

export const metadata = {
  metadataBase: new URL(buildAbsoluteUrl("/")),
  title: "BENGKEL HP | Solusi Perbaikan Smartphone Anda",
  description:
    "Bergerak di bidang jasa perbaikan atau service smartphone di Kota Banda Aceh Indonesia. Mudah, Cepat & Hemat.",
  alternates: {
    canonical: buildAbsoluteUrl("/"),
  },
  openGraph: {
    title: "BENGKEL HP | Solusi Perbaikan Smartphone Anda",
    description:
      "Bergerak di bidang jasa perbaikan atau service smartphone di Kota Banda Aceh Indonesia. Mudah, Cepat & Hemat.",
    url: buildAbsoluteUrl("/"),
    siteName: "BENGKEL HP",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "BENGKEL HP | Solusi Perbaikan Smartphone Anda",
    description:
      "Bergerak di bidang jasa perbaikan atau service smartphone di Kota Banda Aceh Indonesia. Mudah, Cepat & Hemat.",
  },
};

export default async function RootLayout({ children }) {
  const siteSettings = await getSiteSettings();

  return (
    <html lang="id">
      <body className="antialiased flex flex-col min-h-screen">
        <ClientHeader whatsappPhone={siteSettings.whatsapp_phone} />
        <main className="flex-grow">{children}</main>
        <ClientFooter siteSettings={siteSettings} />
        <ToastProvider />
      </body>
    </html>
  );
}
