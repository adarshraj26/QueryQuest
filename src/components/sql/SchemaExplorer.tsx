"use client";

import * as React from "react";
import {
  ChevronDown,
  ChevronRight,
  Eye,
  KeyRound,
  Link2,
  Table2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { TableSchemaInfo } from "@/lib/sql-engine/types";

export function SchemaExplorer({
  tables,
  onPreviewTable,
  onInsertIdentifier,
  loading = false,
}: {
  tables: TableSchemaInfo[];
  onPreviewTable?: (tableName: string) => void;
  onInsertIdentifier?: (text: string) => void;
  loading?: boolean;
}) {
  const [expanded, setExpanded] = React.useState<Record<string, boolean>>({});
  const [filter, setFilter] = React.useState("");

  const hasUserExpanded = Object.keys(expanded).length > 0;

  const filtered = tables.filter((t) =>
    t.name.toLowerCase().includes(filter.toLowerCase())
  );

  const relationships = tables.flatMap((t) =>
    t.columns
      .filter((c) => c.foreignKey)
      .map((c) => ({
        from: `${t.name}.${c.name}`,
        to: `${c.foreignKey!.table}.${c.foreignKey!.column}`,
      }))
  );

  return (
    <div className="flex flex-col h-full min-h-0 bg-[#10131B]">
      <div className="p-3 border-b border-white/[0.08] space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#9AA4B8]">
            Schema Explorer
          </span>
          <Badge variant="muted">{tables.length} tables</Badge>
        </div>
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder="Filter tables..."
          className="h-7 w-full rounded-md border border-white/[0.08] bg-[#0D1117] px-2.5 text-xs text-[#F3F5F9] placeholder:text-[#687389] focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]"
        />
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {loading ? (
          <div className="p-3 text-xs text-[#9AA4B8]">Loading tables...</div>
        ) : filtered.length === 0 ? (
          <div className="p-3 text-xs text-[#687389]">No matching tables.</div>
        ) : (
          filtered.map((table, idx) => {
            const isOpen = hasUserExpanded
              ? Boolean(expanded[table.name])
              : idx === 0;
            return (
              <div
                key={table.name}
                className="rounded-xl border border-white/[0.06] bg-[#151A24]/70 overflow-hidden"
              >
                <div className="flex items-center justify-between px-2.5 py-2 hover:bg-white/[0.04]">
                  <button
                    type="button"
                    onClick={() =>
                      setExpanded((prev) => ({
                        ...prev,
                        [table.name]: !prev[table.name],
                      }))
                    }
                    className="flex flex-1 items-center gap-2 text-left min-w-0 cursor-pointer"
                  >
                    {isOpen ? (
                      <ChevronDown className="h-3.5 w-3.5 text-[#9AA4B8] shrink-0" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 text-[#9AA4B8] shrink-0" />
                    )}
                    <Table2 className="h-3.5 w-3.5 text-[#22D3EE] shrink-0" />
                    <span className="truncate font-mono text-xs font-medium text-[#F3F5F9]">
                      {table.name}
                    </span>
                  </button>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] text-[#687389] font-mono">
                      {table.rowCount}r
                    </span>
                    {onPreviewTable && (
                      <button
                        type="button"
                        onClick={() => onPreviewTable(table.name)}
                        title={`Preview rows from ${table.name}`}
                        className="rounded p-1 text-[#9AA4B8] hover:bg-white/[0.08] hover:text-[#67E8F9] cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {isOpen && (
                  <div className="border-t border-white/[0.06] bg-[#0D1117]/60 px-2.5 py-1.5 space-y-1">
                    {table.columns.map((col) => (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => onInsertIdentifier?.(col.name)}
                        className="flex w-full items-center justify-between gap-2 rounded px-1.5 py-1 text-left hover:bg-white/[0.04] cursor-pointer"
                      >
                        <span className="flex items-center gap-1.5 min-w-0">
                          {col.isPrimaryKey ? (
                            <KeyRound className="h-3 w-3 text-[#FBBF24] shrink-0" />
                          ) : col.foreignKey ? (
                            <Link2 className="h-3 w-3 text-[#C4B5FD] shrink-0" />
                          ) : (
                            <span className="w-3 shrink-0" />
                          )}
                          <span className="truncate font-mono text-[11px] text-[#E2E8F0]">
                            {col.name}
                          </span>
                        </span>
                        <span className="shrink-0 font-mono text-[10px] text-[#687389]">
                          {col.dataType}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}

        {relationships.length > 0 && (
          <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#0D1117]/70 p-2.5 space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9AA4B8]">
              Table Relationships
            </p>
            <div className="space-y-1">
              {relationships.map((rel, i) => (
                <div
                  key={i}
                  className="flex items-center gap-1.5 font-mono text-[10px] text-[#9AA4B8]"
                >
                  <Link2 className="h-3 w-3 text-[#C4B5FD] shrink-0" />
                  <span className="truncate">{rel.from}</span>
                  <span className="text-[#687389]">→</span>
                  <span className="truncate text-[#67E8F9]">{rel.to}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
