import type {
  SqlEngine,
  SqlExecutionProvider,
  SqlExecutionResult,
  TableSchemaInfo,
} from "./types";

function getSandboxSessionId(): string {
  if (typeof window === "undefined") return "server";
  const key = "qq_mysql_sandbox_id";
  let val = window.sessionStorage.getItem(key);
  if (!val) {
    val = crypto.randomUUID();
    window.sessionStorage.setItem(key, val);
  }
  return val;
}

export class MySQLProvider implements SqlExecutionProvider {
  private currentDatasetSlug = "ecommerce";

  getEngine(): SqlEngine {
    return "mysql";
  }

  async initialize(datasetSlug: string): Promise<void> {
    this.currentDatasetSlug = datasetSlug;
    const res = await fetch("/api/sql/mysql/init", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        datasetSlug,
        sandboxId: getSandboxSessionId(),
        reset: false,
      }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "MySQL 8.0 sandbox initialization failed.");
    }
  }

  async resetDatabase(datasetSlug: string): Promise<void> {
    this.currentDatasetSlug = datasetSlug;
    const res = await fetch("/api/sql/mysql/init", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        datasetSlug,
        sandboxId: getSandboxSessionId(),
        reset: true,
      }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "MySQL 8.0 sandbox reset failed.");
    }
  }

  async executeQuery(sql: string): Promise<SqlExecutionResult> {
    const res = await fetch("/api/sql/mysql/execute", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        datasetSlug: this.currentDatasetSlug,
        sandboxId: getSandboxSessionId(),
        sql,
      }),
    });
    const data = await res.json();
    return data as SqlExecutionResult;
  }

  async getTables(): Promise<string[]> {
    const res = await fetch(
      `/api/sql/mysql/schema?datasetSlug=${encodeURIComponent(this.currentDatasetSlug)}&sandboxId=${encodeURIComponent(getSandboxSessionId())}`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.tables ?? [];
  }

  async getTableSchema(tableName: string): Promise<TableSchemaInfo> {
    const res = await fetch(
      `/api/sql/mysql/schema?datasetSlug=${encodeURIComponent(this.currentDatasetSlug)}&sandboxId=${encodeURIComponent(getSandboxSessionId())}&table=${encodeURIComponent(tableName)}`
    );
    const data = await res.json();
    if (!res.ok || !data.schema) {
      throw new Error(data.error || "Failed to inspect MySQL table schema.");
    }
    return data.schema as TableSchemaInfo;
  }

  async getTableData(tableName: string, limit = 50): Promise<SqlExecutionResult> {
    const safeTable = `\`${tableName.replace(/`/g, "``")}\``;
    return this.executeQuery(`SELECT * FROM ${safeTable} LIMIT ${Math.min(limit, 200)};`);
  }

  async getDatabaseVersion(): Promise<string> {
    const res = await fetch("/api/sql/mysql/status");
    const data = await res.json();
    return data.version ?? "MySQL 8.0 (Sandbox)";
  }
}
