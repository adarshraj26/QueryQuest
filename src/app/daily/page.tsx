import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Flame, Zap } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { formatDateKey } from "@/lib/utils";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Daily SQL Mission",
};

export default async function DailyChallengePage() {
  const session = await auth();
  const todayKey = formatDateKey(new Date(), "UTC");

  let daily = await db.dailyChallenge.findUnique({
    where: { dateKey: todayKey },
    include: { challenge: { include: { dataset: { select: { name: true } } } } },
  });

  if (!daily) {
    const eligible = await db.challenge.findMany({
      where: { isDailyEligible: true, isPublished: true },
      orderBy: { popularity: "desc" },
      take: 20,
    });
    if (eligible.length > 0) {
      const idx = todayKey.split("").reduce((a, b) => a + b.charCodeAt(0), 0) % eligible.length;
      daily = await db.dailyChallenge.create({
        data: { dateKey: todayKey, challengeId: eligible[idx].id, bonusXp: 40 },
        include: { challenge: { include: { dataset: { select: { name: true } } } } },
      });
    }
  }

  let solvedToday = false;
  let streak = 0;
  if (session?.user?.id && daily) {
    const [attempt, st] = await Promise.all([
      db.challengeAttempt.findFirst({
        where: {
          userId: session.user.id,
          challengeId: daily.challengeId,
          isCorrect: true,
        },
      }),
      db.userStreak.findUnique({ where: { userId: session.user.id } }),
    ]);
    solvedToday = Boolean(attempt);
    streak = st?.currentStreak ?? 0;
  }

  return (
    <AppShell>
      <div className="max-w-3xl space-y-6">
        <div className="space-y-1">
          <Badge variant="warning">Daily SQL Mission · {todayKey}</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
            <Flame className="h-6 w-6 text-[#F59E0B]" />
            Daily SQL Challenge
          </h1>
          <p className="text-sm text-[#9AA4B8]">
            Solve one curated problem each day to earn +40 bonus XP and grow your streak.
          </p>
        </div>

        {daily ? (
          <Card className="border-[#F59E0B]/30">
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge>{daily.challenge.difficulty}</Badge>
                  <Badge variant="muted">{daily.challenge.dataset.name}</Badge>
                </div>
                <Badge variant="cyan">
                  <Zap className="h-3 w-3" /> {daily.challenge.xpReward} + {daily.bonusXp} Bonus XP
                </Badge>
              </div>
              <CardTitle className="text-xl pt-2">{daily.challenge.title}</CardTitle>
              <CardDescription className="text-sm text-[#CBD5E1] pt-1">
                {daily.challenge.description}
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs text-[#9AA4B8]">
                Current Streak: <strong className="text-white">{streak} day(s)</strong>
              </div>
              <Button asChild variant={solvedToday ? "success" : "default"}>
                <Link href={`/challenges/${daily.challenge.slug}`}>
                  {solvedToday ? (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      Completed (Review Solution)
                    </>
                  ) : (
                    <>
                      Start Daily Mission
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="p-6 text-sm text-[#9AA4B8]">
            No daily challenge scheduled yet. Visit the Challenges library to practice!
          </Card>
        )}
      </div>
    </AppShell>
  );
}
