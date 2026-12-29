import mysql from "mysql2/promise";
import crypto from "node:crypto";
import type {
  SqlExecutionResult,
  TableColumnInfo,
  TableSchemaInfo,
} from "./types";
import { classifySqlError, validateSqlSafety } from "./safety";

let sandboxPool: mysql.Pool | null = null;

function getPoolSize(): number {
  const n = Number(process.env.MYSQL_SANDBOX_POOL_SIZE || 25);
  return Number.isFinite(n) && n >= 5 && n <= 200 ? Math.floor(n) : 25;
}

function getMysqlConfig(): mysql.PoolOptions | null {
  const url = process.env.MYSQL_SANDBOX_URL;
  if (url) {
    const parsed = new URL(url);
    return {
      host: parsed.hostname,
      port: Number(parsed.port || 3306),
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      multipleStatements: true,
      waitForConnections: true,
      connectionLimit: getPoolSize(),
      queueLimit: 200,
      connectTimeout: 4000,
      allowPublicKeyRetrieval: true,
    } as mysql.PoolOptions;
  }

  const host = process.env.MYSQL_SANDBOX_HOST;
  const user = process.env.MYSQL_SANDBOX_USER;
  if (!host || !user) return null;

  return {
    host,
    port: Number(process.env.MYSQL_SANDBOX_PORT || 3306),
    user,
    password: process.env.MYSQL_SANDBOX_PASSWORD ?? "",
    multipleStatements: true,
    waitForConnections: true,
    connectionLimit: getPoolSize(),
    queueLimit: 200,
    connectTimeout: 4000,
    allowPublicKeyRetrieval: true,
  } as mysql.PoolOptions;
}

function getPool(): mysql.Pool | null {
  if (sandboxPool) return sandboxPool;
  const cfg = getMysqlConfig();
  if (!cfg) return null;
  sandboxPool = mysql.createPool(cfg);
  return sandboxPool;
}

export async function closeMysqlSandboxPool() {
  if (sandboxPool) {
    await sandboxPool.end().catch(() => {});
    sandboxPool = null;
  }
}

export function buildSandboxSchemaName(sessionKey: string, datasetSlug: string): string {
  const hash = crypto
    .createHash("sha256")
    .update(sessionKey || "guest")
    .digest("hex")
    .slice(0, 12);
  const cleanSlug = datasetSlug.replace(/[^a-z0-9_]/gi, "_").toLowerCase().slice(0, 24);
  return `qq_sb_${hash}_${cleanSlug}`;
}

export async function checkMysqlSandboxHealth(): Promise<{
  available: boolean;
  version?: string;
  error?: string;
}> {
  const pool = getPool();
  if (!pool) {
    return {
      available: false,
      error:
        "MySQL 8.0 sandbox is not configured. Set MYSQL_SANDBOX_HOST / MYSQL_SANDBOX_USER (or MYSQL_SANDBOX_URL) in environment variables.",
    };
  }
  try {
    const [rows] = await pool.query<mysql.RowDataPacket[]>("SELECT VERSION() AS version");
    return {
      available: true,
      version: `MySQL ${rows[0]?.version ?? "8.0"}`,
    };
  } catch (err) {
    return {
      available: false,
      error:
        err instanceof Error
          ? `MySQL 8.0 sandbox unreachable: ${err.message}`
          : "MySQL 8.0 sandbox unreachable.",
    };
  }
}

export async function ensureMysqlDatasetSchema(
  schemaName: string,
  schemaSql: string,
  seedSql: string,
  forceReset = false
): Promise<void> {
  const pool = getPool();
  if (!pool) {
    throw new Error("MYSQL_UNAVAILABLE");
  }

  const conn = await pool.getConnection();
  try {
    if (forceReset) {
      await conn.query(`DROP SCHEMA IF EXISTS \`${schemaName}\`;`);
    }
    const [existing] = await conn.query<mysql.RowDataPacket[]>(
      "SELECT COUNT(*) AS cnt FROM information_schema.tables WHERE table_schema = ?",
      [schemaName]
    );
    const hasTables = Number(existing[0]?.cnt ?? 0) > 0;
    if (!hasTables) {
      await conn.query(`CREATE SCHEMA IF NOT EXISTS \`${schemaName}\`;`);
      await conn.query(`USE \`${schemaName}\`;`);
      if (schemaSql.trim()) {
        await conn.query(schemaSql);
      }
      if (seedSql.trim()) {
        await conn.query(seedSql);
      }
    }
  } finally {
    conn.release();
  }
}

