import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { evaluateSqlSubmission } from "@/lib/sql-engine/server-evaluator";
import { awardXpOnce, recordUserActivityTick } from "@/lib/gamification";
import { formatDateKey } from "@/lib/utils";
import { checkRateLimitAsync, rateLimitResponse } from "@/lib/rate-limit";
import { buildChallengeTutorial } from "@/lib/challenge-tutorial";
import type { AlternativeApproach } from "@/data/challenges/types";
import type { SqlEngine } from "@/lib/sql-engine/types";

const submitSchema = z.object({
  engine: z.enum(["postgresql", "mysql"]).default("postgresql"),
  submittedSql: z.string().max(25000).optional(),
  selectedChoiceIndex: z.number().int().min(0).max(10).optional(),
  hintsUsed: z.number().int().min(0).max(10).default(0),
  timeSpentSeconds: z.number().int().min(0).max(36000).default(30),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const rl = await checkRateLimitAsync(req, {
    bucket: "challenge-submit",
    limit: 30,
    windowMs: 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl);

  try {
    const { id } = await context.params;
    const json = await req.json();
    const parsed = submitSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid submission" },
        { status: 400 }
      );
    }

    const challenge = await db.challenge.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        dataset: { select: { name: true } },
        testCases: { orderBy: { orderIndex: "asc" } },
      },
    });

    if (!challenge) {
      return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
    }

    const engine: SqlEngine = parsed.data.engine;
    const engineEnum = engine === "mysql" ? "MYSQL" : "POSTGRESQL";

    if (
      (engine === "postgresql" && challenge.supportedEngines === "MYSQL") ||
      (engine === "mysql" && challenge.supportedEngines === "POSTGRESQL")
    ) {
      return NextResponse.json(
        {
          error: `This challenge supports ${challenge.supportedEngines} only. Switch the database engine selector.`,
        },
        { status: 400 }
      );
    }

    let isCorrect = false;
    let feedback = "";
    let mistakeCategory: string | undefined;
    let executionTimeMs: number | undefined;
    let visibleOutput: unknown;
    let passedCount = 0;
    let totalCount = 1;

    if (
      challenge.questionType === "MULTIPLE_CHOICE" ||
      challenge.questionType === "PREDICT_OUTPUT"
    ) {
      const expectedIdx =
        (challenge.expectedAnswerJson as { choiceIndex?: number } | null)
          ?.choiceIndex ?? 0;
      if (typeof parsed.data.selectedChoiceIndex !== "number") {
        return NextResponse.json(
          { error: "Select an answer option before submitting." },
          { status: 400 }
        );
      }
      isCorrect = parsed.data.selectedChoiceIndex === expectedIdx;
      passedCount = isCorrect ? 1 : 0;
      feedback = isCorrect
        ? "Correct! Nice reasoning."
        : "Not quite—review the SQL evaluation order and edge cases, or check a hint.";
      if (!isCorrect) mistakeCategory = "CONCEPT_MISMATCH";
    } else {
      const sql = parsed.data.submittedSql?.trim() ?? "";
      if (!sql) {
        return NextResponse.json(
          { error: "Write a SQL query before submitting." },
          { status: 400 }
        );
      }
      const applicableCases = challenge.testCases.filter(
        (tc) =>
          tc.engine === "BOTH" ||
          (engine === "postgresql" && tc.engine === "POSTGRESQL") ||
          (engine === "mysql" && tc.engine === "MYSQL")
      );

      const evalResult = await evaluateSqlSubmission({
        engine,
        userSql: sql,
        requireOrder: challenge.requireOrder,
        testCases: applicableCases.map((tc) => ({
          id: tc.id,
          isHidden: tc.isHidden,
          description: tc.description,
          setupSqlPg: tc.setupSqlPg ?? "",
          setupSqlMysql: tc.setupSqlMysql ?? "",
          expectedColumns: (tc.expectedColumnsJson as string[]) ?? [],
          expectedRows: (tc.expectedRowsJson as Record<string, unknown>[]) ?? [],
        })),
      });

      isCorrect = evalResult.isCorrect;
      feedback = evalResult.feedback;
      mistakeCategory = evalResult.mistakeCategory;
      executionTimeMs = evalResult.executionTimeMs;
      visibleOutput = evalResult.visibleOutput;
      passedCount = evalResult.passedCount;
      totalCount = evalResult.totalCount;
    }

    const session = await auth();
    let xpAwarded = 0;
    let dailyBonusAwarded = 0;
    let unlockedAchievements: string[] = [];

    if (session?.user?.id) {
      const userId = session.user.id;

      await db.challengeAttempt.create({
        data: {
          userId,
          challengeId: challenge.id,
          engine: engineEnum,
          submittedSql: parsed.data.submittedSql ?? null,
          submittedAnswerJson: (typeof parsed.data.selectedChoiceIndex === "number"
            ? { choiceIndex: parsed.data.selectedChoiceIndex }
            : null) as Prisma.InputJsonValue,
          isCorrect,
          feedbackMsg: feedback,
          mistakeCategory: mistakeCategory ?? null,
          hintsUsed: parsed.data.hintsUsed,
          timeSpentSeconds: parsed.data.timeSpentSeconds,
          executionTimeMs: executionTimeMs ?? null,
        },
      });

      if (!isCorrect && mistakeCategory) {
        const primaryTopic = challenge.topicTags[0] ?? "General";
        await db.userMistakeStat.upsert({
          where: {
            userId_mistakeCategory_topicTag: {
              userId,
              mistakeCategory,
              topicTag: primaryTopic,
            },
          },
          create: {
            userId,
            mistakeCategory,
            topicTag: primaryTopic,
            occurrences: 1,
          },
          update: {
            occurrences: { increment: 1 },
            lastOccurredAt: new Date(),
          },
        });
        await recordUserActivityTick(userId, 1);
      }

      if (isCorrect) {
        const practiceMins = Math.max(
          1,
          Math.round(parsed.data.timeSpentSeconds / 60)
        );
        const xpRes = await awardXpOnce({
          userId,
          amount: challenge.xpReward,
          engine: engineEnum,
          sourceType: "CHALLENGE",
          sourceId: challenge.id,
          description: `Solved challenge: ${challenge.title}`,
          practiceMinutes: practiceMins,
          incrementSolved: true,
        });
        xpAwarded = xpRes.amount;
        unlockedAchievements = xpRes.unlockedAchievements;

        // Check if this challenge is today's Daily Challenge
        const profile = await db.userProfile.findUnique({ where: { userId } });
        const todayKey = formatDateKey(new Date(), profile?.timezone || "UTC");
        const utcTodayKey = formatDateKey(new Date(), "UTC");
        const daily = await db.dailyChallenge.findFirst({
          where: {
            challengeId: challenge.id,
            dateKey: { in: [todayKey, utcTodayKey] },
          },
        });
        if (daily) {
          const dailyRes = await awardXpOnce({
            userId,
            amount: daily.bonusXp,
            engine: engineEnum,
            sourceType: "DAILY_BONUS",
            sourceId: daily.dateKey,
            description: `Daily SQL Mission Bonus (${daily.dateKey})`,
            practiceMinutes: 0,
          });
          dailyBonusAwarded = dailyRes.amount;
          unlockedAchievements = [
            ...unlockedAchievements,
            ...dailyRes.unlockedAchievements,
          ];
        }
      }
    }

    return NextResponse.json({
      isCorrect,
      feedback,
      mistakeCategory,
      executionTimeMs,
      passedCount,
      totalCount,
      visibleOutput,
      xpAwarded,
      dailyBonusAwarded,
      unlockedAchievements,
      persisted: Boolean(session?.user?.id),
      ...(isCorrect
        ? {
            explanationMd: challenge.explanationMd,
            solutionSqlPg: challenge.solutionSqlPg,
            solutionSqlMysql: challenge.solutionSqlMysql,
            alternativeApproaches: challenge.alternativeApproachesJson,
            tutorial: buildChallengeTutorial({
              title: challenge.title,
              description: challenge.description,
              questionType: challenge.questionType,
              supportedEngines: challenge.supportedEngines,
              topicTags: challenge.topicTags,
              datasetName: challenge.dataset.name,
              expectedColumns:
                (challenge.expectedColumnsJson as string[] | null) ?? null,
              explanationMd: challenge.explanationMd,
              hints: (challenge.hintsJson as string[]) ?? [],
              brokenSqlPg: challenge.brokenSqlPg,
              brokenSqlMysql: challenge.brokenSqlMysql,
              predictPromptSql: challenge.predictPromptSql,
              choices: (challenge.choicesJson as string[] | null) ?? null,
              expectedChoiceIndex:
                (challenge.expectedAnswerJson as { choiceIndex?: number } | null)
                  ?.choiceIndex ?? null,
              solutionSqlPg: challenge.solutionSqlPg,
              solutionSqlMysql: challenge.solutionSqlMysql,
              alternativeApproaches:
                (challenge.alternativeApproachesJson as
                  | AlternativeApproach[]
                  | null) ?? null,
            }),
          }
        : {}),
    });
  } catch (err) {
    console.error("Challenge submission error:", err);
    return NextResponse.json(
      { error: "Unable to evaluate submission right now." },
      { status: 500 }
    );
  }
}
