export type SqlEngine = "postgresql" | "mysql";

export type MistakeCategory =
  | "SYNTAX_ERROR"
  | "WRONG_COLUMN_NAMES"
  | "MISSING_ORDER_BY"
  | "DUPLICATE_ROWS"
  | "WRONG_ROW_COUNT"
  | "NULL_HANDLING"
  | "JOIN_CARDINALITY"
  | "GROUP_BY_ERROR"
  | "VALUE_MISMATCH"
  | "DIALECT_MISMATCH"
  | "TIMEOUT"
  | "RESTRICTED_OPERATION";

export interface ResultColumn {
  name: string;
  type?: string;
}

export interface SqlErrorInfo {
  message: string;
  code?: string;
  hint?: string;
  position?: number;
  category: MistakeCategory;
  engineUnavailable?: boolean;
}

export interface SqlExecutionResult {
  ok: boolean;
  engine: SqlEngine;
  columns: ResultColumn[];
  rows: Record<string, unknown>[];
  rowCount: number;
  affectedRows?: number;
  truncated?: boolean;
  executionTimeMs: number;
  statementType?: string;
  notices?: string[];
  error?: SqlErrorInfo;
}

export interface TableColumnInfo {
  name: string;
  dataType: string;
  nullable: boolean;
  isPrimaryKey: boolean;
  foreignKey?: {
    table: string;
    column: string;
  } | null;
  defaultValue?: string | null;
}

export interface TableSchemaInfo {
  name: string;
  rowCount: number;
  columns: TableColumnInfo[];
}

export interface SqlExecutionProvider {
  getEngine(): SqlEngine;
  initialize(datasetSlug: string, schemaSql: string, seedSql: string): Promise<void>;
  executeQuery(sql: string): Promise<SqlExecutionResult>;
  getTables(): Promise<string[]>;
  getTableSchema(tableName: string): Promise<TableSchemaInfo>;
  getTableData(tableName: string, limit?: number): Promise<SqlExecutionResult>;
  resetDatabase(datasetSlug: string, schemaSql: string, seedSql: string): Promise<void>;
  getDatabaseVersion(): Promise<string>;
}
