import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getDatasetBySlug } from "@/data/datasets";
import {
  buildSandboxSchemaName,
  ensureMysqlDatasetSchema,
} from "@/lib/sql-engine/mysql-server";

const bodySchema = z.object({
  datasetSlug: z.string().min(1).max(60),
  sandboxId: z.string().min(1).max(80).optional(),
  reset: z.boolean().optional(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const parsed = bodySchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
    }

    const session = await auth();
    const sessionKey = session?.user?.id || parsed.data.sandboxId || "guest";
    const schemaName = buildSandboxSchemaName(sessionKey, parsed.data.datasetSlug);

    const dbDataset = await db.dataset
      .findUnique({ where: { slug: parsed.data.datasetSlug } })
      .catch(() => null);
    const fallback = getDatasetBySlug(parsed.data.datasetSlug);

    const schemaSql = dbDataset?.mysqlSchemaSql ?? fallback.mysqlSchemaSql;
    const seedSql = dbDataset?.mysqlSeedSql ?? fallback.mysqlSeedSql;

    await ensureMysqlDatasetSchema(
      schemaName,
      schemaSql,
      seedSql,
      Boolean(parsed.data.reset)
    );

    return NextResponse.json({ ok: true, schemaName });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to initialize MySQL sandbox.";
    const unavailable = msg.includes("MYSQL_UNAVAILABLE") || msg.includes("ECONNREFUSED");
    return NextResponse.json(
      {
        error: unavailable
          ? "MySQL 8.0 sandbox server is offline or unconfigured."
          : msg,
        engineUnavailable: unavailable,
      },
      { status: unavailable ? 503 : 500 }
    );
  }
}
