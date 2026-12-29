import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getDatasetBySlug } from "@/data/datasets";
import { checkRateLimitAsync, rateLimitResponse } from "@/lib/rate-limit";
import {
  buildSandboxSchemaName,
  ensureMysqlDatasetSchema,
  executeMysqlSandboxQuery,
} from "@/lib/sql-engine/mysql-server";

const bodySchema = z.object({
  datasetSlug: z.string().min(1).max(60),
  sandboxId: z.string().min(1).max(80).optional(),
  sql: z.string().min(1).max(25000),
});

export async function POST(req: Request) {
  const rl = await checkRateLimitAsync(req, {
    bucket: "mysql-execute",
    limit: 40,
    windowMs: 60_000,
  });
  if (!rl.allowed) return rateLimitResponse(rl);

  try {
    const json = await req.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          engine: "mysql",
          columns: [],
          rows: [],
          rowCount: 0,
          executionTimeMs: 0,
          error: {
            message: parsed.error.issues[0]?.message ?? "Invalid SQL payload.",
            category: "SYNTAX_ERROR",
          },
        },
        { status: 400 }
      );
    }

    const session = await auth();
    const sessionKey = session?.user?.id || parsed.data.sandboxId || "guest";
    const schemaName = buildSandboxSchemaName(sessionKey, parsed.data.datasetSlug);

    const dbDataset = await db.dataset
      .findUnique({ where: { slug: parsed.data.datasetSlug } })
      .catch(() => null);
    const fallback = getDatasetBySlug(parsed.data.datasetSlug);

    await ensureMysqlDatasetSchema(
      schemaName,
      dbDataset?.mysqlSchemaSql ?? fallback.mysqlSchemaSql,
      dbDataset?.mysqlSeedSql ?? fallback.mysqlSeedSql,
      false
    );

    const result = await executeMysqlSandboxQuery(schemaName, parsed.data.sql);
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "MySQL execution error.";
    const unavailable = msg.includes("MYSQL_UNAVAILABLE") || msg.includes("ECONNREFUSED");
    return NextResponse.json(
      {
        ok: false,
        engine: "mysql",
        columns: [],
        rows: [],
        rowCount: 0,
        executionTimeMs: 0,
        error: {
          message: unavailable
            ? "MySQL 8.0 sandbox server is offline or unconfigured."
            : msg,
          category: "RESTRICTED_OPERATION",
          engineUnavailable: unavailable,
        },
      },
      { status: unavailable ? 503 : 500 }
    );
  }
}
