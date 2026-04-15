import AdminShell from "@/components/AdminShell";

export const metadata = {
  title: "Admin | BENGKEL HP",
  description: "Panel admin internal BENGKEL HP berbasis Next.js.",
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
