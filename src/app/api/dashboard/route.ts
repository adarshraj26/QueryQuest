import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getLevelInfo } from "@/lib/gamification";
import { formatDateKey } from "@/lib/utils";

export async function GET() {
  const session = await auth();
  const todayKey = formatDateKey(new Date(), "UTC");

  let daily = await db.dailyChallenge.findUnique({
    where: { dateKey: todayKey },
    include: { challenge: true },
  });

  if (!daily) {
    const eligible = await db.challenge.findMany({
      where: { isDailyEligible: true, isPublished: true },
      orderBy: { popularity: "desc" },
      take: 20,
    });
    if (eligible.length > 0) {
      const dayHash = todayKey
        .split("")
        .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      const picked = eligible[dayHash % eligible.length];
      daily = await db.dailyChallenge.create({
        data: { dateKey: todayKey, challengeId: picked.id, bonusXp: 40 },
        include: { challenge: true },
      });
    }
  }

  if (!session?.user?.id) {
    return NextResponse.json({
      authenticated: false,
      dailyChallenge: daily
        ? {
            dateKey: daily.dateKey,
            bonusXp: daily.bonusXp,
            challenge: {
              slug: daily.challenge.slug,
              title: daily.challenge.title,
              difficulty: daily.challenge.difficulty,
              xpReward: daily.challenge.xpReward,
            },
          }
        : null,
    });
  }

  const userId = session.user.id;
  const [
    profile,
    streak,
    attempts,
    lessonProg,
    totalLessons,
    allChallenges,
    userAchievements,
    allAchievements,
    activities,
    mistakeStats,
    xpHistory,
  ] = await Promise.all([
    db.userProfile.findUnique({ where: { userId } }),
    db.userStreak.findUnique({ where: { userId } }),
    db.challengeAttempt.findMany({
      where: { userId },
      include: { challenge: { select: { id: true, slug: true, title: true, difficulty: true, topicTags: true, supportedEngines: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    db.lessonProgress.findMany({
      where: { userId },
      include: { lesson: { include: { module: true } } },
      orderBy: { lastVisitedAt: "desc" },
    }),
    db.sQLLesson.count({ where: { isPublished: true } }),
    db.challenge.findMany({
      where: { isPublished: true },
      select: { id: true, slug: true, title: true, difficulty: true, topicTags: true, supportedEngines: true, xpReward: true },
    }),
    db.userAchievement.findMany({
      where: { userId },
      include: { achievement: true },
      orderBy: { unlockedAt: "desc" },
    }),
    db.achievement.findMany({ orderBy: { conditionTarget: "asc" } }),
    db.userActivity.findMany({
      where: { userId },
      orderBy: { dateKey: "desc" },
      take: 90,
    }),
    db.userMistakeStat.findMany({
      where: { userId },
      orderBy: { occurrences: "desc" },
      take: 5,
    }),
    db.xPTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
  ]);

  const solvedIds = new Set<string>();
  const pgSolvedIds = new Set<string>();
  const mysqlSolvedIds = new Set<string>();
  let correctCount = 0;

  for (const a of attempts) {
    if (a.isCorrect) {
      correctCount++;
      solvedIds.add(a.challengeId);
      if (a.engine === "POSTGRESQL") pgSolvedIds.add(a.challengeId);
      if (a.engine === "MYSQL") mysqlSolvedIds.add(a.challengeId);
    }
  }

  const pgTotal = allChallenges.filter(
    (c) => c.supportedEngines === "BOTH" || c.supportedEngines === "POSTGRESQL"
  ).length;
  const mysqlTotal = allChallenges.filter(
    (c) => c.supportedEngines === "BOTH" || c.supportedEngines === "MYSQL"
  ).length;

  const pgMasteryPct = pgTotal > 0 ? Math.round((pgSolvedIds.size / pgTotal) * 100) : 0;
  const mysqlMasteryPct = mysqlTotal > 0 ? Math.round((mysqlSolvedIds.size / mysqlTotal) * 100) : 0;
  const overallMasteryPct =
    allChallenges.length > 0
      ? Math.round((solvedIds.size / allChallenges.length) * 100)
      : 0;

  const totalXp = profile?.totalXp ?? 0;
  const levelInfo = getLevelInfo(totalXp);

  // Find last incomplete lesson
  const completedLessonIds = new Set(
    lessonProg.filter((p) => p.completed).map((p) => p.lessonId)
  );
  let continueLesson = lessonProg.find((p) => !p.completed)?.lesson ?? null;
  if (!continueLesson) {
    continueLesson = await db.sQLLesson.findFirst({
      where: {
        isPublished: true,
        id: { notIn: [...completedLessonIds] },
      },
      include: { module: true },
      orderBy: [{ module: { orderIndex: "asc" } }, { orderIndex: "asc" }],
    });
  }

  // Recommend unsolved challenges matching weak topics from mistakeStats
  const weakTopics = mistakeStats.map((m) => m.topicTag);
  const recommended = allChallenges
    .filter((c) => !solvedIds.has(c.id))
    .sort((a, b) => {
      const aWeak = a.topicTags.some((t) => weakTopics.includes(t)) ? 1 : 0;
      const bWeak = b.topicTags.some((t) => weakTopics.includes(t)) ? 1 : 0;
      return bWeak - aWeak;
    })
    .slice(0, 4);

  const unlockedSet = new Set(userAchievements.map((u) => u.achievementId));

  // Build 7-day weekly activity array
  const activityMap = new Map(activities.map((a) => [a.dateKey, a]));
  const weeklyChart = [];
  for (let i = 6; i >= 0; i--) {
    const dt = new Date();
    dt.setDate(dt.getDate() - i);
    const key = formatDateKey(dt, profile?.timezone || "UTC");
    const rec = activityMap.get(key);
    weeklyChart.push({
      date: key.slice(5),
      xp: rec?.xpEarned ?? 0,
      solved: rec?.solvedCount ?? 0,
      minutes: rec?.practiceMinutes ?? 0,
    });
  }

  const dailySolved = daily ? solvedIds.has(daily.challengeId) : false;

  return NextResponse.json({
    authenticated: true,
    user: {
      name: session.user.name,
      email: session.user.email,
      role: session.user.role,
    },
    stats: {
      totalXp,
      level: levelInfo,
      currentStreak: streak?.currentStreak ?? 0,
      longestStreak: streak?.longestStreak ?? 0,
      questionsSolved: solvedIds.size,
      totalChallenges: allChallenges.length,
      accuracyPct:
        attempts.length > 0 ? Math.round((correctCount / attempts.length) * 100) : 0,
      totalPracticeSeconds: profile?.totalPracticeSeconds ?? 0,
      lessonsCompleted: completedLessonIds.size,
      totalLessons,
      pgMasteryPct,
      mysqlMasteryPct,
      overallMasteryPct,
      pgSolvedCount: pgSolvedIds.size,
      mysqlSolvedCount: mysqlSolvedIds.size,
    },
    continueLesson: continueLesson
      ? {
          title: continueLesson.title,
          slug: continueLesson.slug,
          moduleSlug: continueLesson.module.slug,
          moduleTitle: continueLesson.module.title,
        }
      : null,
    dailyChallenge: daily
      ? {
          dateKey: daily.dateKey,
          bonusXp: daily.bonusXp,
          solved: dailySolved,
          challenge: {
            slug: daily.challenge.slug,
            title: daily.challenge.title,
            difficulty: daily.challenge.difficulty,
            xpReward: daily.challenge.xpReward,
          },
        }
      : null,
    recommended,
    weakAreas: mistakeStats,
    weeklyChart,
    recentAttempts: attempts.slice(0, 8),
    recentXp: xpHistory,
    achievements: allAchievements.map((a) => ({
      ...a,
      unlocked: unlockedSet.has(a.id),
      unlockedAt:
        userAchievements.find((ua) => ua.achievementId === a.id)?.unlockedAt ??
        null,
    })),
  });
}
