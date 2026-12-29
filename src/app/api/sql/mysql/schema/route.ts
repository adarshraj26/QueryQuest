import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getDatasetBySlug } from "@/data/datasets";
import {
  buildSandboxSchemaName,
  ensureMysqlDatasetSchema,
  getMysqlSchemaTables,
  getMysqlTableDetails,
} from "@/lib/sql-engine/mysql-server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const datasetSlug = searchParams.get("datasetSlug") || "ecommerce";
    const sandboxId = searchParams.get("sandboxId") || "guest";
    const table = searchParams.get("table");

    const session = await auth();
    const sessionKey = session?.user?.id || sandboxId;
    const schemaName = buildSandboxSchemaName(sessionKey, datasetSlug);

    const dbDataset = await db.dataset
      .findUnique({ where: { slug: datasetSlug } })
      .catch(() => null);
    const fallback = getDatasetBySlug(datasetSlug);

    await ensureMysqlDatasetSchema(
      schemaName,
      dbDataset?.mysqlSchemaSql ?? fallback.mysqlSchemaSql,
      dbDataset?.mysqlSeedSql ?? fallback.mysqlSeedSql,
      false
    );

    if (table) {
      const schema = await getMysqlTableDetails(schemaName, table);
      return NextResponse.json({ schema });
    }

    const tables = await getMysqlSchemaTables(schemaName);
    return NextResponse.json({ tables });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to inspect MySQL schema.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
