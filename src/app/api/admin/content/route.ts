import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { Prisma } from "@prisma/client";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "ADMIN") {
    return null;
  }
  return session.user;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  const [
    usersCount,
    attemptsCount,
    modules,
    challenges,
    datasets,
    mysteries,
    achievements,
    reports,
  ] = await Promise.all([
    db.user.count(),
    db.challengeAttempt.count(),
    db.sQLModule.findMany({ orderBy: { orderIndex: "asc" }, include: { _count: { select: { lessons: true } } } }),
    db.challenge.findMany({
      orderBy: { createdAt: "desc" },
      take: 40,
      include: { _count: { select: { attempts: true } } },
    }),
    db.dataset.findMany({ orderBy: { name: "asc" } }),
    db.mysteryCase.findMany({ orderBy: { caseNumber: "asc" } }),
    db.achievement.findMany({ orderBy: { conditionTarget: "asc" } }),
    db.questionReport.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { email: true } },
        challenge: { select: { slug: true, title: true } },
      },
    }),
  ]);

  return NextResponse.json({
    overview: {
      usersCount,
      attemptsCount,
      modulesCount: modules.length,
      challengesCount: await db.challenge.count(),
    },
    modules,
    challenges,
    datasets,
    mysteries,
    achievements,
    reports,
  });
}

const createChallengeSchema = z.object({
  type: z.literal("challenge"),
  title: z.string().min(3).max(120),
  slug: z.string().min(3).max(120),
  description: z.string().min(10),
  difficulty: z.enum(["EASY", "MEDIUM", "HARD", "EXPERT"]),
  questionType: z.enum([
    "WRITE_SQL",
    "PREDICT_OUTPUT",
    "DEBUG_SQL",
    "MULTIPLE_CHOICE",
    "COMPLETE_QUERY",
    "BUSINESS_CASE",
  ]),
  supportedEngines: z.enum(["BOTH", "POSTGRESQL", "MYSQL"]),
  datasetId: z.string().min(1),
  topicTags: z.array(z.string()).min(1),
  solutionSqlPg: z.string().optional(),
  solutionSqlMysql: z.string().optional(),
  explanationMd: z.string().min(5),
  hints: z.array(z.string()).min(1),
  xpReward: z.number().int().min(5).max(500),
});

const createModuleSchema = z.object({
  type: z.literal("module"),
  title: z.string().min(3).max(120),
  slug: z.string().min(3).max(120),
  description: z.string().min(5),
  orderIndex: z.number().int().min(1),
});

const createLessonSchema = z.object({
  type: z.literal("lesson"),
  moduleId: z.string().min(1),
  title: z.string().min(3).max(120),
  slug: z.string().min(3).max(120),
  summary: z.string().min(5),
  explanationMd: z.string().min(10),
  datasetId: z.string().min(1),
  interactiveSqlPg: z.string().min(3),
  interactiveSqlMysql: z.string().min(3),
  orderIndex: z.number().int().min(1),
});

const createDatasetSchema = z.object({
  type: z.literal("dataset"),
  slug: z.string().min(3).max(80),
  name: z.string().min(3).max(120),
  category: z.string().min(2).max(40),
  description: z.string().min(5),
  pgSchemaSql: z.string().min(5),
  pgSeedSql: z.string(),
  mysqlSchemaSql: z.string().min(5),
  mysqlSeedSql: z.string(),
});

const updateReportSchema = z.object({
  type: z.literal("report_status"),
  reportId: z.string().min(1),
  status: z.enum(["OPEN", "REVIEWED", "RESOLVED"]),
});

const updateAchievementSchema = z.object({
  type: z.literal("achievement"),
  id: z.string().min(1),
  xpBonus: z.number().int().min(0).max(1000),
  conditionTarget: z.number().int().min(1).max(10000),
});

export async function POST(req: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Forbidden: Admin access required" }, { status: 403 });
  }

  const body = await req.json();

  if (body.type === "module") {
    const p = createModuleSchema.safeParse(body);
    if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
    const mod = await db.sQLModule.create({
      data: {
        title: p.data.title,
        slug: p.data.slug,
        description: p.data.description,
        orderIndex: p.data.orderIndex,
      },
    });
    return NextResponse.json({ module: mod }, { status: 201 });
  }

  if (body.type === "lesson") {
    const p = createLessonSchema.safeParse(body);
    if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
    const lesson = await db.sQLLesson.create({
      data: {
        moduleId: p.data.moduleId,
        title: p.data.title,
        slug: p.data.slug,
        summary: p.data.summary,
        explanationMd: p.data.explanationMd,
        datasetId: p.data.datasetId,
        interactiveSqlPg: p.data.interactiveSqlPg,
        interactiveSqlMysql: p.data.interactiveSqlMysql,
        orderIndex: p.data.orderIndex,
        syntaxExamplesJson: [] as unknown as Prisma.InputJsonValue,
        guidedExercisesJson: [] as unknown as Prisma.InputJsonValue,
        assessmentQuestionsJson: [] as unknown as Prisma.InputJsonValue,
      },
    });
    return NextResponse.json({ lesson }, { status: 201 });
  }

  if (body.type === "challenge") {
    const p = createChallengeSchema.safeParse(body);
    if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
    const ch = await db.challenge.create({
      data: {
        title: p.data.title,
        slug: p.data.slug,
        description: p.data.description,
        difficulty: p.data.difficulty,
        questionType: p.data.questionType,
        supportedEngines: p.data.supportedEngines,
        datasetId: p.data.datasetId,
        topicTags: p.data.topicTags,
        solutionSqlPg: p.data.solutionSqlPg ?? null,
        solutionSqlMysql: p.data.solutionSqlMysql ?? null,
        explanationMd: p.data.explanationMd,
        hintsJson: p.data.hints as unknown as Prisma.InputJsonValue,
        xpReward: p.data.xpReward,
      },
    });
    return NextResponse.json({ challenge: ch }, { status: 201 });
  }

  if (body.type === "dataset") {
    const p = createDatasetSchema.safeParse(body);
    if (!p.success) return NextResponse.json({ error: p.error.issues[0]?.message }, { status: 400 });
    const ds = await db.dataset.create({
      data: {
        slug: p.data.slug,
        name: p.data.name,
        category: p.data.category,
        description: p.data.description,
        pgSchemaSql: p.data.pgSchemaSql,
        pgSeedSql: p.data.pgSeedSql,
        mysqlSchemaSql: p.data.mysqlSchemaSql,
        mysqlSeedSql: p.data.mysqlSeedSql,
      },
    });
    return NextResponse.json({ dataset: ds }, { status: 201 });
  }

  if (body.type === "report_status") {
    const p = updateReportSchema.safeParse(body);
    if (!p.success) return NextResponse.json({ error: "Invalid report update" }, { status: 400 });
    const report = await db.questionReport.update({
      where: { id: p.data.reportId },
      data: { status: p.data.status },
    });
    return NextResponse.json({ report });
  }

  if (body.type === "achievement") {
    const p = updateAchievementSchema.safeParse(body);
    if (!p.success) return NextResponse.json({ error: "Invalid achievement update" }, { status: 400 });
    const achievement = await db.achievement.update({
      where: { id: p.data.id },
      data: {
        xpBonus: p.data.xpBonus,
        conditionTarget: p.data.conditionTarget,
      },
    });
    return NextResponse.json({ achievement });
  }

  return NextResponse.json({ error: "Unsupported admin action" }, { status: 400 });
}
