import { describe, expect, it } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { validateQueryResult } from "@/lib/sql-engine/validator";
import { classifySqlError, validateSqlSafety } from "@/lib/sql-engine/safety";
import {
  evaluateSqlSubmission,
  runServerMysqlQuery,
  runServerPgQuery,
} from "@/lib/sql-engine/server-evaluator";
import { traceSqlPipeline } from "@/lib/sql-engine/animator";
import type { SqlExecutionProvider, TableSchemaInfo } from "@/lib/sql-engine/types";
import { getDatasetBySlug } from "@/data/datasets";
import { ALL_CHALLENGES } from "@/data/challenges";
import { getLevelInfo } from "@/lib/gamification";
import { getDetectiveRank } from "@/data/mysteries";
import { buildChallengeTutorial } from "@/lib/challenge-tutorial";
import { buildLessonWalkthrough } from "@/lib/sql-engine/line-explainer";

describe("Result-Set Validator", () => {
  it("accepts matching unordered multiset when requireOrder is false", () => {
    const res = validateQueryResult({
      actualColumns: [{ name: "name" }, { name: "total" }],
      actualRows: [
        { name: "Bob", total: "200.50" },
        { name: "Alice", total: 100 },
      ],
      expectedColumns: ["name", "total"],
      expectedRows: [
        { name: "Alice", total: 100 },
        { name: "Bob", total: 200.5 },
      ],
      requireOrder: false,
    });
    expect(res.isCorrect).toBe(true);
  });

  it("detects wrong sort order when requireOrder is true", () => {
    const res = validateQueryResult({
      actualColumns: [{ name: "id" }],
      actualRows: [{ id: 2 }, { id: 1 }],
      expectedColumns: ["id"],
      expectedRows: [{ id: 1 }, { id: 2 }],
      requireOrder: true,
    });
    expect(res.isCorrect).toBe(false);
    expect(res.mistakeCategory).toBe("MISSING_ORDER_BY");
  });

  it("detects duplicate rows", () => {
    const res = validateQueryResult({
      actualColumns: [{ name: "country" }],
      actualRows: [{ country: "USA" }, { country: "USA" }, { country: "UK" }],
      expectedColumns: ["country"],
      expectedRows: [{ country: "USA" }, { country: "UK" }],
      requireOrder: false,
    });
    expect(res.isCorrect).toBe(false);
    expect(res.mistakeCategory).toBe("DUPLICATE_ROWS");
  });

  it("detects NULL handling discrepancy", () => {
    const res = validateQueryResult({
      actualColumns: [{ name: "dept" }],
      actualRows: [{ dept: "Eng" }],
      expectedColumns: ["dept"],
      expectedRows: [{ dept: "Eng" }, { dept: null }],
      requireOrder: false,
    });
    expect(res.isCorrect).toBe(false);
    expect(res.mistakeCategory).toBe("NULL_HANDLING");
  });
});

describe("Safety & Dialect Diagnostics", () => {
  it("blocks dangerous operations in both engines", () => {
    expect(validateSqlSafety("DROP DATABASE queryquest;", "postgresql").safe).toBe(false);
    expect(validateSqlSafety("SELECT * FROM mysql.user;", "mysql").safe).toBe(false);
    expect(validateSqlSafety("SELECT name FROM employees;", "postgresql").safe).toBe(true);
  });

  it("classifies PostgreSQL vs MySQL dialect mistakes", () => {
    const pgDiag = classifySqlError("syntax error", "postgresql", "SHOW TABLES;");
    expect(pgDiag.category).toBe("DIALECT_MISMATCH");

    const myDiag = classifySqlError("syntax error", "mysql", "SELECT * FROM t WHERE a ILIKE 'b';");
    expect(myDiag.category).toBe("DIALECT_MISMATCH");
  });
});

