import AdminShell from "@/components/Admin/AdminShell";

export const metadata = {
  title: "Admin | 4Impact",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
