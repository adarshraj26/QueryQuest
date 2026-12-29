import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import {
  ChallengeSolverClient,
  type ChallengeSolverData,
} from "@/components/challenges/ChallengeSolverClient";
import { buildChallengeTutorial } from "@/lib/challenge-tutorial";
import type { AlternativeApproach } from "@/data/challenges/types";

export const dynamic = "force-dynamic";

export default async function ChallengeDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ timed?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const session = await auth();

  const ch = await db.challenge.findUnique({
    where: { slug },
    include: { dataset: { select: { slug: true, name: true } } },
  });

  if (!ch) notFound();

  let initialSolved = false;
  let initialBookmarked = false;
  if (session?.user?.id) {
    const [solvedAttempt, bm] = await Promise.all([
      db.challengeAttempt.findFirst({
        where: { userId: session.user.id, challengeId: ch.id, isCorrect: true },
      }),
      db.bookmark.findUnique({
        where: {
          userId_targetType_targetId: {
            userId: session.user.id,
            targetType: "CHALLENGE",
            targetId: ch.id,
          },
        },
      }),
    ]);
    initialSolved = Boolean(solvedAttempt);
    initialBookmarked = Boolean(bm);
  }

  const initialTutorial = initialSolved
    ? buildChallengeTutorial({
        title: ch.title,
        description: ch.description,
        questionType: ch.questionType,
        supportedEngines: ch.supportedEngines,
        topicTags: ch.topicTags,
        datasetName: ch.dataset.name,
        expectedColumns: (ch.expectedColumnsJson as string[] | null) ?? null,
        explanationMd: ch.explanationMd,
        hints: (ch.hintsJson as string[]) ?? [],
        brokenSqlPg: ch.brokenSqlPg,
        brokenSqlMysql: ch.brokenSqlMysql,
        predictPromptSql: ch.predictPromptSql,
        choices: (ch.choicesJson as string[] | null) ?? null,
        expectedChoiceIndex:
          (ch.expectedAnswerJson as { choiceIndex?: number } | null)
            ?.choiceIndex ?? null,
        solutionSqlPg: ch.solutionSqlPg,
        solutionSqlMysql: ch.solutionSqlMysql,
        alternativeApproaches:
          (ch.alternativeApproachesJson as AlternativeApproach[] | null) ??
          null,
      })
    : null;

  const payload: ChallengeSolverData = {
    id: ch.id,
    slug: ch.slug,
    title: ch.title,
    description: ch.description,
    difficulty: ch.difficulty,
    questionType: ch.questionType,
    supportedEngines: ch.supportedEngines,
    topicTags: ch.topicTags,
    datasetSlug: ch.dataset.slug,
    datasetName: ch.dataset.name,
    starterSqlPg: ch.starterSqlPg,
    starterSqlMysql: ch.starterSqlMysql,
    brokenSqlPg: ch.brokenSqlPg,
    brokenSqlMysql: ch.brokenSqlMysql,
    predictPromptSql: ch.predictPromptSql,
    choices: (ch.choicesJson as string[] | null) ?? null,
    expectedColumns: (ch.expectedColumnsJson as string[] | null) ?? null,
    hints: (ch.hintsJson as string[]) ?? [],
    xpReward: ch.xpReward,
    estimatedMinutes: ch.estimatedMinutes,
    companyTag: ch.companyTag,
    initialSolved,
    initialBookmarked,
    initialTutorial,
  };

  return (
    <AppShell>
      <ChallengeSolverClient
        challenge={payload}
        timedMode={sp.timed === "1"}
      />
    </AppShell>
  );
}
