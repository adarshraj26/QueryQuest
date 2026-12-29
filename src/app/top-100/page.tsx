import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { getCachedTop100Challenges } from "@/lib/cached-content";
import {
  COMMAND_SECTIONS,
  classifySqlCommandSection,
} from "@/lib/top-sql-100";
import {
  TopSql100Client,
  type TopSql100Question,
} from "@/components/challenges/TopSql100Client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Top SQL 100 Study Plan",
};

const SECTION_ORDER = new Map(COMMAND_SECTIONS.map((s, idx) => [s.id, idx]));
const DIFF_ORDER: Record<string, number> = { EASY: 0, MEDIUM: 1, HARD: 2, EXPERT: 3 };

function parseAltApproaches(raw: unknown): Array<{ title: string; sql: string; notes: string }> {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item): item is { title: string; sql: string; notes: string } => {
      return (
        typeof item === "object" &&
        item !== null &&
        typeof (item as Record<string, unknown>).title === "string" &&
        typeof (item as Record<string, unknown>).sql === "string"
      );
    })
    .map((item) => ({
      title: item.title,
      sql: item.sql,
      notes: typeof item.notes === "string" ? item.notes : "",
    }));
}

function parseHints(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((h): h is string => typeof h === "string");
}

export default async function TopSql100Page() {
  const [session, challenges] = await Promise.all([
    auth(),
    getCachedTop100Challenges(),
  ]);

  const solvedSet = new Set<string>();
  const pgSolvedSet = new Set<string>();
  const mysqlSolvedSet = new Set<string>();

  if (session?.user?.id) {
    const attempts = await db.challengeAttempt.findMany({
      where: { userId: session.user.id, isCorrect: true },
      select: { challengeId: true, engine: true },
    });
    for (const a of attempts) {
      solvedSet.add(a.challengeId);
      if (a.engine === "POSTGRESQL") pgSolvedSet.add(a.challengeId);
      if (a.engine === "MYSQL") mysqlSolvedSet.add(a.challengeId);
    }
  }

  // Classify each challenge into its SQL command bucket, then sort cleanly
  const classified = challenges
    .map((c) => ({
      challenge: c,
      sectionId: classifySqlCommandSection({
        slug: c.slug,
        title: c.title,
        questionType: c.questionType,
        topicTags: c.topicTags,
        solutionSqlPg: c.solutionSqlPg,
      }),
    }))
    .sort((a, b) => {
      const sa = SECTION_ORDER.get(a.sectionId) ?? 99;
      const sb = SECTION_ORDER.get(b.sectionId) ?? 99;
      if (sa !== sb) return sa - sb;
      const da = DIFF_ORDER[a.challenge.difficulty] ?? 9;
      const dbRank = DIFF_ORDER[b.challenge.difficulty] ?? 9;
      if (da !== dbRank) return da - dbRank;
      return a.challenge.title.localeCompare(b.challenge.title);
    });

  const questions: TopSql100Question[] = classified.map(({ challenge: c, sectionId }, idx) => ({
    id: c.id,
    orderNumber: idx + 1,
    slug: c.slug,
    title: c.title,
    description: c.description,
    difficulty: c.difficulty,
    questionType: c.questionType,
    supportedEngines: c.supportedEngines,
    topicTags: c.topicTags,
    sectionId,
    datasetName: c.dataset.name,
    xpReward: c.xpReward,
    estimatedMinutes: c.estimatedMinutes,
    solutionSqlPg: c.solutionSqlPg,
    solutionSqlMysql: c.solutionSqlMysql,
    explanationMd: c.explanationMd,
    alternativeApproaches: parseAltApproaches(c.alternativeApproachesJson),
    hints: parseHints(c.hintsJson),
    solved: solvedSet.has(c.id),
    pgSolved: pgSolvedSet.has(c.id),
    mysqlSolved: mysqlSolvedSet.has(c.id),
  }));

  return (
    <AppShell>
      <TopSql100Client questions={questions} />
    </AppShell>
  );
}