export async function executeMysqlSandboxQuery(
  schemaName: string,
  sql: string
): Promise<SqlExecutionResult> {
  const safety = validateSqlSafety(sql, "mysql");
  if (!safety.safe) {
    return {
      ok: false,
      engine: "mysql",
      columns: [],
      rows: [],
      rowCount: 0,
      executionTimeMs: 0,
      error: {
        message: safety.reason || "Query rejected by sandbox safety policy.",
        category: "RESTRICTED_OPERATION",
      },
    };
  }

  const pool = getPool();
  if (!pool) {
    return {
      ok: false,
      engine: "mysql",
      columns: [],
      rows: [],
      rowCount: 0,
      executionTimeMs: 0,
      error: {
        message:
          "MySQL 8.0 sandbox server is not configured. Configure MYSQL_SANDBOX_* to run genuine MySQL queries.",
        category: "RESTRICTED_OPERATION",
        engineUnavailable: true,
      },
    };
  }

  const start = performance.now();
  const conn = await pool.getConnection();
  try {
    await conn.query(`USE \`${schemaName}\`;`);
    await conn.query("SET SESSION MAX_EXECUTION_TIME = 3000;");

    const [rawResult, rawFields] = await conn.query(sql);
    const executionTimeMs = Math.max(1, Math.round(performance.now() - start));

    // Handle single vs multi-statement results
    let rowsArr: Record<string, unknown>[] = [];
    let fieldPackets: mysql.FieldPacket[] = [];
    let affectedRows: number | undefined;

    if (Array.isArray(rawResult)) {
      if (rawResult.length > 0 && Array.isArray(rawResult[0])) {
        // Multi-statement: find last array result set
        const multiFields = rawFields as unknown as mysql.FieldPacket[][];
        for (let i = rawResult.length - 1; i >= 0; i--) {
          if (Array.isArray(rawResult[i])) {
            rowsArr = rawResult[i] as Record<string, unknown>[];
            fieldPackets = multiFields?.[i] ?? [];
            break;
          }
        }
      } else if (
        rawResult.length > 0 &&
        typeof (rawResult[rawResult.length - 1] as { affectedRows?: number }).affectedRows === "number"
      ) {
        const lastOk = rawResult[rawResult.length - 1] as mysql.ResultSetHeader;
        affectedRows = lastOk.affectedRows;
      } else {
        rowsArr = rawResult as Record<string, unknown>[];
        fieldPackets = (rawFields as mysql.FieldPacket[]) ?? [];
      }
    } else if (rawResult && typeof (rawResult as mysql.ResultSetHeader).affectedRows === "number") {
      affectedRows = (rawResult as mysql.ResultSetHeader).affectedRows;
    }

    const maxRows = 1000;
    const truncated = rowsArr.length > maxRows;
    const sliced = truncated ? rowsArr.slice(0, maxRows) : rowsArr;
    const columns =
      fieldPackets.length > 0
        ? fieldPackets.map((f) => ({ name: f.name }))
        : sliced.length > 0
        ? Object.keys(sliced[0]).map((name) => ({ name }))
        : [];

    return {
      ok: true,
      engine: "mysql",
      columns,
      rows: sliced,
      rowCount: rowsArr.length,
      affectedRows,
      truncated,
      executionTimeMs,
      notices: truncated
        ? [`Showing first ${maxRows} of ${rowsArr.length} rows.`]
        : columns.length === 0
        ? [`Statement completed (${affectedRows ?? 0} affected row(s)).`]
        : undefined,
    };
  } catch (err) {
    const executionTimeMs = Math.max(1, Math.round(performance.now() - start));
    const msg = err instanceof Error ? err.message : String(err);
    const code = (err as { code?: string })?.code;
    const unavailable =
      code === "ECONNREFUSED" || code === "ENOTFOUND" || code === "ER_ACCESS_DENIED_ERROR";
    const diag = classifySqlError(msg, "mysql", sql);
    return {
      ok: false,
      engine: "mysql",
      columns: [],
      rows: [],
      rowCount: 0,
      executionTimeMs,
      error: {
        message: msg,
        code,
        category: diag.category,
        hint: diag.hint,
        engineUnavailable: unavailable,
      },
    };
  } finally {
    conn.release();
  }
}

