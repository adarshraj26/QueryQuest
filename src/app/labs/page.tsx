import type { Metadata } from "next";
import { Suspense } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { SqlLabsHubClient } from "@/components/labs/SqlLabsHubClient";
import type { CurriculumMasteryItem } from "@/components/labs/AiAndMissionLabs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Interactive SQL Labs & AI Suite",
};

export default async function SqlLabsPage() {
  const [session, modules] = await Promise.all([
    auth(),
    db.sQLModule.findMany({
      where: { isPublished: true },
      orderBy: { orderIndex: "asc" },
      select: {
        slug: true,
        title: true,
        lessons: {
          where: { isPublished: true },
          select: { id: true },
        },
      },
    }),
  ]);

  const completedSet = new Set<string>();
  if (session?.user?.id) {
    const progress = await db.lessonProgress.findMany({
      where: { userId: session.user.id, completed: true },
      select: { lessonId: true },
    });
    for (const p of progress) completedSet.add(p.lessonId);
  }

  const masteryModules: CurriculumMasteryItem[] = modules.map((m) => {
    const total = m.lessons.length;
    const completed = m.lessons.filter((l) => completedSet.has(l.id)).length;
    return {
      slug: m.slug,
      title: m.title,
      completed,
      total,
      masteryPct: total > 0 ? Math.round((completed / total) * 100) : 0,
    };
  });

  return (
    <AppShell>
      <Suspense fallback={<div className="p-8 text-sm text-[#9AA4B8]">Loading SQL Labs...</div>}>
        <SqlLabsHubClient masteryModules={masteryModules} />
      </Suspense>
    </AppShell>
  );
}
