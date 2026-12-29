"use client";

import * as React from "react";
import { Plus, Table2, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import type { SqlEngine } from "@/lib/sql-engine/types";
import { getClientProvider } from "@/lib/sql-engine/useSqlEngine";
import { Button } from "@/components/ui/button";

interface ColumnDraft {
  id: string;
  name: string;
  type: "INT" | "TEXT" | "NUMERIC" | "BOOLEAN" | "DATE";
  pk: boolean;
  notNull: boolean;
}

interface SchemaBuilderDialogProps {
  open: boolean;
  onClose: () => void;
  engine: SqlEngine;
  ready: boolean;
  onCreated: (tableName: string, ddl: string) => void;
}

export function SchemaBuilderDialog({
  open,
  onClose,
  engine,
  ready,
  onCreated,
}: SchemaBuilderDialogProps) {
  const [tableName, setTableName] = React.useState("invoices");
  const [cols, setCols] = React.useState<ColumnDraft[]>([
    { id: "c1", name: "id", type: "INT", pk: true, notNull: true },
    { id: "c2", name: "customer_name", type: "TEXT", pk: false, notNull: true },
    { id: "c3", name: "amount", type: "NUMERIC", pk: false, notNull: true },
    { id: "c4", name: "paid", type: "BOOLEAN", pk: false, notNull: false },
  ]);
  const [creating, setCreating] = React.useState(false);

  if (!open) return null;

  const safeTable = tableName.toLowerCase().replace(/[^a-z0-9_]+/g, "_") || "my_table";

  const emitDdl = (dialect: "postgresql" | "mysql") => {
    const lines = cols.map((c) => {
      const colName = c.name.toLowerCase().replace(/[^a-z0-9_]+/g, "_") || "col";
      if (c.pk && c.type === "INT") {
        return dialect === "postgresql"
          ? `  ${colName} SERIAL PRIMARY KEY`
          : `  ${colName} INT AUTO_INCREMENT PRIMARY KEY`;
      }
      const mappedType =
        c.type === "TEXT"
          ? dialect === "mysql"
            ? "VARCHAR(255)"
            : "TEXT"
          : c.type === "NUMERIC"
          ? dialect === "mysql"
            ? "DECIMAL(12,2)"
            : "NUMERIC"
          : c.type;
      return `  ${colName} ${mappedType}${c.notNull ? " NOT NULL" : ""}${c.pk ? " PRIMARY KEY" : ""}`;
    });
    return `CREATE TABLE IF NOT EXISTS ${safeTable} (\n${lines.join(",\n")}\n);`;
  };

  const pgDdl = emitDdl("postgresql");
  const mysqlDdl = emitDdl("mysql");

  const handleCreate = async () => {
    if (!ready) {
      toast.error("Database engine is still loading.");
      return;
    }
    setCreating(true);
    try {
      const ddl = engine === "mysql" ? mysqlDdl : pgDdl;
      const provider = getClientProvider(engine);
      const res = await provider.executeQuery(ddl);
      if (!res.ok) {
        toast.error(res.error?.message || "Failed to create table.");
        return;
      }
      toast.success(`Created table "${safeTable}" in ${engine === "mysql" ? "MySQL" : "PostgreSQL"}!`);
      onCreated(safeTable, ddl);
      onClose();
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div
        className="w-full max-w-2xl rounded-2xl border bg-[#151A24] p-5 space-y-4 shadow-2xl max-h-[88vh] flex flex-col"
        style={{ borderColor: "var(--border-strong)" }}
      >
        <div className="flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Table2 className="h-5 w-5 text-[#A78BFA]" />
            <div>
              <h2 className="text-sm font-bold text-white">Visual CREATE TABLE Builder</h2>
              <p className="text-[11px] text-[#9AA4B8]">
                Design columns once, preview PostgreSQL &amp; MySQL DDL side-by-side
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-[#9AA4B8] hover:text-white cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          <div className="flex items-center gap-2">
            <label className="text-xs text-[#CBD5E1] shrink-0">Table:</label>
            <input
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-3 py-1.5 font-mono text-xs text-white flex-1"
            />
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setCols((prev) => [
                  ...prev,
                  { id: `c-${Date.now()}`, name: `col_${prev.length + 1}`, type: "TEXT", pk: false, notNull: false },
                ])
              }
            >
              <Plus className="h-3.5 w-3.5" /> Add Column
            </Button>
          </div>

          <div className="space-y-2">
            {cols.map((c) => (
              <div key={c.id} className="grid grid-cols-[1fr_110px_auto_auto_auto] gap-2 items-center rounded-lg border border-white/[0.08] bg-[#0D1117] p-2">
                <input
                  value={c.name}
                  onChange={(e) =>
                    setCols((prev) => prev.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x)))
                  }
                  className="bg-transparent font-mono text-xs text-white focus:outline-none"
                />
                <select
                  value={c.type}
                  onChange={(e) =>
                    setCols((prev) =>
                      prev.map((x) =>
                        x.id === c.id ? { ...x, type: e.target.value as ColumnDraft["type"] } : x
                      )
                    )
                  }
                  className="rounded border border-white/[0.1] bg-[#151A24] px-1.5 py-1 text-[11px] font-mono text-[#67E8F9]"
                >
                  {(["INT", "TEXT", "NUMERIC", "BOOLEAN", "DATE"] as const).map((t) => (
                    <option key={t} value={t} className="bg-[#0D1117]">
                      {t}
                    </option>
                  ))}
                </select>
                <label className="text-[11px] text-[#FBBF24] flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={c.pk}
                    onChange={(e) =>
                      setCols((prev) => prev.map((x) => (x.id === c.id ? { ...x, pk: e.target.checked } : x)))
                    }
                  />
                  PK
                </label>
                <label className="text-[11px] text-[#9AA4B8] flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={c.notNull}
                    onChange={(e) =>
                      setCols((prev) => prev.map((x) => (x.id === c.id ? { ...x, notNull: e.target.checked } : x)))
                    }
                  />
                  NN
                </label>
                <button
                  type="button"
                  disabled={cols.length <= 1}
                  onClick={() => setCols((prev) => prev.filter((x) => x.id !== c.id))}
                  className="text-[#687389] hover:text-[#F87171] disabled:opacity-30 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 gap-2.5">
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase text-[#7DD3FC]">PostgreSQL DDL</span>
              <pre className="rounded-lg bg-[#0D1117] p-2.5 font-mono text-[10.5px] text-[#CBD5E1] overflow-x-auto">
                {pgDdl}
              </pre>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-mono uppercase text-[#FDBA74]">MySQL 8.0 DDL</span>
              <pre className="rounded-lg bg-[#0D1117] p-2.5 font-mono text-[10.5px] text-[#CBD5E1] overflow-x-auto">
                {mysqlDdl}
              </pre>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 shrink-0">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleCreate} disabled={creating || !ready}>
            {creating ? "Creating..." : `Create in ${engine === "mysql" ? "MySQL" : "PostgreSQL"}`}
          </Button>
        </div>
      </div>
    </div>
  );
}
