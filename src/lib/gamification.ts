import type { SqlEngineType } from "@prisma/client";
import { db } from "@/lib/db";
import { formatDateKey, getYesterdayDateKey } from "@/lib/utils";

export const SQL_LEVELS = [
  { level: 1, title: "SQL Beginner", minXp: 0 },
  { level: 2, title: "Query Explorer", minXp: 100 },
  { level: 3, title: "Data Apprentice", minXp: 250 },
  { level: 4, title: "Join Specialist", minXp: 500 },
  { level: 5, title: "Query Analyst", minXp: 900 },
  { level: 6, title: "SQL Professional", minXp: 1450 },
  { level: 7, title: "Database Architect", minXp: 2200 },
  { level: 8, title: "SQL Master", minXp: 3200 },
] as const;

export function getLevelInfo(totalXp: number) {
  let current: (typeof SQL_LEVELS)[number] = SQL_LEVELS[0];
  for (const lvl of SQL_LEVELS) {
    if (totalXp >= lvl.minXp) {
      current = lvl;
    }
  }
  const next = SQL_LEVELS.find((l) => l.level === current.level + 1) ?? null;
  const progressPct = next
    ? Math.min(
        100,
        Math.round(
          ((totalXp - current.minXp) / Math.max(1, next.minXp - current.minXp)) *
            100
        )
      )
    : 100;

  return {
    level: current.level,
    title: current.title,
    minXp: current.minXp,
    nextLevelXp: next?.minXp ?? null,
    nextTitle: next?.title ?? null,
    progressPct,
  };
}

export async function awardXpOnce(params: {
  userId: string;
  amount: number;
  engine?: SqlEngineType | null;
  sourceType: string;
  sourceId: string;
  description: string;
  practiceMinutes?: number;
  incrementSolved?: boolean;
}): Promise<{ awarded: boolean; amount: number; unlockedAchievements: string[] }> {
  const {
    userId,
    amount,
    engine = null,
    sourceType,
    sourceId,
    description,
    practiceMinutes = 1,
    incrementSolved = false,
  } = params;

  const existing = await db.xPTransaction.findUnique({
    where: {
      userId_sourceType_sourceId: { userId, sourceType, sourceId },
    },
  });

  if (existing) {
    return { awarded: false, amount: 0, unlockedAchievements: [] };
  }

  await db.$transaction(async (tx) => {
    await tx.xPTransaction.create({
      data: {
        userId,
        amount,
        engine,
        sourceType,
        sourceId,
        description,
      },
    });

    const profile = await tx.userProfile.upsert({
      where: { userId },
      create: {
        userId,
        totalXp: amount,
        pgXp: engine === "POSTGRESQL" ? amount : 0,
        mysqlXp: engine === "MYSQL" ? amount : 0,
        currentLevel: getLevelInfo(amount).level,
        totalPracticeSeconds: practiceMinutes * 60,
      },
      update: {
        totalXp: { increment: amount },
        ...(engine === "POSTGRESQL" ? { pgXp: { increment: amount } } : {}),
        ...(engine === "MYSQL" ? { mysqlXp: { increment: amount } } : {}),
        totalPracticeSeconds: { increment: practiceMinutes * 60 },
      },
    });

    const nextLvl = getLevelInfo(profile.totalXp).level;
    if (nextLvl !== profile.currentLevel) {
      await tx.userProfile.update({
        where: { userId },
        data: { currentLevel: nextLvl },
      });
    }

    const tz = profile.timezone || "UTC";
    const todayKey = formatDateKey(new Date(), tz);
    const yesterdayKey = getYesterdayDateKey(todayKey);

    const streak = await tx.userStreak.upsert({
      where: { userId },
      create: {
        userId,
        currentStreak: 1,
        longestStreak: 1,
        lastActiveDate: todayKey,
        timezone: tz,
      },
      update: {},
    });

    if (streak.lastActiveDate !== todayKey) {
      const nextCurrent =
        streak.lastActiveDate === yesterdayKey ? streak.currentStreak + 1 : 1;
      const nextLongest = Math.max(streak.longestStreak, nextCurrent);
      await tx.userStreak.update({
        where: { userId },
        data: {
          currentStreak: nextCurrent,
          longestStreak: nextLongest,
          lastActiveDate: todayKey,
          timezone: tz,
        },
      });
    }

    await tx.userActivity.upsert({
      where: { userId_dateKey: { userId, dateKey: todayKey } },
      create: {
        userId,
        dateKey: todayKey,
        actionsCount: 1,
        solvedCount: incrementSolved ? 1 : 0,
        practiceMinutes,
        xpEarned: amount,
      },
      update: {
        actionsCount: { increment: 1 },
        ...(incrementSolved ? { solvedCount: { increment: 1 } } : {}),
        practiceMinutes: { increment: practiceMinutes },
        xpEarned: { increment: amount },
      },
    });
  });

  const unlockedAchievements = await evaluateAchievements(userId);
  return { awarded: true, amount, unlockedAchievements };
}

