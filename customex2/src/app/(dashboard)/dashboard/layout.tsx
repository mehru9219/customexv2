import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { Header } from "@/components/layouts/header";
import {
  DashboardSidebar,
  DashboardMobileNav,
} from "@/components/layouts/dashboard-sidebar";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in?redirect=/dashboard");
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <DashboardMobileNav />
      <div className="flex flex-1">
        <div className="hidden md:block">
          <DashboardSidebar />
        </div>
        <main className="flex-1 bg-gray-50 p-6">{children}</main>
      </div>
    </div>
  );
}