export async function getMysqlSchemaTables(schemaName: string): Promise<string[]> {
  const pool = getPool();
  if (!pool) return [];
  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT table_name AS tableName
     FROM information_schema.tables
     WHERE table_schema = ? AND table_type = 'BASE TABLE'
     ORDER BY table_name;`,
    [schemaName]
  );
  return rows.map((r) => String(r.tableName));
}

export async function getMysqlTableDetails(
  schemaName: string,
  tableName: string
): Promise<TableSchemaInfo> {
  const pool = getPool();
  if (!pool) throw new Error("MYSQL_UNAVAILABLE");

  const [cols] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT
       column_name AS columnName,
       column_type AS dataType,
       is_nullable AS isNullable,
       column_key AS columnKey,
       column_default AS columnDefault
     FROM information_schema.columns
     WHERE table_schema = ? AND table_name = ?
     ORDER BY ordinal_position;`,
    [schemaName, tableName]
  );

  const [fks] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT
       column_name AS columnName,
       referenced_table_name AS refTable,
       referenced_column_name AS refColumn
     FROM information_schema.key_column_usage
     WHERE table_schema = ? AND table_name = ? AND referenced_table_name IS NOT NULL;`,
    [schemaName, tableName]
  );

  const fkMap = new Map(
    fks.map((f) => [
      String(f.columnName),
      { table: String(f.refTable), column: String(f.refColumn) },
    ])
  );

  const safeTable = `\`${tableName.replace(/`/g, "``")}\``;
  const [cntRows] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT COUNT(*) AS cnt FROM \`${schemaName}\`.${safeTable};`
  );

  const columns: TableColumnInfo[] = cols.map((c) => ({
    name: String(c.columnName),
    dataType: String(c.dataType),
    nullable: String(c.isNullable) === "YES",
    isPrimaryKey: String(c.columnKey) === "PRI",
    foreignKey: fkMap.get(String(c.columnName)) ?? null,
    defaultValue: c.columnDefault === null ? null : String(c.columnDefault),
  }));

  return {
    name: tableName,
    rowCount: Number(cntRows[0]?.cnt ?? 0),
    columns,
  };
}

export async function withDisposableMysqlSchema<T>(
  setupSql: string,
  fn: (schemaName: string) => Promise<T>
): Promise<T> {
  const pool = getPool();
  if (!pool) {
    throw new Error("MYSQL_UNAVAILABLE");
  }
  const schemaName = `qq_sb_eval_${crypto.randomBytes(6).toString("hex")}`;
  const conn = await pool.getConnection();
  try {
    await conn.query(`CREATE SCHEMA \`${schemaName}\`;`);
    await conn.query(`USE \`${schemaName}\`;`);
    if (setupSql.trim()) {
      await conn.query(setupSql);
    }
    return await fn(schemaName);
  } finally {
    try {
      await conn.query(`DROP SCHEMA IF EXISTS \`${schemaName}\`;`);
    } catch {
      // Ignore cleanup errors
    }
    conn.release();
  }
}

/**
 * Safely drops orphaned `qq_sb_*` sandbox schemas whose latest table activity
 * is older than `maxAgeHours` (default: 24h) to keep MySQL clean under scale.
 */
export async function pruneStaleMysqlSchemas(
  maxAgeHours = 24
): Promise<{ checked: number; dropped: string[] }> {
  const pool = getPool();
  if (!pool) {
    throw new Error("MYSQL_UNAVAILABLE");
  }

  const [rows] = await pool.query<mysql.RowDataPacket[]>(
    `SELECT
       s.SCHEMA_NAME AS schemaName,
       MAX(COALESCE(t.UPDATE_TIME, t.CREATE_TIME)) AS lastActivity
     FROM information_schema.SCHEMATA s
     LEFT JOIN information_schema.TABLES t
       ON t.TABLE_SCHEMA = s.SCHEMA_NAME
     WHERE s.SCHEMA_NAME LIKE 'qq\\_sb\\_%'
     GROUP BY s.SCHEMA_NAME;`
  );

  const cutoffMs = Date.now() - Math.max(1, maxAgeHours) * 3600 * 1000;
  const dropped: string[] = [];

  for (const row of rows) {
    const name = String(row.schemaName ?? "");
    if (!name.startsWith("qq_sb_")) continue;
    const isDisposable = name.startsWith("qq_sb_eval_");
    const lastMs = row.lastActivity ? new Date(String(row.lastActivity)).getTime() : 0;
    if (isDisposable || !lastMs || lastMs < cutoffMs) {
      const safeName = `\`${name.replace(/`/g, "``")}\``;
      await pool.query(`DROP SCHEMA IF EXISTS ${safeName};`);
      dropped.push(name);
    }
  }

  return { checked: rows.length, dropped };
}
