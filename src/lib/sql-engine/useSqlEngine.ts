"use client";

import * as React from "react";
import { PostgreSQLProvider } from "./PostgreSQLProvider";
import { MySQLProvider } from "./MySQLProvider";
import type {
  SqlEngine,
  SqlExecutionProvider,
  SqlExecutionResult,
  TableSchemaInfo,
} from "./types";
import { getDatasetBySlug } from "@/data/datasets";

const pgSingleton = typeof window !== "undefined" ? new PostgreSQLProvider() : null;
const mySingleton = typeof window !== "undefined" ? new MySQLProvider() : null;

export function getClientProvider(engine: SqlEngine): SqlExecutionProvider {
  if (engine === "mysql") {
    return mySingleton ?? new MySQLProvider();
  }
  return pgSingleton ?? new PostgreSQLProvider();
}

export function useSqlEngine(initialEngine: SqlEngine = "postgresql", initialDataset = "ecommerce") {
  const [engine, setEngine] = React.useState<SqlEngine>(initialEngine);
  const [datasetSlug, setDatasetSlug] = React.useState<string>(initialDataset);
  const [ready, setReady] = React.useState(false);
  const [initializing, setInitializing] = React.useState(true);
  const [initError, setInitError] = React.useState<string | null>(null);
  const [engineVersion, setEngineVersion] = React.useState<string>("");
  const [tables, setTables] = React.useState<TableSchemaInfo[]>([]);

  const loadSchemaAndInit = React.useCallback(
    async (targetEngine: SqlEngine, targetSlug: string, forceReset = false) => {
      setInitializing(true);
      setInitError(null);
      try {
        const provider = getClientProvider(targetEngine);
        const dataset = getDatasetBySlug(targetSlug);
        const schemaSql =
          targetEngine === "postgresql" ? dataset.pgSchemaSql : dataset.mysqlSchemaSql;
        const seedSql =
          targetEngine === "postgresql" ? dataset.pgSeedSql : dataset.mysqlSeedSql;

        if (forceReset) {
          await provider.resetDatabase(targetSlug, schemaSql, seedSql);
        } else {
          await provider.initialize(targetSlug, schemaSql, seedSql);
        }

        const tableNames = await provider.getTables();
        const details = await Promise.all(
          tableNames.map((name) => provider.getTableSchema(name))
        );
        const ver = await provider.getDatabaseVersion();
        setTables(details);
        setEngineVersion(ver);
        setReady(true);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to initialize SQL engine.";
        setInitError(msg);
        setReady(false);
        // Fallback to static table metadata for schema browsing when MySQL sandbox is offline
        const ds = getDatasetBySlug(targetSlug);
        setTables(
          ds.tables.map((t) => ({
            name: t.name,
            rowCount: 0,
            columns: t.columns.map((c) => ({
              name: c.name,
              dataType: c.type,
              nullable: true,
              isPrimaryKey: Boolean(c.isPrimaryKey),
              foreignKey: c.foreignKey ?? null,
            })),
          }))
        );
      } finally {
        setInitializing(false);
      }
    },
    []
  );

  React.useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        void loadSchemaAndInit(engine, datasetSlug, false);
      }
    });
    return () => {
      active = false;
    };
  }, [engine, datasetSlug, loadSchemaAndInit]);

  const execute = React.useCallback(
    async (sql: string): Promise<SqlExecutionResult> => {
      const provider = getClientProvider(engine);
      return provider.executeQuery(sql);
    },
    [engine]
  );

  const previewTable = React.useCallback(
    async (tableName: string): Promise<SqlExecutionResult> => {
      const provider = getClientProvider(engine);
      return provider.getTableData(tableName, 50);
    },
    [engine]
  );

  const reset = React.useCallback(async () => {
    await loadSchemaAndInit(engine, datasetSlug, true);
  }, [engine, datasetSlug, loadSchemaAndInit]);

  return {
    engine,
    setEngine,
    datasetSlug,
    setDatasetSlug,
    ready,
    initializing,
    initError,
    engineVersion,
    tables,
    execute,
    previewTable,
    reset,
    refreshSchema: () => loadSchemaAndInit(engine, datasetSlug, false),
  };
}
