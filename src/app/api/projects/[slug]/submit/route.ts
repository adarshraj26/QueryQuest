import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { evaluateSqlSubmission } from "@/lib/sql-engine/server-evaluator";
import { awardXpOnce, recordUserActivityTick } from "@/lib/gamification";

const bodySchema = z.object({
  taskId: z.string().min(1),
  engine: z.enum(["postgresql", "mysql"]).default("postgresql"),
  submittedSql: z.string().min(1).max(25000),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const parsed = bodySchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid task submission" }, { status: 400 });
  }

  const project = await db.project.findUnique({
    where: { slug },
    include: {
      dataset: true,
      tasks: { orderBy: { orderIndex: "asc" } },
    },
  });
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const task = project.tasks.find((t) => t.id === parsed.data.taskId);
  if (!task) {
    return NextResponse.json({ error: "Project task not found" }, { status: 404 });
  }

  const evalResult = await evaluateSqlSubmission({
    engine: parsed.data.engine,
    userSql: parsed.data.submittedSql,
    requireOrder: task.requireOrder,
    testCases: [
      {
        id: task.id,
        isHidden: false,
        description: task.title,
        setupSqlPg: `${project.dataset.pgSchemaSql}\n${project.dataset.pgSeedSql}`,
        setupSqlMysql: `${project.dataset.mysqlSchemaSql}\n${project.dataset.mysqlSeedSql}`,
        expectedColumns: (task.expectedColumnsJson as string[]) ?? [],
        expectedRows: (task.expectedRowsJson as Record<string, unknown>[]) ?? [],
      },
    ],
  });

  const session = await auth();
  let xpAwarded = 0;
  let projectCompletedBonus = 0;
  let unlockedAchievements: string[] = [];
  let completedTaskIds: string[] = [];

  if (session?.user?.id) {
    const userId = session.user.id;
    const engineEnum = parsed.data.engine === "mysql" ? "MYSQL" : "POSTGRESQL";

    if (evalResult.isCorrect) {
      const existing = await db.projectProgress.findUnique({
        where: { userId_projectId: { userId, projectId: project.id } },
      });
      completedTaskIds = Array.from(
        new Set([...(existing?.completedTaskIds ?? []), task.id])
      );
      const allDone = completedTaskIds.length >= project.tasks.length;
      const assessmentScore = Math.round(
        (completedTaskIds.length / project.tasks.length) * 100
      );

      await db.projectProgress.upsert({
        where: { userId_projectId: { userId, projectId: project.id } },
        create: {
          userId,
          projectId: project.id,
          completedTaskIds,
          assessmentScore,
          completedAt: allDone ? new Date() : null,
        },
        update: {
          completedTaskIds,
          assessmentScore,
          completedAt:
            allDone && !existing?.completedAt ? new Date() : existing?.completedAt,
        },
      });

      const taskXp = await awardXpOnce({
        userId,
        amount: task.xpReward,
        engine: engineEnum,
        sourceType: task.isAssessment ? "PROJECT_ASSESSMENT" : "PROJECT_TASK",
        sourceId: task.id,
        description: `Project task: ${task.title}`,
        practiceMinutes: 4,
        incrementSolved: true,
      });
      xpAwarded = taskXp.amount;
      unlockedAchievements = taskXp.unlockedAchievements;

      if (allDone) {
        const projXp = await awardXpOnce({
          userId,
          amount: project.xpReward,
          engine: engineEnum,
          sourceType: "PROJECT_COMPLETE",
          sourceId: project.id,
          description: `Completed Lab: ${project.title}`,
          practiceMinutes: 5,
        });
        projectCompletedBonus = projXp.amount;
        unlockedAchievements = [
          ...unlockedAchievements,
          ...projXp.unlockedAchievements,
        ];
      }
    } else {
      await recordUserActivityTick(userId, 1);
    }
  }

  return NextResponse.json({
    ...evalResult,
    xpAwarded,
    projectCompletedBonus,
    unlockedAchievements,
    completedTaskIds,
    ...(evalResult.isCorrect
      ? {
          explanationMd: task.explanationMd,
          solutionSqlPg: task.solutionSqlPg,
          solutionSqlMysql: task.solutionSqlMysql,
        }
      : {}),
  });
}
