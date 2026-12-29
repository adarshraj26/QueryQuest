import { PGlite } from "@electric-sql/pglite";
import type { SqlEngine, SqlExecutionResult, MistakeCategory } from "./types";
import { classifySqlError, validateSqlSafety } from "./safety";
import { validateQueryResult } from "./validator";
import { executeMysqlSandboxQuery, withDisposableMysqlSchema } from "./mysql-server";

export interface TestCaseSpec {
  id: string;
  isHidden: boolean;
  description: string;
  setupSqlPg: string;
  setupSqlMysql: string;
  expectedColumns: string[];
  expectedRows: Record<string, unknown>[];
}

export interface ChallengeEvaluationResult {
  isCorrect: boolean;
  passedCount: number;
  totalCount: number;
  feedback: string;
  mistakeCategory?: MistakeCategory;
  executionTimeMs: number;
  visibleOutput?: SqlExecutionResult;
}

export async function runServerPgQuery(
  setupSql: string,
  userSql: string
): Promise<SqlExecutionResult> {
  const safety = validateSqlSafety(userSql, "postgresql");
  if (!safety.safe) {
    return {
      ok: false,
      engine: "postgresql",
      columns: [],
      rows: [],
      rowCount: 0,
      executionTimeMs: 0,
      error: {
        message: safety.reason || "Restricted SQL statement.",
        category: "RESTRICTED_OPERATION",
      },
    };
  }

  const db = new PGlite();
  const start = performance.now();
  try {
    await db.exec(setupSql);
    await db.exec("SET statement_timeout = 3500;");
    const results = await db.exec(userSql);
    const executionTimeMs = Math.max(1, Math.round(performance.now() - start));

    const meaningful =
      [...results].reverse().find((r) => r.fields.length > 0) ??
      results[results.length - 1];

    if (!meaningful) {
      return {
        ok: true,
        engine: "postgresql",
        columns: [],
        rows: [],
        rowCount: 0,
        executionTimeMs,
      };
    }

    return {
      ok: true,
      engine: "postgresql",
      columns: meaningful.fields.map((f) => ({ name: f.name })),
      rows: meaningful.rows.slice(0, 1000) as Record<string, unknown>[],
      rowCount: meaningful.rows.length,
      executionTimeMs,
    };
  } catch (err) {
    const executionTimeMs = Math.max(1, Math.round(performance.now() - start));
    const msg = err instanceof Error ? err.message : String(err);
    const diag = classifySqlError(msg, "postgresql", userSql);
    return {
      ok: false,
      engine: "postgresql",
      columns: [],
      rows: [],
      rowCount: 0,
      executionTimeMs,
      error: {
        message: msg,
        category: diag.category,
        hint: diag.hint,
      },
    };
  } finally {
    await db.close().catch(() => {});
  }
}

export async function runServerMysqlQuery(
  setupSql: string,
  userSql: string
): Promise<SqlExecutionResult> {
  const safety = validateSqlSafety(userSql, "mysql");
  if (!safety.safe) {
    return {
      ok: false,
      engine: "mysql",
      columns: [],
      rows: [],
      rowCount: 0,
      executionTimeMs: 0,
      error: {
        message: safety.reason || "Restricted SQL statement.",
        category: "RESTRICTED_OPERATION",
      },
    };
  }

  try {
    return await withDisposableMysqlSchema(setupSql, async (schemaName) => {
      return executeMysqlSandboxQuery(schemaName, userSql);
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      ok: false,
      engine: "mysql",
      columns: [],
      rows: [],
      rowCount: 0,
      executionTimeMs: 0,
      error: {
        message:
          msg === "MYSQL_UNAVAILABLE"
            ? "MySQL 8.0 sandbox is offline or unconfigured."
            : msg,
        category: "RESTRICTED_OPERATION",
        engineUnavailable: true,
      },
    };
  }
}

export async function evaluateSqlSubmission(params: {
  engine: SqlEngine;
  userSql: string;
  requireOrder: boolean;
  testCases: TestCaseSpec[];
}): Promise<ChallengeEvaluationResult> {
  const { engine, userSql, requireOrder, testCases } = params;
  let passedCount = 0;
  let totalExecMs = 0;
  let visibleOutput: SqlExecutionResult | undefined;

  for (const tc of testCases) {
    const setupSql = engine === "postgresql" ? tc.setupSqlPg : tc.setupSqlMysql;
    const execResult =
      engine === "postgresql"
        ? await runServerPgQuery(setupSql, userSql)
        : await runServerMysqlQuery(setupSql, userSql);

    totalExecMs += execResult.executionTimeMs;
    if (!tc.isHidden && !visibleOutput) {
      visibleOutput = execResult;
    }

    if (!execResult.ok) {
      return {
        isCorrect: false,
        passedCount,
        totalCount: testCases.length,
        feedback: execResult.error?.message || "SQL execution error.",
        mistakeCategory: execResult.error?.category ?? "SYNTAX_ERROR",
        executionTimeMs: totalExecMs,
        visibleOutput: tc.isHidden ? visibleOutput : execResult,
      };
    }

    const validation = validateQueryResult({
      actualColumns: execResult.columns,
      actualRows: execResult.rows,
      expectedColumns: tc.expectedColumns,
      expectedRows: tc.expectedRows,
      requireOrder,
    });

    if (!validation.isCorrect) {
      const prefix = tc.isHidden
        ? `Failed hidden edge-case test (${tc.description}): `
        : "";
      return {
        isCorrect: false,
        passedCount,
        totalCount: testCases.length,
        feedback: `${prefix}${validation.feedback}`,
        mistakeCategory: validation.mistakeCategory,
        executionTimeMs: totalExecMs,
        visibleOutput,
      };
    }

    passedCount++;
  }

  return {
    isCorrect: true,
    passedCount,
    totalCount: testCases.length,
    feedback: `All ${testCases.length} test case(s) passed on ${engine === "postgresql" ? "PostgreSQL" : "MySQL 8.0"}!`,
    executionTimeMs: totalExecMs,
    visibleOutput,
  };
}
