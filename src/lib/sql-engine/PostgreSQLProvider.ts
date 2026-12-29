import type {
  SqlEngine,
  SqlExecutionProvider,
  SqlExecutionResult,
  TableColumnInfo,
  TableSchemaInfo,
} from "./types";
import { classifySqlError, validateSqlSafety } from "./safety";

type PGliteInstance = import("@electric-sql/pglite").PGlite;

let cachedAssets:
  | Promise<{
      pgliteWasmModule: WebAssembly.Module;
      initdbWasmModule: WebAssembly.Module;
      fsBundle: Blob;
    }>
  | null = null;

async function loadBrowserAssets() {
  if (!cachedAssets) {
    cachedAssets = (async () => {
      const [pgliteRes, initdbRes, dataRes] = await Promise.all([
        fetch("/pglite/pglite.wasm"),
        fetch("/pglite/initdb.wasm"),
        fetch("/pglite/pglite.data"),
      ]);
      if (!pgliteRes.ok || !initdbRes.ok || !dataRes.ok) {
        throw new Error("Failed to load PostgreSQL WASM assets.");
      }
      const [pgliteWasmModule, initdbWasmModule, fsBundle] = await Promise.all([
        WebAssembly.compileStreaming(pgliteRes),
        WebAssembly.compileStreaming(initdbRes),
        dataRes.blob(),
      ]);
      return { pgliteWasmModule, initdbWasmModule, fsBundle };
    })();
  }
  return cachedAssets;
}

export class PostgreSQLProvider implements SqlExecutionProvider {
  private instances = new Map<string, PGliteInstance>();
  private currentDatasetSlug = "ecommerce";
  private initPromises = new Map<string, Promise<PGliteInstance>>();

  getEngine(): SqlEngine {
    return "postgresql";
  }

  private async createInstance(): Promise<PGliteInstance> {
    const { PGlite } = await import("@electric-sql/pglite");
    if (typeof window !== "undefined") {
      try {
        const assets = await loadBrowserAssets();
        return await PGlite.create({
          pgliteWasmModule: assets.pgliteWasmModule,
          initdbWasmModule: assets.initdbWasmModule,
          fsBundle: assets.fsBundle,
        });
      } catch {
        return await PGlite.create();
      }
    }
    return await PGlite.create();
  }

  async initialize(datasetSlug: string, schemaSql: string, seedSql: string): Promise<void> {
    this.currentDatasetSlug = datasetSlug;
    if (this.instances.has(datasetSlug)) return;

    const existingPromise = this.initPromises.get(datasetSlug);
    if (existingPromise) {
      await existingPromise;
      return;
    }

    const promise = (async () => {
      const db = await this.createInstance();
      await db.exec(schemaSql);
      if (seedSql.trim()) {
        await db.exec(seedSql);
      }
      this.instances.set(datasetSlug, db);
      return db;
    })();

    this.initPromises.set(datasetSlug, promise);
    try {
      await promise;
    } finally {
      this.initPromises.delete(datasetSlug);
    }
  }

  private getActiveInstance(): PGliteInstance {
    const db = this.instances.get(this.currentDatasetSlug);
    if (!db) {
      throw new Error(`PostgreSQL dataset "${this.currentDatasetSlug}" is not initialized.`);
    }
    return db;
  }

  async resetDatabase(datasetSlug: string, schemaSql: string, seedSql: string): Promise<void> {
    const existing = this.instances.get(datasetSlug);
    if (existing) {
      try {
        await existing.close();
      } catch {
        // Ignore close errors during reset
      }
      this.instances.delete(datasetSlug);
    }
    await this.initialize(datasetSlug, schemaSql, seedSql);
  }

