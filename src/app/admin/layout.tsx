import type { Metadata } from "next";
import { AdminSidebar } from "@/components/admin-sidebar";

export const metadata: Metadata = {
    title: "Admin Dashboard - Sportscar Hub",
    description: "Manage your sportscar inventory.",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <AdminSidebar />
      <div className="flex flex-col">
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
            {children}
        </main>
      </div>
    </div>
  );
}
