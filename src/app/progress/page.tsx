import Link from "next/link";
import type { Metadata } from "next";
import { AlertTriangle, Award, Flame, TrendingUp } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { getLevelInfo } from "@/lib/gamification";
import { formatDateKey } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/primitives";
import { ShareableMasteryCard } from "@/components/profile/ShareableMasteryCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Progress & Analytics",
};

export default async function ProgressPage() {
  const session = await auth();
  if (!session?.user?.id) {
    return (
      <AppShell>
        <Card className="p-8 max-w-xl space-y-4">
          <CardTitle>Sign in to view your analytics</CardTitle>
          <CardDescription>
            Track Easy/Medium/Hard solved breakdowns, coding heatmaps, weak topic diagnostics, and PostgreSQL vs MySQL mastery.
          </CardDescription>
          <Button asChild>
            <Link href="/auth/signin">Sign In</Link>
          </Button>
        </Card>
      </AppShell>
    );
  }

  const userId = session.user.id;
  const [profile, streak, attempts, allChallenges, activities, mistakeStats] =
    await Promise.all([
      db.userProfile.findUnique({ where: { userId } }),
      db.userStreak.findUnique({ where: { userId } }),
      db.challengeAttempt.findMany({
        where: { userId },
        include: { challenge: { select: { id: true, slug: true, title: true, difficulty: true, topicTags: true } } },
        orderBy: { createdAt: "desc" },
      }),
      db.challenge.findMany({
        where: { isPublished: true },
        select: { id: true, slug: true, title: true, difficulty: true, topicTags: true, supportedEngines: true },
      }),
      db.userActivity.findMany({ where: { userId }, orderBy: { dateKey: "asc" } }),
      db.userMistakeStat.findMany({ where: { userId }, orderBy: { occurrences: "desc" } }),
    ]);

  const solvedByDiff = { EASY: 0, MEDIUM: 0, HARD: 0, EXPERT: 0 };
  const totalByDiff = { EASY: 0, MEDIUM: 0, HARD: 0, EXPERT: 0 };
  const solvedIds = new Set<string>();
  const pgSolvedIds = new Set<string>();
  const mysqlSolvedIds = new Set<string>();

  for (const c of allChallenges) {
    totalByDiff[c.difficulty]++;
  }
  for (const a of attempts) {
    if (a.isCorrect) {
      if (!solvedIds.has(a.challengeId)) {
        solvedIds.add(a.challengeId);
        solvedByDiff[a.challenge.difficulty]++;
      }
      if (a.engine === "POSTGRESQL") pgSolvedIds.add(a.challengeId);
      if (a.engine === "MYSQL") mysqlSolvedIds.add(a.challengeId);
    }
  }

  const pgTotal = allChallenges.filter((c) => c.supportedEngines !== "MYSQL").length;
  const mysqlTotal = allChallenges.filter((c) => c.supportedEngines !== "POSTGRESQL").length;
  const pgPct = pgTotal > 0 ? Math.round((pgSolvedIds.size / pgTotal) * 100) : 0;
  const mysqlPct = mysqlTotal > 0 ? Math.round((mysqlSolvedIds.size / mysqlTotal) * 100) : 0;

  const levelInfo = getLevelInfo(profile?.totalXp ?? 0);

  // Build 112-day (16-week) contribution heatmap
  const actMap = new Map(activities.map((a) => [a.dateKey, a]));
  const heatmapDays: Array<{ dateKey: string; count: number; xp: number }> = [];
  for (let i = 111; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = formatDateKey(d, profile?.timezone || "UTC");
    const rec = actMap.get(key);
    heatmapDays.push({
      dateKey: key,
      count: rec?.actionsCount ?? 0,
      xp: rec?.xpEarned ?? 0,
    });
  }

  // Topic weakness recommendations
  const weakTopicSet = new Set(mistakeStats.map((m) => m.topicTag));
  const weakDrills = allChallenges
    .filter((c) => !solvedIds.has(c.id) && c.topicTags.some((t) => weakTopicSet.has(t)))
    .slice(0, 5);

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Badge>Personal SQL Analytics</Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mt-1">
              {session.user.name || session.user.email}
            </h1>
            <p className="text-sm text-[#9AA4B8]">
              Level {levelInfo.level}: {levelInfo.title} · {profile?.totalXp ?? 0} Total XP
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="warning" className="py-1.5 px-3">
              <Flame className="h-3.5 w-3.5" /> {streak?.currentStreak ?? 0}d streak (best {streak?.longestStreak ?? 0}d)
            </Badge>
          </div>
        </div>

        {/* Shareable Mastery Certificate Card */}
        <ShareableMasteryCard
          name={session.user.name || session.user.email || "SQL Learner"}
          levelTitle={`Level ${levelInfo.level}: ${levelInfo.title}`}
          totalXp={profile?.totalXp ?? 0}
          questionsSolved={solvedIds.size}
          currentStreak={streak?.currentStreak ?? 0}
          pgMasteryPct={pgPct}
          mysqlMasteryPct={mysqlPct}
        />

        {/* Difficulty Breakdown + Engine Mastery */}
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Award className="h-4 w-4 text-[#8B5CF6]" />
                Challenge Difficulty Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              {(["EASY", "MEDIUM", "HARD", "EXPERT"] as const).map((d) => {
                const pct =
                  totalByDiff[d] > 0
                    ? Math.round((solvedByDiff[d] / totalByDiff[d]) * 100)
                    : 0;
                return (
                  <div key={d} className="space-y-1">
                    <div className="flex justify-between">
                      <span className="font-medium text-white">{d}</span>
                      <span className="font-mono text-[#9AA4B8]">
                        {solvedByDiff[d]}/{totalByDiff[d]} ({pct}%)
                      </span>
                    </div>
                    <Progress value={pct} />
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4 text-[#22D3EE]" />
                PostgreSQL vs MySQL Mastery
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#7DD3FC] font-medium">PostgreSQL Mastery</span>
                  <span className="font-mono">{pgPct}% ({pgSolvedIds.size}/{pgTotal})</span>
                </div>
                <Progress value={pgPct} indicatorClassName="bg-[#38BDF8]" />
              </div>
              <div className="space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#FDBA74] font-medium">MySQL 8.0 Mastery</span>
                  <span className="font-mono">{mysqlPct}% ({mysqlSolvedIds.size}/{mysqlTotal})</span>
                </div>
                <Progress value={mysqlPct} indicatorClassName="bg-[#FB923C]" />
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3 text-[#9AA4B8]">
                Combined Distinct Challenges Solved:{" "}
                <strong className="text-white">{solvedIds.size}</strong> / {allChallenges.length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Coding Contribution Heatmap */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">16-Week SQL Activity Heatmap</CardTitle>
            <CardDescription>Daily SQL problem-solving consistency</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-1.5">
              {heatmapDays.map((day) => {
                const bg =
                  day.count === 0
                    ? "bg-white/[0.05]"
                    : day.count === 1
                    ? "bg-[#8B5CF6]/35"
                    : day.count <= 3
                    ? "bg-[#8B5CF6]/65"
                    : "bg-[#22D3EE]";
                return (
                  <div
                    key={day.dateKey}
                    title={`${day.dateKey}: ${day.count} actions, ${day.xp} XP`}
                    className={`h-3.5 w-3.5 rounded-[3px] ${bg}`}
                  />
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Mistake Tracker & Weak-Area Drills */}
        <div className="grid gap-5 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
                SQL Mistake Tracker
              </CardTitle>
              <CardDescription>
                Recurring SQL error categories detected across your attempts
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {mistakeStats.length === 0 ? (
                <p className="text-xs text-[#687389]">
                  No recurring mistakes logged yet. Keep solving!
                </p>
              ) : (
                mistakeStats.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0D1117] px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-white">{m.mistakeCategory}</p>
                      <p className="text-[#9AA4B8]">Topic: {m.topicTag}</p>
                    </div>
                    <Badge variant="warning">{m.occurrences}x</Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recommended Drills for Weak Areas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {weakDrills.length === 0 ? (
                <p className="text-xs text-[#687389]">
                  Practice challenges in the library to receive tailored weak-area drills.
                </p>
              ) : (
                weakDrills.map((ch) => (
                  <Link
                    key={ch.id}
                    href={`/challenges/${ch.slug}`}
                    className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0D1117] px-3.5 py-2.5 text-xs hover:border-[#8B5CF6]/50"
                  >
                    <span className="font-medium text-white truncate">{ch.title}</span>
                    <Badge variant="muted">{ch.difficulty}</Badge>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
