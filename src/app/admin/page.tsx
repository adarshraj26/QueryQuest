import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { auth } from "@/lib/auth";
import { AdminConsoleClient } from "@/components/admin/AdminConsoleClient";
import { VisualStoryBuilder } from "@/components/admin/VisualStoryBuilder";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Console",
};

export default async function AdminPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <AdminConsoleClient />
        <VisualStoryBuilder />
      </div>
    </AppShell>
  );
}
