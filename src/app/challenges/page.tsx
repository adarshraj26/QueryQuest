import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ListOrdered } from "lucide-react";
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
      <div className="space-y-5">
        <Link
          href="/top-100"
          className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#22D3EE]/30 bg-gradient-to-r from-[#8B5CF6]/12 via-[#22D3EE]/10 to-transparent px-4 py-3.5 transition-all hover:border-[#22D3EE]/55"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#22D3EE]/15 border border-[#22D3EE]/35 text-[#22D3EE]">
              <ListOrdered className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-bold text-white flex items-center gap-2">
                Top SQL 100 Study Plan
                <span className="rounded-full bg-[#22D3EE]/15 px-2 py-0.5 text-[10px] font-mono font-semibold text-[#67E8F9]">
                  By Command
                </span>
              </p>
              <p className="text-xs text-[#9AA4B8] truncate">
                100 curated coding challenges grouped into SELECT, WHERE, ORDER BY, JOIN, GROUP BY, EXISTS, CTE, and Window Functions.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#67E8F9] group-hover:translate-x-0.5 transition-transform shrink-0">
            Open Study Plan
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </Link>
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
