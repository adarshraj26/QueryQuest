import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { MysteryWorkspace } from "@/components/mystery/MysteryWorkspace";

export const dynamic = "force-dynamic";

export default async function MysteryDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  const mc = await db.mysteryCase.findUnique({
    where: { slug },
    include: {
      dataset: { select: { slug: true } },
      clues: { orderBy: { orderIndex: "asc" } },
    },
  });
  if (!mc) notFound();

  let prog = null;
  if (session?.user?.id) {
    prog = await db.mysteryProgress.findUnique({
      where: {
        userId_mysteryCaseId: {
          userId: session.user.id,
          mysteryCaseId: mc.id,
        },
      },
    });
  }

  const starterIds = mc.clues.filter((c) => c.isStarter).map((c) => c.id);
  const solved = prog?.status === "SOLVED";

  return (
    <AppShell>
      <MysteryWorkspace
        mystery={{
          id: mc.id,
          slug: mc.slug,
          caseNumber: mc.caseNumber,
          title: mc.title,
          subtitle: mc.subtitle,
          difficulty: mc.difficulty,
          storyIntroMd: mc.storyIntroMd,
          briefingMd: mc.briefingMd,
          objectives: (mc.objectivesJson as string[]) ?? [],
          suspects:
            (mc.suspectsJson as Array<{ name: string; role: string; note: string }>) ??
            [],
          datasetSlug: mc.dataset.slug,
          finalQuestionPrompt: mc.finalQuestionPrompt,
          hints: (mc.hintsJson as string[]) ?? [],
          xpReward: mc.xpReward,
          clues: mc.clues.map((c) => ({
            id: c.id,
            orderIndex: c.orderIndex,
            title: c.title,
            description: c.description,
            clueText: c.clueText,
            isStarter: c.isStarter,
          })),
          initialSolved: solved,
          initialUnlockedClueIds: prog?.unlockedClueIds ?? starterIds,
          initialJournalNotes: prog?.journalNotes ?? "",
          solutionExplanation: solved ? mc.solutionExplanation : null,
        }}
      />
    </AppShell>
  );
}
