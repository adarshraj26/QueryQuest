import { PrismaClient, type Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { PGlite } from "@electric-sql/pglite";
import { ALL_DATASETS, getDatasetBySlug } from "../src/data/datasets";
import { ALL_MODULES } from "../src/data/curriculum";
import { ALL_CHALLENGES } from "../src/data/challenges";
import { ALL_MYSTERY_CASES } from "../src/data/mysteries";
import { ALL_PROJECTS } from "../src/data/projects";
import { ALL_ACHIEVEMENTS } from "../src/data/achievements";
import { formatDateKey } from "../src/lib/utils";

const prisma = new PrismaClient();

function normalizeJsonValue(val: unknown): unknown {
  if (val === null || val === undefined) return null;
  if (val instanceof Date) return val.toISOString().slice(0, 19).replace("T", " ");
  if (typeof val === "bigint") return val.toString();
  if (typeof val === "object") return JSON.parse(JSON.stringify(val));
  return val;
}

const pgCache = new Map<string, PGlite>();

async function getPgForDataset(slug: string, setupSql: string): Promise<PGlite> {
  const existing = pgCache.get(slug);
  if (existing) return existing;
  const db = new PGlite();
  await db.exec(setupSql);
  pgCache.set(slug, db);
  return db;
}

function extractRowsAndCols(results: Array<{ fields: Array<{ name: string }>; rows: Array<unknown> }>) {
  const last =
    [...results].reverse().find((r) => r.fields.length > 0) ??
    results[results.length - 1];
  if (!last) {
    return { columns: [] as string[], rows: [] as Record<string, unknown>[] };
  }
  const columns = last.fields.map((f) => f.name);
  const rows = last.rows.map((r) => {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(r as Record<string, unknown>)) {
      obj[k] = normalizeJsonValue(v);
    }
    return obj;
  });
  return { columns, rows };
}

async function computePgOutput(
  slug: string,
  baseSetupSql: string,
  querySql: string,
  extraSeedSql?: string
) {
  const isMutating = /\b(INSERT|UPDATE|DELETE|CREATE|ALTER|DROP)\b/i.test(querySql) || Boolean(extraSeedSql);
  const db = await getPgForDataset(slug, baseSetupSql);
  await db.exec("BEGIN;");
  try {
    if (extraSeedSql?.trim()) {
      await db.exec(extraSeedSql);
    }
    const results = await db.exec(querySql);
    return extractRowsAndCols(results);
  } finally {
    await db.exec("ROLLBACK;").catch(() => {});
    if (isMutating) {
      // Ensure clean state if needed
    }
  }
}