export async function recordUserActivityTick(
  userId: string,
  practiceMinutes = 1
) {
  const profile = await db.userProfile.findUnique({ where: { userId } });
  const tz = profile?.timezone || "UTC";
  const todayKey = formatDateKey(new Date(), tz);

  await db.userActivity.upsert({
    where: { userId_dateKey: { userId, dateKey: todayKey } },
    create: {
      userId,
      dateKey: todayKey,
      actionsCount: 1,
      practiceMinutes,
    },
    update: {
      actionsCount: { increment: 1 },
      practiceMinutes: { increment: practiceMinutes },
    },
  });
}

export async function evaluateAchievements(userId: string): Promise<string[]> {
  const [
    profile,
    streak,
    allAchievements,
    userAchievements,
    solvedAttempts,
    mysterySolvedCount,
    perfectAssessmentCount,
  ] = await Promise.all([
    db.userProfile.findUnique({ where: { userId } }),
    db.userStreak.findUnique({ where: { userId } }),
    db.achievement.findMany(),
    db.userAchievement.findMany({ where: { userId } }),
    db.challengeAttempt.findMany({
      where: { userId, isCorrect: true },
      select: {
        challengeId: true,
        challenge: { select: { topicTags: true } },
      },
    }),
    db.mysteryProgress.count({ where: { userId, status: "SOLVED" } }),
    db.xPTransaction.count({
      where: {
        userId,
        sourceType: { in: ["PROJECT_ASSESSMENT", "MOCK_ASSESSMENT"] },
      },
    }),
  ]);

  const unlockedIds = new Set(userAchievements.map((u) => u.achievementId));

  // Deduplicate solved challenges by challengeId
  const uniqueSolvedMap = new Map<string, string[]>();
  for (const a of solvedAttempts) {
    uniqueSolvedMap.set(a.challengeId, a.challenge.topicTags);
  }
  const solvedTotal = uniqueSolvedMap.size;
  let solvedJoins = 0;
  let solvedAgg = 0;
  let solvedWindow = 0;

  for (const tags of uniqueSolvedMap.values()) {
    if (tags.includes("JOINs")) solvedJoins++;
    if (tags.includes("Aggregation") || tags.includes("GROUP BY")) solvedAgg++;
    if (tags.includes("Window Functions")) solvedWindow++;
  }

  const newlyUnlocked: string[] = [];

  for (const ach of allAchievements) {
    if (unlockedIds.has(ach.id)) continue;

    let met = false;
    switch (ach.conditionType) {
      case "SOLVED_TOTAL":
        met = solvedTotal >= ach.conditionTarget;
        break;
      case "SOLVED_TOPIC_JOINS":
        met = solvedJoins >= ach.conditionTarget;
        break;
      case "SOLVED_TOPIC_AGGREGATION":
        met = solvedAgg >= ach.conditionTarget;
        break;
      case "SOLVED_TOPIC_WINDOW":
        met = solvedWindow >= ach.conditionTarget;
        break;
      case "MYSTERY_SOLVED":
        met = mysterySolvedCount >= ach.conditionTarget;
        break;
      case "STREAK_DAYS":
        met = (streak?.longestStreak ?? 0) >= ach.conditionTarget;
        break;
      case "PERFECT_ASSESSMENT":
        met = perfectAssessmentCount >= ach.conditionTarget;
        break;
      case "LEVEL_REACHED":
        met = (profile?.currentLevel ?? 1) >= ach.conditionTarget;
        break;
    }

    if (met) {
      await db.userAchievement.create({
        data: { userId, achievementId: ach.id },
      });
      if (ach.xpBonus > 0) {
        await db.xPTransaction.upsert({
          where: {
            userId_sourceType_sourceId: {
              userId,
              sourceType: "ACHIEVEMENT_BONUS",
              sourceId: ach.id,
            },
          },
          create: {
            userId,
            amount: ach.xpBonus,
            sourceType: "ACHIEVEMENT_BONUS",
            sourceId: ach.id,
            description: `Unlocked achievement: ${ach.name}`,
          },
          update: {},
        });
        await db.userProfile.update({
          where: { userId },
          data: { totalXp: { increment: ach.xpBonus } },
        });
      }
      newlyUnlocked.push(ach.name);
    }
  }

  return newlyUnlocked;
}