describe("Dual-Engine Execution & Hidden Test Evaluation", () => {
  it("executes PostgreSQL via PGlite and rejects buggy RANK() on hidden tie test", async () => {
    const ds = getDatasetBySlug("company_hr");
    const setupBase = `${ds.pgSchemaSql}\n${ds.pgSeedSql}`;
    const tieSeed = `${setupBase}\nINSERT INTO employees VALUES (99,'Twin VP','twin@acme.io',1,NULL,'VP',185000,'2025-01-01','active');`;

    const refSql = "SELECT (SELECT DISTINCT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1) AS second_highest_salary;";
    const validRes = await evaluateSqlSubmission({
      engine: "postgresql",
      userSql: refSql,
      requireOrder: false,
      testCases: [
        {
          id: "t1",
          isHidden: false,
          description: "Base",
          setupSqlPg: setupBase,
          setupSqlMysql: "",
          expectedColumns: ["second_highest_salary"],
          expectedRows: [{ second_highest_salary: 168000 }],
        },
        {
          id: "t2",
          isHidden: true,
          description: "Tie at top",
          setupSqlPg: tieSeed,
          setupSqlMysql: "",
          expectedColumns: ["second_highest_salary"],
          expectedRows: [{ second_highest_salary: 168000 }],
        },
      ],
    });
    expect(validRes.isCorrect).toBe(true);

    // Non-distinct LIMIT 1 OFFSET 1 fails on hidden tie case
    const buggyRes = await evaluateSqlSubmission({
      engine: "postgresql",
      userSql: "SELECT (SELECT salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1) AS second_highest_salary;",
      requireOrder: false,
      testCases: [
        {
          id: "t1",
          isHidden: false,
          description: "Base",
          setupSqlPg: setupBase,
          setupSqlMysql: "",
          expectedColumns: ["second_highest_salary"],
          expectedRows: [{ second_highest_salary: 168000 }],
        },
        {
          id: "t2",
          isHidden: true,
          description: "Tie at top",
          setupSqlPg: tieSeed,
          setupSqlMysql: "",
          expectedColumns: ["second_highest_salary"],
          expectedRows: [{ second_highest_salary: 168000 }],
        },
      ],
    });
    expect(buggyRes.isCorrect).toBe(false);
    expect(buggyRes.passedCount).toBe(1);
  });

  it("executes genuine MySQL 8.0 queries when sandbox is available", async () => {
    const ds = getDatasetBySlug("dialect_lab");
    const res = await runServerMysqlQuery(
      `${ds.mysqlSchemaSql}\n${ds.mysqlSeedSql}`,
      "SELECT VERSION() AS ver, COUNT(*) AS cnt FROM app_events WHERE payload->>'$.engine' = 'postgresql';"
    );
    if (res.error?.engineUnavailable) {
      // Honest unavailability check when MySQL sandbox isn't running
      expect(res.ok).toBe(false);
    } else {
      expect(res.ok).toBe(true);
      expect(String(res.rows[0]?.ver)).toMatch(/^8\.0/);
      expect(Number(res.rows[0]?.cnt)).toBe(2);
    }
  });

  it("traces SQL pipeline stages accurately for animator", async () => {
    const ds = getDatasetBySlug("company_hr");
    const setupSql = `${ds.pgSchemaSql}\n${ds.pgSeedSql}`;

    const mockProvider: SqlExecutionProvider = {
      getEngine: () => "postgresql",
      initialize: async () => {},
      executeQuery: (sql) => runServerPgQuery(setupSql, sql),
      getTables: async () => ["employees"],
      getTableSchema: async () => ({} as TableSchemaInfo),
      getTableData: (t) => runServerPgQuery(setupSql, `SELECT * FROM ${t} LIMIT 20;`),
      resetDatabase: async () => {},
      getDatabaseVersion: async () => "PostgreSQL (PGlite)",
    };

    const trace = await traceSqlPipeline(
      mockProvider,
      "SELECT department_id, COUNT(*) AS cnt, ROUND(AVG(salary)::numeric) AS avg_sal FROM employees WHERE salary > 50000 GROUP BY department_id HAVING AVG(salary) > 100000 ORDER BY avg_sal DESC;"
    );

    expect(trace.visualizable).toBe(true);
    expect(trace.stages.map((s) => s.stage)).toEqual([
      "FROM",
      "WHERE",
      "GROUP BY",
      "HAVING",
      "SELECT",
      "ORDER BY",
    ]);
    expect(trace.finalResult.ok).toBe(true);

    const partitionSql =
      "SELECT name, department_id, salary,\n  ROUND(AVG(salary) OVER (PARTITION BY department_id)::numeric, 0) AS dept_avg\nFROM employees\nWHERE department_id IS NOT NULL;";
    const partitionTrace = await traceSqlPipeline(mockProvider, partitionSql);
    const walkthrough = buildLessonWalkthrough(partitionSql, partitionTrace);
    expect(walkthrough.steps.length).toBeGreaterThanOrEqual(3);
    expect(walkthrough.steps[0]?.badge).toBe("FROM");
    expect(walkthrough.steps[0]?.lineNumbers).toEqual([3]);
    expect(walkthrough.steps.some((s) => s.badge === "WINDOW" && s.lineNumbers.includes(2))).toBe(true);
  });

  it("verifies cross-engine challenge count and gamification thresholds", () => {
    expect(ALL_CHALLENGES.length).toBeGreaterThanOrEqual(170);
    expect(getLevelInfo(0).title).toBe("SQL Beginner");
    expect(getLevelInfo(3200).level).toBe(8);
    expect(getDetectiveRank(0)).toBe("Rookie Detective");
    expect(getDetectiveRank(5)).toBe("SQL Master Detective");
  });

  it("verifies representative BOTH-engine challenges execute cleanly on BOTH PGlite and MySQL 8.0", async () => {
    const dualSlugs = [
      "active-employees-list",
      "highest-spending-customers",
      "category-revenue-breakdown",
      "employees-earning-more-than-managers",
      "second-highest-salary",
      "top-3-salaries-per-department",
      "consecutive-attendance-days",
      "mom-revenue-growth",
    ];
    for (const slug of dualSlugs) {
      const ch = ALL_CHALLENGES.find((c) => c.slug === slug)!;
      const ds = getDatasetBySlug(ch.datasetSlug);
      const pgOut = await runServerPgQuery(
        `${ds.pgSchemaSql}\n${ds.pgSeedSql}`,
        ch.solutionSqlPg!
      );
      expect(pgOut.ok, `PG failed for ${slug}: ${pgOut.error?.message}`).toBe(true);

      const myOut = await runServerMysqlQuery(
        `${ds.mysqlSchemaSql}\n${ds.mysqlSeedSql}`,
        ch.solutionSqlMysql!
      );
      if (!myOut.error?.engineUnavailable) {
        expect(myOut.ok, `MySQL failed for ${slug}: ${myOut.error?.message}`).toBe(true);
        const cmp = validateQueryResult({
          actualColumns: myOut.columns,
          actualRows: myOut.rows,
          expectedColumns: pgOut.columns.map((c) => c.name),
          expectedRows: pgOut.rows,
          requireOrder: ch.requireOrder,
        });
        expect(cmp.isCorrect, `PG vs MySQL mismatch on ${slug}: ${cmp.feedback}`).toBe(true);
      }
    }
  });

  it("generates verified tutorials and multiple valid SQL answers for SQL challenges", async () => {
    const sqlTypes = new Set(["WRITE_SQL", "COMPLETE_QUERY", "DEBUG_SQL", "BUSINESS_CASE"]);
    const sqlChallenges = ALL_CHALLENGES.filter((c) => sqlTypes.has(c.questionType));
    const singleOptionSlugs: string[] = [];
    const errors: string[] = [];
    const pgPool = new Map<string, PGlite>();

    async function execCachedPg(slug: string, setupSql: string, querySql: string) {
      let pg = pgPool.get(slug);
      if (!pg) {
        pg = new PGlite();
        await pg.exec(setupSql);
        pgPool.set(slug, pg);
      }
      await pg.exec("BEGIN;");
      try {
        const results = await pg.exec(querySql);
        const last = [...results].reverse().find((r) => r.fields.length > 0) ?? results[results.length - 1];
        const columns = last ? last.fields.map((f) => ({ name: f.name })) : [];
        const rows = last ? (last.rows as Record<string, unknown>[]) : [];
        return { ok: true as const, columns, rows };
      } catch (err) {
        return { ok: false as const, error: (err as Error).message, columns: [], rows: [] };
      } finally {
        await pg.exec("ROLLBACK;").catch(() => {});
      }
    }

    try {
      for (const ch of sqlChallenges) {
        const ds = getDatasetBySlug(ch.datasetSlug);
        const tutorial = buildChallengeTutorial({
          title: ch.title,
          description: ch.description,
          questionType: ch.questionType,
          supportedEngines: ch.supportedEngines,
          topicTags: ch.topicTags,
          datasetName: ds.name,
          expectedColumns: ch.expectedColumns ?? null,
          explanationMd: ch.explanationMd,
          hints: ch.hints,
          brokenSqlPg: ch.brokenSqlPg,
          brokenSqlMysql: ch.brokenSqlMysql,
          solutionSqlPg: ch.solutionSqlPg,
          solutionSqlMysql: ch.solutionSqlMysql,
          alternativeApproaches: ch.alternativeApproaches ?? null,
        });

        expect(tutorial.steps.length).toBeGreaterThanOrEqual(3);
        if (tutorial.solutions.length < 2) {
          singleOptionSlugs.push(ch.slug);
        }

        const setupPg = `${ds.pgSchemaSql}\n${ds.pgSeedSql}`;
        const primarySql = ch.solutionSqlPg;
        if (primarySql) {
          const expectedOut = await execCachedPg(ch.datasetSlug, setupPg, primarySql);
          if (!expectedOut.ok) {
            errors.push(`Primary PG failed on ${ch.slug}: ${expectedOut.error}`);
            continue;
          }

          for (const sol of tutorial.solutions) {
            if (sol.engineLabel === "MySQL 8.0") continue;
            const altOut = await execCachedPg(ch.datasetSlug, setupPg, sol.sql);
            if (!altOut.ok) {
              errors.push(`Alt "${sol.title}" failed on ${ch.slug}: ${altOut.error}`);
              continue;
            }
            const cmp = validateQueryResult({
              actualColumns: altOut.columns,
              actualRows: altOut.rows,
              expectedColumns: expectedOut.columns.map((c) => c.name),
              expectedRows: expectedOut.rows,
              requireOrder: ch.requireOrder,
            });
            if (!cmp.isCorrect) {
              errors.push(`Alt "${sol.title}" mismatch on ${ch.slug}: ${cmp.feedback}`);
            }
          }
        }
      }
    } finally {
      for (const pg of pgPool.values()) {
        await pg.close().catch(() => {});
      }
    }

    if (errors.length > 0) {
      throw new Error(`Errors (${errors.length}):\n${errors.join("\n")}`);
    }
    if (singleOptionSlugs.length > 0) {
      throw new Error(`Challenges with <2 options (${singleOptionSlugs.length}): ${singleOptionSlugs.join(", ")}`);
    }
  }, 60000);
});
