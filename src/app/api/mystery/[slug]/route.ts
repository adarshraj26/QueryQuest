import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { awardXpOnce, recordUserActivityTick } from "@/lib/gamification";

const patchSchema = z.object({
  action: z.enum(["save_notes", "unlock_clues_from_sql", "use_hint", "submit_verdict"]),
  journalNotes: z.string().max(15000).optional(),
  executedSql: z.string().max(25000).optional(),
  culpritAnswer: z.string().max(200).optional(),
  engine: z.enum(["postgresql", "mysql"]).optional(),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const mystery = await db.mysteryCase.findUnique({
    where: { slug },
    include: { clues: { orderBy: { orderIndex: "asc" } } },
  });
  if (!mystery) {
    return NextResponse.json({ error: "Case not found" }, { status: 404 });
  }

  const session = await auth();
  const userId = session?.user?.id;

  // Handle clue keyword matching for both guests & signed-in detectives
  const newlyMatchedClues: string[] = [];
  if (parsed.data.action === "unlock_clues_from_sql" && parsed.data.executedSql) {
    const sqlLower = parsed.data.executedSql.toLowerCase();
    for (const clue of mystery.clues) {
      if (
        clue.isStarter ||
        clue.matchKeywords.some((kw) => sqlLower.includes(kw.toLowerCase()))
      ) {
        newlyMatchedClues.push(clue.id);
      }
    }
  }

  if (parsed.data.action === "submit_verdict") {
    const guess = (parsed.data.culpritAnswer ?? "").trim().toLowerCase();
    const expected = mystery.expectedCulprit.trim().toLowerCase();
    const altKey = (mystery.expectedEvidenceKey ?? "").trim().toLowerCase();
    const isSolved =
      guess.length > 0 &&
      (guess === expected ||
        guess.includes(expected) ||
        (altKey.length > 0 && guess === altKey));

    let xpAwarded = 0;
    let unlockedAchievements: string[] = [];

    if (userId) {
      const existing = await db.mysteryProgress.findUnique({
        where: { userId_mysteryCaseId: { userId, mysteryCaseId: mystery.id } },
      });

      const alreadySolved = existing?.status === "SOLVED";
      await db.mysteryProgress.upsert({
        where: { userId_mysteryCaseId: { userId, mysteryCaseId: mystery.id } },
        create: {
          userId,
          mysteryCaseId: mystery.id,
          status: isSolved ? "SOLVED" : "IN_PROGRESS",
          unlockedClueIds: mystery.clues.filter((c) => c.isStarter).map((c) => c.id),
          attemptsCount: 1,
          solvedAt: isSolved ? new Date() : null,
        },
        update: {
          attemptsCount: { increment: 1 },
          status: isSolved || alreadySolved ? "SOLVED" : "IN_PROGRESS",
          solvedAt: isSolved && !alreadySolved ? new Date() : existing?.solvedAt,
        },
      });

      if (isSolved) {
        const res = await awardXpOnce({
          userId,
          amount: mystery.xpReward,
          engine: parsed.data.engine === "mysql" ? "MYSQL" : "POSTGRESQL",
          sourceType: "MYSTERY",
          sourceId: mystery.id,
          description: `Solved Mystery: ${mystery.title}`,
          practiceMinutes: mystery.estimatedMinutes,
          incrementSolved: true,
        });
        xpAwarded = res.amount;
        unlockedAchievements = res.unlockedAchievements;
      } else {
        await recordUserActivityTick(userId, 1);
      }
    }

    return NextResponse.json({
      solved: isSolved,
      xpAwarded,
      unlockedAchievements,
      solutionExplanation: isSolved ? mystery.solutionExplanation : undefined,
      feedback: isSolved
        ? `Case Closed! ${mystery.expectedCulprit} confirmed as the culprit.`
        : "That culprit/evidence doesn't match the audit trail. Keep querying the case tables and check your unlocked clues.",
    });
  }

  if (!userId) {
    return NextResponse.json({
      ok: true,
      unlockedClueIds: newlyMatchedClues,
      persisted: false,
    });
  }

  const starterIds = mystery.clues.filter((c) => c.isStarter).map((c) => c.id);
  const existing = await db.mysteryProgress.findUnique({
    where: { userId_mysteryCaseId: { userId, mysteryCaseId: mystery.id } },
  });

  const mergedClues = Array.from(
    new Set([
      ...(existing?.unlockedClueIds ?? starterIds),
      ...newlyMatchedClues,
    ])
  );

  const updated = await db.mysteryProgress.upsert({
    where: { userId_mysteryCaseId: { userId, mysteryCaseId: mystery.id } },
    create: {
      userId,
      mysteryCaseId: mystery.id,
      status: "IN_PROGRESS",
      unlockedClueIds: mergedClues,
      journalNotes: parsed.data.journalNotes ?? "",
      hintsUsed: parsed.data.action === "use_hint" ? 1 : 0,
    },
    update: {
      unlockedClueIds: mergedClues,
      ...(parsed.data.journalNotes !== undefined
        ? { journalNotes: parsed.data.journalNotes }
        : {}),
      ...(parsed.data.action === "use_hint"
        ? { hintsUsed: { increment: 1 } }
        : {}),
    },
  });

  return NextResponse.json({
    ok: true,
    progress: updated,
    unlockedClueIds: updated.unlockedClueIds,
    persisted: true,
  });
}
