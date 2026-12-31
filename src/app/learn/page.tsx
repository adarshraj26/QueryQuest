import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { getCachedModules } from "@/lib/cached-content";
import { LearnCurriculumClient } from "@/components/learn/LearnCurriculumClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Learn SQL Curriculum",
};

export default async function LearnIndexPage() {
  const [session, modules] = await Promise.all([
    auth(),
    getCachedModules(),
  ]);

  const completedIds = new Set<string>();
  let streakDays = 0;
  if (session?.user?.id) {
    const [prog, streak] = await Promise.all([
      db.lessonProgress.findMany({
        where: { userId: session.user.id, completed: true },
        select: { lessonId: true },
      }),
      db.userStreak.findUnique({
        where: { userId: session.user.id },
        select: { currentStreak: true },
      }),
    ]);
    for (const p of prog) completedIds.add(p.lessonId);
    streakDays = streak?.currentStreak ?? 0;
  }

  return (
    <AppShell>
      <LearnCurriculumClient
        isSignedIn={Boolean(session?.user)}
        streakDays={streakDays}
        modules={modules.map((mod) => ({
          id: mod.id,
          slug: mod.slug,
          title: mod.title,
          description: mod.description,
          orderIndex: mod.orderIndex,
          estimatedMinutes: mod.estimatedMinutes,
          isDialectComparison: mod.isDialectComparison,
          lessons: mod.lessons.map((l) => ({
            id: l.id,
            slug: l.slug,
            title: l.title,
            isFreePreview: l.isFreePreview,
            completed: completedIds.has(l.id),
          })),
        }))}
      />
    </AppShell>
  );
}
