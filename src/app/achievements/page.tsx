import Link from "next/link";
import type { Metadata } from "next";
import { Award, Crown, Lock, Trophy } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { getLevelInfo } from "@/lib/gamification";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Achievements & Leaderboard",
};

export default async function AchievementsPage() {
  const session = await auth();
  const [achievements, leaderboard] = await Promise.all([
    db.achievement.findMany({ orderBy: { conditionTarget: "asc" } }),
    db.userProfile.findMany({
      where: { showLeaderboard: true, totalXp: { gt: 0 } },
      include: { user: { select: { name: true, email: true } } },
      orderBy: { totalXp: "desc" },
      take: 15,
    }),
  ]);

  const unlockedMap = new Map<string, Date>();
  if (session?.user?.id) {
    const ua = await db.userAchievement.findMany({
      where: { userId: session.user.id },
    });
    for (const item of ua) unlockedMap.set(item.achievementId, item.unlockedAt);
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="space-y-1">
          <Badge>Gamification</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
            <Award className="h-6 w-6 text-[#8B5CF6]" />
            Achievements & Leaderboard
          </h1>
          <p className="text-sm text-[#9AA4B8]">
            Earn configurable badges by solving challenges, cracking SQL mysteries, and keeping daily streaks alive.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {achievements.map((a) => {
            const unlockedAt = unlockedMap.get(a.id);
            return (
              <Card
                key={a.id}
                className={
                  unlockedAt
                    ? "border-[#8B5CF6]/45 bg-[#8B5CF6]/10"
                    : "opacity-75"
                }
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <Badge variant={unlockedAt ? "default" : "muted"}>
                      {a.category}
                    </Badge>
                    <Badge variant="cyan">+{a.xpBonus} XP</Badge>
                  </div>
                  <CardTitle className="pt-2 flex items-center gap-2">
                    {unlockedAt ? (
                      <Trophy className="h-4 w-4 text-[#FBBF24]" />
                    ) : (
                      <Lock className="h-4 w-4 text-[#687389]" />
                    )}
                    {a.name}
                  </CardTitle>
                  <CardDescription>{a.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-[11px] text-[#9AA4B8]">
                  {unlockedAt
                    ? `Unlocked on ${unlockedAt.toISOString().slice(0, 10)}`
                    : `Requirement: ${a.conditionType} (${a.conditionTarget})`}
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Crown className="h-4 w-4 text-[#FBBF24]" />
              Opt-In Community Leaderboard
            </CardTitle>
            <CardDescription>
              Personal mastery always comes first—you can toggle leaderboard visibility anytime in{" "}
              <Link href="/settings" className="text-[#C4B5FD] underline">
                Settings
              </Link>
              .
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {leaderboard.length === 0 ? (
              <p className="text-xs text-[#687389]">
                Complete your first SQL challenge to appear on the leaderboard!
              </p>
            ) : (
              leaderboard.map((row, idx) => {
                const lvl = getLevelInfo(row.totalXp);
                return (
                  <div
                    key={row.id}
                    className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0D1117] px-4 py-2.5 text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#9AA4B8] w-6">
                        #{idx + 1}
                      </span>
                      <span className="font-medium text-white">
                        {row.user.name || row.username || "SQL Explorer"}
                      </span>
                      <Badge variant="muted" className="text-[10px]">
                        Lv.{lvl.level} {lvl.title}
                      </Badge>
                    </div>
                    <span className="font-mono text-xs font-semibold text-[#67E8F9]">
                      {row.totalXp} XP
                    </span>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
