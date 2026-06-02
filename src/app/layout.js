import "./globals.css";
import { Poppins } from "next/font/google";
import ClientHeader from "./ClientHeader";
import ClientFooter from "./ClientFooter";
import ToastProvider from "@/components/Toast";
import { buildAbsoluteUrl, getSiteSettings } from "@/lib/api";
import { getContentValue } from "@/lib/siteContent";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export async function generateMetadata() {
  const siteSettings = await getSiteSettings();
  const title = getContentValue(
    siteSettings.content_blocks,
    "metadata.default_title",
  );
  const description = getContentValue(
    siteSettings.content_blocks,
    "metadata.default_description",
  );
  const siteName =
    getContentValue(siteSettings.content_blocks, "metadata.site_name") ||
    siteSettings.site_name;

  return {
    metadataBase: new URL(buildAbsoluteUrl("/")),
    title,
    description,
    alternates: {
      canonical: buildAbsoluteUrl("/"),
    },
    openGraph: {
      title,
      description,
      url: buildAbsoluteUrl("/"),
      siteName,
      locale: "id_ID",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function RootLayout({ children }) {
  const siteSettings = await getSiteSettings();

  return (
    <html lang="id">
      <body
        className={`${poppins.className} antialiased flex min-h-screen flex-col`}
      >
        <ClientHeader
          whatsappPhone={siteSettings.whatsapp_phone}
          siteSettings={siteSettings}
        />
        <main className="flex-grow bg-[#dddddd]">{children}</main>
        <ClientFooter siteSettings={siteSettings} />
        <ToastProvider />
      </body>
    </html>
  );
}