async function main() {
  console.log("Seeding QueryQuest database...");

  // 1. Seed Datasets & DatasetTables
  const datasetRecordMap = new Map<string, string>();
  for (const ds of ALL_DATASETS) {
    // Capture real sample rows for DatasetTable using PGlite
    const pg = new PGlite();
    await pg.exec(ds.pgSchemaSql);
    if (ds.pgSeedSql.trim()) await pg.exec(ds.pgSeedSql);

    const dbDataset = await prisma.dataset.upsert({
      where: { slug: ds.slug },
      create: {
        slug: ds.slug,
        name: ds.name,
        description: ds.description,
        category: ds.category,
        pgSchemaSql: ds.pgSchemaSql,
        pgSeedSql: ds.pgSeedSql,
        mysqlSchemaSql: ds.mysqlSchemaSql,
        mysqlSeedSql: ds.mysqlSeedSql,
        isPublic: true,
      },
      update: {
        name: ds.name,
        description: ds.description,
        category: ds.category,
        pgSchemaSql: ds.pgSchemaSql,
        pgSeedSql: ds.pgSeedSql,
        mysqlSchemaSql: ds.mysqlSchemaSql,
        mysqlSeedSql: ds.mysqlSeedSql,
      },
    });
    datasetRecordMap.set(ds.slug, dbDataset.id);

    for (const tbl of ds.tables) {
      const sampleRes = await pg.query(`SELECT * FROM "${tbl.name}" LIMIT 5;`);
      const countRes = await pg.query<{ cnt: string }>(
        `SELECT COUNT(*)::text AS cnt FROM "${tbl.name}";`
      );
      const sampleRows = sampleRes.rows.map((r) =>
        Object.fromEntries(
          Object.entries(r as Record<string, unknown>).map(([k, v]) => [
            k,
            normalizeJsonValue(v),
          ])
        )
      );
      await prisma.datasetTable.upsert({
        where: {
          datasetId_name: { datasetId: dbDataset.id, name: tbl.name },
        },
        create: {
          datasetId: dbDataset.id,
          name: tbl.name,
          description: tbl.description,
          rowCount: Number(countRes.rows[0]?.cnt ?? 0),
          columnsJson: tbl.columns as unknown as Prisma.InputJsonValue,
          foreignKeysJson: tbl.columns
            .filter((c) => c.foreignKey)
            .map((c) => ({ column: c.name, ...c.foreignKey })) as unknown as Prisma.InputJsonValue,
          sampleRowsJson: sampleRows as unknown as Prisma.InputJsonValue,
        },
        update: {
          description: tbl.description,
          rowCount: Number(countRes.rows[0]?.cnt ?? 0),
          columnsJson: tbl.columns as unknown as Prisma.InputJsonValue,
          sampleRowsJson: sampleRows as unknown as Prisma.InputJsonValue,
        },
      });
    }
    await pg.close();
  }
  console.log(`Seeded ${ALL_DATASETS.length} datasets.`);

  // 2. Seed Modules & 72 Lessons
  let lessonCount = 0;
  for (const mod of ALL_MODULES) {
    const dbMod = await prisma.sQLModule.upsert({
      where: { slug: mod.slug },
      create: {
        slug: mod.slug,
        orderIndex: mod.orderIndex,
        title: mod.title,
        description: mod.description,
        icon: mod.icon,
        isDialectComparison: mod.isDialectComparison,
        estimatedMinutes: mod.estimatedMinutes,
        isPublished: true,
      },
      update: {
        orderIndex: mod.orderIndex,
        title: mod.title,
        description: mod.description,
        icon: mod.icon,
        isDialectComparison: mod.isDialectComparison,
        estimatedMinutes: mod.estimatedMinutes,
      },
    });

    for (const les of mod.lessons) {
      const datasetId = datasetRecordMap.get(les.datasetSlug)!;
      await prisma.sQLLesson.upsert({
        where: { slug: les.slug },
        create: {
          moduleId: dbMod.id,
          slug: les.slug,
          orderIndex: les.orderIndex,
          title: les.title,
          summary: les.summary,
          explanationMd: les.explanationMd,
          syntaxExamplesJson: les.syntaxExamples as unknown as Prisma.InputJsonValue,
          interactiveSqlPg: les.interactiveSqlPg,
          interactiveSqlMysql: les.interactiveSqlMysql,
          guidedExercisesJson: les.guidedExercises as unknown as Prisma.InputJsonValue,
          assessmentQuestionsJson: les.assessmentQuestions as unknown as Prisma.InputJsonValue,
          supportedEngines: les.supportedEngines,
          isFreePreview: les.isFreePreview,
          datasetId,
          xpReward: les.xpReward,
          estimatedMinutes: les.estimatedMinutes,
          isPublished: true,
        },
        update: {
          moduleId: dbMod.id,
          orderIndex: les.orderIndex,
          title: les.title,
          summary: les.summary,
          explanationMd: les.explanationMd,
          syntaxExamplesJson: les.syntaxExamples as unknown as Prisma.InputJsonValue,
          interactiveSqlPg: les.interactiveSqlPg,
          interactiveSqlMysql: les.interactiveSqlMysql,
          guidedExercisesJson: les.guidedExercises as unknown as Prisma.InputJsonValue,
          assessmentQuestionsJson: les.assessmentQuestions as unknown as Prisma.InputJsonValue,
          supportedEngines: les.supportedEngines,
          isFreePreview: les.isFreePreview,
          datasetId,
        },
      });
      lessonCount++;
    }
  }
  console.log(`Seeded ${ALL_MODULES.length} modules and ${lessonCount} lessons.`);

  // 3. Seed Challenges & Verified Visible + Hidden Test Cases
  let firstDailyChallengeId: string | null = null;
  for (let idx = 0; idx < ALL_CHALLENGES.length; idx++) {
    const ch = ALL_CHALLENGES[idx];
    const ds = getDatasetBySlug(ch.datasetSlug);
    const datasetId = datasetRecordMap.get(ch.datasetSlug)!;

    const dbChal = await prisma.challenge.upsert({
      where: { slug: ch.slug },
      create: {
        slug: ch.slug,
        title: ch.title,
        description: ch.description,
        difficulty: ch.difficulty,
        questionType: ch.questionType,
        supportedEngines: ch.supportedEngines,
        topicTags: ch.topicTags,
        datasetId,
        starterSqlPg: ch.starterSqlPg ?? null,
        starterSqlMysql: ch.starterSqlMysql ?? null,
        brokenSqlPg: ch.brokenSqlPg ?? null,
        brokenSqlMysql: ch.brokenSqlMysql ?? null,
        predictPromptSql: ch.predictPromptSql ?? null,
        choicesJson: (ch.choices ?? null) as unknown as Prisma.InputJsonValue,
        expectedAnswerJson: (typeof ch.expectedChoiceIndex === "number"
          ? { choiceIndex: ch.expectedChoiceIndex }
          : null) as unknown as Prisma.InputJsonValue,
        expectedColumnsJson: (ch.expectedColumns ?? null) as unknown as Prisma.InputJsonValue,
        requireOrder: ch.requireOrder,
        solutionSqlPg: ch.solutionSqlPg ?? null,
        solutionSqlMysql: ch.solutionSqlMysql ?? null,
        alternativeApproachesJson: (ch.alternativeApproaches ?? null) as unknown as Prisma.InputJsonValue,
        explanationMd: ch.explanationMd,
        hintsJson: ch.hints as unknown as Prisma.InputJsonValue,
        xpReward: ch.xpReward,
        estimatedMinutes: ch.estimatedMinutes,
        isDailyEligible: ch.isDailyEligible ?? (ch.questionType === "WRITE_SQL" || ch.questionType === "BUSINESS_CASE"),
        isInterview: Boolean(ch.isInterview),
        companyTag: ch.companyTag ?? null,
        interviewCategory: ch.interviewCategory ?? null,
        popularity: Math.max(10, 200 - idx),
        isPublished: true,
      },
      update: {
        title: ch.title,
        description: ch.description,
        difficulty: ch.difficulty,
        questionType: ch.questionType,
        supportedEngines: ch.supportedEngines,
        topicTags: ch.topicTags,
        datasetId,
        starterSqlPg: ch.starterSqlPg ?? null,
        starterSqlMysql: ch.starterSqlMysql ?? null,
        brokenSqlPg: ch.brokenSqlPg ?? null,
        brokenSqlMysql: ch.brokenSqlMysql ?? null,
        predictPromptSql: ch.predictPromptSql ?? null,
        choicesJson: (ch.choices ?? null) as unknown as Prisma.InputJsonValue,
        expectedAnswerJson: (typeof ch.expectedChoiceIndex === "number"
          ? { choiceIndex: ch.expectedChoiceIndex }
          : null) as unknown as Prisma.InputJsonValue,
        expectedColumnsJson: (ch.expectedColumns ?? null) as unknown as Prisma.InputJsonValue,
        requireOrder: ch.requireOrder,
        solutionSqlPg: ch.solutionSqlPg ?? null,
        solutionSqlMysql: ch.solutionSqlMysql ?? null,
        alternativeApproachesJson: (ch.alternativeApproaches ?? null) as unknown as Prisma.InputJsonValue,
        explanationMd: ch.explanationMd,
        hintsJson: ch.hints as unknown as Prisma.InputJsonValue,
        xpReward: ch.xpReward,
        isInterview: Boolean(ch.isInterview),
        companyTag: ch.companyTag ?? null,
        interviewCategory: ch.interviewCategory ?? null,
      },
    });

    if (
      !firstDailyChallengeId &&
      ch.slug === "highest-spending-customers"
    ) {
      firstDailyChallengeId = dbChal.id;
    }

    // Generate verified test cases for executable SQL challenges
    const isExecutable =
      ch.questionType === "WRITE_SQL" ||
      ch.questionType === "DEBUG_SQL" ||
      ch.questionType === "COMPLETE_QUERY" ||
      ch.questionType === "BUSINESS_CASE";

    if (isExecutable) {
      await prisma.challengeTestCase.deleteMany({
        where: { challengeId: dbChal.id },
      });

      const baseSetupPg = `${ds.pgSchemaSql}\n${ds.pgSeedSql}`;
      const baseSetupMysql = `${ds.mysqlSchemaSql}\n${ds.mysqlSeedSql}`;

      // Verify solution output via PGlite if PG supported (or MySQL-only evaluated when MySQL runs)
      let visibleCols = ch.expectedColumns ?? [];
      let visibleRows: Record<string, unknown>[] = [];

      if (ch.solutionSqlPg) {
        const out = await computePgOutput(ch.datasetSlug, baseSetupPg, ch.solutionSqlPg);
        visibleCols = ch.expectedColumns ?? out.columns;
        visibleRows = out.rows;
      } else if (ch.solutionSqlMysql && process.env.MYSQL_SANDBOX_HOST) {
        const { runServerMysqlQuery } = await import(
          "../src/lib/sql-engine/server-evaluator"
        );
        const out = await runServerMysqlQuery(baseSetupMysql, ch.solutionSqlMysql);
        if (out.ok) {
          visibleCols = ch.expectedColumns ?? out.columns.map((c) => c.name);
          visibleRows = out.rows.map((r) =>
            Object.fromEntries(
              Object.entries(r).map(([k, v]) => [k, normalizeJsonValue(v)])
            )
          );
        } else {
          throw new Error(`MySQL solution failed for ${ch.slug}: ${out.error?.message}`);
        }
      }

      await prisma.challengeTestCase.create({
        data: {
          challengeId: dbChal.id,
          orderIndex: 1,
          isHidden: false,
          engine: ch.supportedEngines,
          description: "Visible sample dataset",
          setupSqlPg: baseSetupPg,
          setupSqlMysql: baseSetupMysql,
          expectedColumnsJson: visibleCols as unknown as Prisma.InputJsonValue,
          expectedRowsJson: visibleRows as unknown as Prisma.InputJsonValue,
        },
      });

      if (ch.hiddenCases && ch.hiddenCases.length > 0) {
        for (let hi = 0; hi < ch.hiddenCases.length; hi++) {
          const hc = ch.hiddenCases[hi];
          const hiddenPg = `${baseSetupPg}\n${hc.extraSeedPg ?? ""}`;
          const hiddenMysql = `${baseSetupMysql}\n${hc.extraSeedMysql ?? ""}`;
          let hiddenRows = visibleRows;
          if (ch.solutionSqlPg) {
            const hOut = await computePgOutput(
              ch.datasetSlug,
              baseSetupPg,
              ch.solutionSqlPg,
              hc.extraSeedPg
            );
            hiddenRows = hOut.rows;
          }
          await prisma.challengeTestCase.create({
            data: {
              challengeId: dbChal.id,
              orderIndex: hi + 2,
              isHidden: true,
              engine: ch.supportedEngines,
              description: hc.description,
              setupSqlPg: hiddenPg,
              setupSqlMysql: hiddenMysql,
              expectedColumnsJson: visibleCols as unknown as Prisma.InputJsonValue,
              expectedRowsJson: hiddenRows as unknown as Prisma.InputJsonValue,
            },
          });
        }
      }
    }
  }
  console.log(`Seeded ${ALL_CHALLENGES.length} challenges with verified test cases.`);

  // 4. Seed Daily Challenge for today
  if (firstDailyChallengeId) {
    const todayKey = formatDateKey(new Date(), "UTC");
    await prisma.dailyChallenge.upsert({
      where: { dateKey: todayKey },
      create: {
        dateKey: todayKey,
        challengeId: firstDailyChallengeId,
        bonusXp: 40,
      },
      update: { challengeId: firstDailyChallengeId },
    });
  }

  // 5. Seed Mystery Cases & Clues
  for (const mc of ALL_MYSTERY_CASES) {
    const datasetId = datasetRecordMap.get(mc.datasetSlug)!;
    const dbCase = await prisma.mysteryCase.upsert({
      where: { slug: mc.slug },
      create: {
        slug: mc.slug,
        caseNumber: mc.caseNumber,
        title: mc.title,
        subtitle: mc.subtitle,
        difficulty: mc.difficulty,
        minRank: mc.minRank,
        storyIntroMd: mc.storyIntroMd,
        briefingMd: mc.briefingMd,
        objectivesJson: mc.objectives as unknown as Prisma.InputJsonValue,
        suspectsJson: mc.suspects as unknown as Prisma.InputJsonValue,
        datasetId,
        supportedEngines: mc.supportedEngines,
        finalQuestionPrompt: mc.finalQuestionPrompt,
        expectedCulprit: mc.expectedCulprit,
        expectedEvidenceKey: mc.expectedEvidenceKey,
        hintsJson: mc.hints as unknown as Prisma.InputJsonValue,
        solutionExplanation: mc.solutionExplanation,
        xpReward: mc.xpReward,
        estimatedMinutes: mc.estimatedMinutes,
        isPublished: true,
      },
      update: {
        title: mc.title,
        subtitle: mc.subtitle,
        difficulty: mc.difficulty,
        storyIntroMd: mc.storyIntroMd,
        briefingMd: mc.briefingMd,
        objectivesJson: mc.objectives as unknown as Prisma.InputJsonValue,
        suspectsJson: mc.suspects as unknown as Prisma.InputJsonValue,
        datasetId,
        finalQuestionPrompt: mc.finalQuestionPrompt,
        expectedCulprit: mc.expectedCulprit,
        hintsJson: mc.hints as unknown as Prisma.InputJsonValue,
        solutionExplanation: mc.solutionExplanation,
      },
    });

    await prisma.mysteryClue.deleteMany({ where: { mysteryCaseId: dbCase.id } });
    for (const clue of mc.clues) {
      await prisma.mysteryClue.create({
        data: {
          mysteryCaseId: dbCase.id,
          orderIndex: clue.orderIndex,
          title: clue.title,
          description: clue.description,
          matchKeywords: clue.matchKeywords,
          clueText: clue.clueText,
          isStarter: Boolean(clue.isStarter),
        },
      });
    }
  }
  console.log(`Seeded ${ALL_MYSTERY_CASES.length} SQL Detective mystery cases.`);

  // 6. Seed Real-World Projects & Verified Tasks
  for (const proj of ALL_PROJECTS) {
    const ds = getDatasetBySlug(proj.datasetSlug);
    const datasetId = datasetRecordMap.get(proj.datasetSlug)!;
    const dbProj = await prisma.project.upsert({
      where: { slug: proj.slug },
      create: {
        slug: proj.slug,
        orderIndex: proj.orderIndex,
        title: proj.title,
        domain: proj.domain,
        description: proj.description,
        backgroundMd: proj.backgroundMd,
        difficulty: proj.difficulty,
        datasetId,
        supportedEngines: proj.supportedEngines,
        xpReward: proj.xpReward,
        estimatedMinutes: proj.estimatedMinutes,
        isPublished: true,
      },
      update: {
        title: proj.title,
        domain: proj.domain,
        description: proj.description,
        backgroundMd: proj.backgroundMd,
        datasetId,
      },
    });

    await prisma.projectTask.deleteMany({ where: { projectId: dbProj.id } });
    const basePg = `${ds.pgSchemaSql}\n${ds.pgSeedSql}`;

    for (const t of proj.tasks) {
      const out = await computePgOutput(proj.datasetSlug, basePg, t.solutionSqlPg);
      await prisma.projectTask.create({
        data: {
          projectId: dbProj.id,
          orderIndex: t.orderIndex,
          title: t.title,
          promptMd: t.promptMd,
          difficulty: t.difficulty,
          starterSqlPg: t.starterSqlPg,
          starterSqlMysql: t.starterSqlMysql,
          solutionSqlPg: t.solutionSqlPg,
          solutionSqlMysql: t.solutionSqlMysql,
          expectedColumnsJson: t.expectedColumns as unknown as Prisma.InputJsonValue,
          expectedRowsJson: out.rows as unknown as Prisma.InputJsonValue,
          requireOrder: t.requireOrder,
          hintsJson: t.hints as unknown as Prisma.InputJsonValue,
          explanationMd: t.explanationMd,
          xpReward: t.xpReward,
          isAssessment: t.isAssessment,
        },
      });
    }
  }
  console.log(`Seeded ${ALL_PROJECTS.length} Real-World SQL Lab projects.`);

  // 7. Seed Achievements
  for (const ach of ALL_ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { slug: ach.slug },
      create: ach,
      update: {
        name: ach.name,
        description: ach.description,
        icon: ach.icon,
        category: ach.category,
        conditionType: ach.conditionType,
        conditionTarget: ach.conditionTarget,
        xpBonus: ach.xpBonus,
      },
    });
  }
  console.log(`Seeded ${ALL_ACHIEVEMENTS.length} achievements.`);

  // 8. Seed Demo Learner & Admin Accounts
  const learnerPass = await bcrypt.hash("QueryQuest123!", 12);
  const adminPass = await bcrypt.hash("AdminQuest123!", 12);

  const learner = await prisma.user.upsert({
    where: { email: "alex@queryquest.dev" },
    create: {
      name: "Alex Rivera",
      email: "alex@queryquest.dev",
      passwordHash: learnerPass,
      role: "USER",
    },
    update: {},
  });

  await prisma.userProfile.upsert({
    where: { userId: learner.id },
    create: {
      userId: learner.id,
      username: "alex_sql",
      bio: "Preparing for Senior Analytics Engineer interviews across PostgreSQL and MySQL.",
      currentLevel: 1,
      totalXp: 0,
    },
    update: {},
  });
  await prisma.userStreak.upsert({
    where: { userId: learner.id },
    create: { userId: learner.id, currentStreak: 0, longestStreak: 0 },
    update: {},
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@queryquest.dev" },
    create: {
      name: "QueryQuest Admin",
      email: "admin@queryquest.dev",
      passwordHash: adminPass,
      role: "ADMIN",
    },
    update: { role: "ADMIN" },
  });

  await prisma.userProfile.upsert({
    where: { userId: admin.id },
    create: { userId: admin.id, username: "qq_admin", currentLevel: 1, totalXp: 0 },
    update: {},
  });
  await prisma.userStreak.upsert({
    where: { userId: admin.id },
    create: { userId: admin.id, currentStreak: 0, longestStreak: 0 },
    update: {},
  });

  console.log("Seed complete!");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    for (const pg of pgCache.values()) {
      await pg.close().catch(() => {});
    }
    const { closeMysqlSandboxPool } = await import(
      "../src/lib/sql-engine/mysql-server"
    );
    await closeMysqlSandboxPool();
    await prisma.$disconnect();
  });
