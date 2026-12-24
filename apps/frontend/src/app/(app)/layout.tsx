import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { AdminStorefrontBanner } from "@/components/admin/AdminStorefrontBanner";

export default function AppShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <AdminStorefrontBanner />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