  async executeQuery(sql: string): Promise<SqlExecutionResult> {
    const safety = validateSqlSafety(sql, "postgresql");
    if (!safety.safe) {
      return {
        ok: false,
        engine: "postgresql",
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

    const db = this.getActiveInstance();
    const start = performance.now();

    try {
      await db.exec("SET statement_timeout = 4000;");
      const results = await db.exec(sql);
      const executionTimeMs = Math.max(1, Math.round(performance.now() - start));

      // Take the last statement result that has rows or fields, or the last executed statement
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
          notices: ["Statement executed with no result set."],
        };
      }

      const maxRows = 1000;
      const truncated = meaningful.rows.length > maxRows;
      const slicedRows = (
        truncated ? meaningful.rows.slice(0, maxRows) : meaningful.rows
      ) as Record<string, unknown>[];

      const columns = meaningful.fields.map((f) => ({
        name: f.name,
        type: String(f.dataTypeID),
      }));

      return {
        ok: true,
        engine: "postgresql",
        columns,
        rows: slicedRows,
        rowCount: meaningful.rows.length,
        affectedRows: meaningful.affectedRows,
        truncated,
        executionTimeMs,
        notices: truncated
          ? [`Showing first ${maxRows} of ${meaningful.rows.length} rows.`]
          : undefined,
      };
    } catch (err) {
      const executionTimeMs = Math.max(1, Math.round(performance.now() - start));
      const rawMessage = err instanceof Error ? err.message : String(err);
      const diag = classifySqlError(rawMessage, "postgresql", sql);
      return {
        ok: false,
        engine: "postgresql",
        columns: [],
        rows: [],
        rowCount: 0,
        executionTimeMs,
        error: {
          message: rawMessage,
          category: diag.category,
          hint: diag.hint,
        },
      };
    }
  }

  async getTables(): Promise<string[]> {
    const db = this.getActiveInstance();
    const res = await db.query<{ table_name: string }>(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
       ORDER BY table_name;`
    );
    return res.rows.map((r) => r.table_name);
  }

  async getTableSchema(tableName: string): Promise<TableSchemaInfo> {
    const db = this.getActiveInstance();
    const colRes = await db.query<{
      column_name: string;
      data_type: string;
      is_nullable: string;
      column_default: string | null;
    }>(
      `SELECT column_name, data_type, is_nullable, column_default
       FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = $1
       ORDER BY ordinal_position;`,
      [tableName]
    );

    const pkRes = await db.query<{ column_name: string }>(
      `SELECT kcu.column_name
       FROM information_schema.table_constraints tc
       JOIN information_schema.key_column_usage kcu
         ON tc.constraint_name = kcu.constraint_name
         AND tc.table_schema = kcu.table_schema
       WHERE tc.constraint_type = 'PRIMARY KEY'
         AND tc.table_schema = 'public'
         AND tc.table_name = $1;`,
      [tableName]
    );
    const pkSet = new Set(pkRes.rows.map((r) => r.column_name));

    const fkRes = await db.query<{
      column_name: string;
      foreign_table_name: string;
      foreign_column_name: string;
    }>(
      `SELECT
         kcu.column_name,
         ccu.table_name AS foreign_table_name,
         ccu.column_name AS foreign_column_name
       FROM information_schema.table_constraints tc
       JOIN information_schema.key_column_usage kcu
         ON tc.constraint_name = kcu.constraint_name
         AND tc.table_schema = kcu.table_schema
       JOIN information_schema.constraint_column_usage ccu
         ON ccu.constraint_name = tc.constraint_name
         AND ccu.table_schema = tc.table_schema
       WHERE tc.constraint_type = 'FOREIGN KEY'
         AND tc.table_schema = 'public'
         AND tc.table_name = $1;`,
      [tableName]
    );
    const fkMap = new Map(
      fkRes.rows.map((r) => [
        r.column_name,
        { table: r.foreign_table_name, column: r.foreign_column_name },
      ])
    );

    const safeIdent = `"${tableName.replace(/"/g, '""')}"`;
    const countRes = await db.query<{ count: string }>(
      `SELECT COUNT(*)::text AS count FROM ${safeIdent};`
    );
    const rowCount = Number(countRes.rows[0]?.count ?? 0);

    const columns: TableColumnInfo[] = colRes.rows.map((c) => ({
      name: c.column_name,
      dataType: c.data_type,
      nullable: c.is_nullable === "YES",
      isPrimaryKey: pkSet.has(c.column_name),
      foreignKey: fkMap.get(c.column_name) ?? null,
      defaultValue: c.column_default,
    }));

    return { name: tableName, rowCount, columns };
  }

  async getTableData(tableName: string, limit = 50): Promise<SqlExecutionResult> {
    const safeIdent = `"${tableName.replace(/"/g, '""')}"`;
    return this.executeQuery(`SELECT * FROM ${safeIdent} LIMIT ${Math.min(limit, 200)};`);
  }

  async getDatabaseVersion(): Promise<string> {
    const db = this.getActiveInstance();
    const res = await db.query<{ version: string }>("SELECT version();");
    return res.rows[0]?.version ?? "PostgreSQL (PGlite WASM)";
  }
}
