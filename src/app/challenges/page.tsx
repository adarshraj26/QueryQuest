import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { getCachedChallengesCatalog } from "@/lib/cached-content";
import {
  ChallengeCatalogClient,
  type ChallengeListItem,
} from "@/components/challenges/ChallengeCatalogClient";
import { ReviewQueueCard } from "@/components/practice/ReviewQueueCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Practice Challenges",
};

export default async function ChallengesPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; type?: string; engine?: string }>;
}) {
  const sp = await searchParams;
  const [session, challenges] = await Promise.all([
    auth(),
    getCachedChallengesCatalog(),
  ]);

  const solvedSet = new Set<string>();
  const pgSolvedSet = new Set<string>();
  const mysqlSolvedSet = new Set<string>();
  const bookmarkedSet = new Set<string>();

  if (session?.user?.id) {
    const [attempts, bookmarks] = await Promise.all([
      db.challengeAttempt.findMany({
        where: { userId: session.user.id, isCorrect: true },
        select: { challengeId: true, engine: true },
      }),
      db.bookmark.findMany({
        where: { userId: session.user.id, targetType: "CHALLENGE" },
        select: { targetId: true },
      }),
    ]);
    for (const a of attempts) {
      solvedSet.add(a.challengeId);
      if (a.engine === "POSTGRESQL") pgSolvedSet.add(a.challengeId);
      if (a.engine === "MYSQL") mysqlSolvedSet.add(a.challengeId);
    }
    for (const b of bookmarks) bookmarkedSet.add(b.targetId);
  }

  const items: ChallengeListItem[] = challenges.map((c) => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    difficulty: c.difficulty,
    questionType: c.questionType,
    supportedEngines: c.supportedEngines,
    topicTags: c.topicTags,
    xpReward: c.xpReward,
    estimatedMinutes: c.estimatedMinutes,
    popularity: c.popularity,
    datasetName: c.dataset.name,
    solved: solvedSet.has(c.id),
    pgSolved: pgSolvedSet.has(c.id),
    mysqlSolved: mysqlSolvedSet.has(c.id),
    bookmarked: bookmarkedSet.has(c.id),
  }));

  return (
    <AppShell>
      <div className="space-y-5 pb-8">
        <ReviewQueueCard />
        <ChallengeCatalogClient
          challenges={items}
          initialTopic={sp.topic ?? "ALL"}
          initialType={sp.type ?? "ALL"}
          initialEngine={sp.engine ?? "ALL"}
        />
      </div>
    </AppShell>
  );
}
