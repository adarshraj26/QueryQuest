import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { StudioHubClient } from "@/components/labs/StudioHubClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "QueryQuest Studio",
};

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ lab?: string }>;
}) {
  const sp = await searchParams;
  const session = await auth();
  let totalXp = 90;
  if (session?.user?.id) {
    const profile = await db.userProfile.findUnique({
      where: { userId: session.user.id },
      select: { totalXp: true },
    });
    if (profile) totalXp = profile.totalXp;
  }

  return (
    <AppShell>
      <StudioHubClient initialLab={sp.lab} totalXp={totalXp} />
    </AppShell>
  );
}
