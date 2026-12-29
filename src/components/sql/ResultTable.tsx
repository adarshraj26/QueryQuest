"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, Download, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { SqlExecutionResult } from "@/lib/sql-engine/types";

function formatCell(value: unknown): React.ReactNode {
  if (value === null || value === undefined) {
    return (
      <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[11px] font-mono text-[#687389] italic">
        NULL
      </span>
    );
  }
  if (typeof value === "boolean") {
    return (
      <span className={value ? "text-[#4ADE80]" : "text-[#F87171]"}>
        {String(value)}
      </span>
    );
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
}

export function exportResultToCsv(result: SqlExecutionResult, filename = "queryquest-results.csv") {
  if (!result.columns.length) return;
  const escape = (v: unknown) => {
    if (v === null || v === undefined) return "";
    const str = typeof v === "object" ? JSON.stringify(v) : String(v);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const header = result.columns.map((c) => escape(c.name)).join(",");
  const lines = result.rows.map((row) =>
    result.columns.map((c) => escape(row[c.name])).join(",")
  );
  const csv = [header, ...lines].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ResultTable({
  result,
  emptyLabel = "Run a SQL query (Ctrl/Cmd + Enter) to inspect results here.",
}: {
  result: SqlExecutionResult | null;
  emptyLabel?: string;
}) {
  if (!result) {
    return (
      <div className="flex h-full min-h-[140px] items-center justify-center p-6 text-center text-sm text-[#687389]">
        {emptyLabel}
      </div>
    );
  }

  if (!result.ok && result.error) {
    return (
      <div className="p-4 space-y-3">
        <div className="rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#F87171]">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                {result.engine === "mysql" ? "MySQL 8.0" : "PostgreSQL"} Execution Error
              </span>
            </div>
            <Badge variant="destructive">{result.error.category}</Badge>
          </div>
          <pre className="whitespace-pre-wrap font-mono text-xs text-[#FCA5A5] leading-relaxed">
            {result.error.message}
          </pre>
          {result.error.hint && (
            <div className="flex items-start gap-2 rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-2.5 text-xs text-[#FDE68A]">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-[#FBBF24]" />
              <span>{result.error.hint}</span>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#10131B] px-3 py-2 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[#4ADE80] font-medium">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Executed cleanly
          </span>
          <Badge variant="muted">
            {result.rowCount} row{result.rowCount === 1 ? "" : "s"}
          </Badge>
          <Badge variant="cyan">{result.executionTimeMs} ms</Badge>
          <Badge variant={result.engine === "mysql" ? "mysql" : "pg"}>
            {result.engine === "mysql" ? "MySQL 8.0" : "PostgreSQL"}
          </Badge>
          {result.notices?.map((n, i) => (
            <span key={i} className="text-[#9AA4B8]">{n}</span>
          ))}
        </div>
        {result.columns.length > 0 && result.rows.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => exportResultToCsv(result)}
            className="h-7 px-2.5 text-xs"
          >
            <Download className="h-3.5 w-3.5" />
            Export CSV
          </Button>
        )}
      </div>

      {result.columns.length === 0 ? (
        <div className="p-4 text-xs text-[#9AA4B8]">
          Statement executed successfully
          {typeof result.affectedRows === "number"
            ? ` (${result.affectedRows} affected row${result.affectedRows === 1 ? "" : "s"})`
            : ""}
          .
        </div>
      ) : result.rows.length === 0 ? (
        <div className="p-6 text-center text-xs text-[#9AA4B8]">
          Query returned 0 rows ({result.columns.map((c) => c.name).join(", ")}).
        </div>
      ) : (
        <div className="flex-1 overflow-auto">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead className="sticky top-0 z-10 bg-[#151A24] border-b border-white/[0.08]">
              <tr>
                <th className="px-3 py-2 text-[#687389] font-normal w-10 border-r border-white/[0.06]">
                  #
                </th>
                {result.columns.map((col, idx) => (
                  <th
                    key={`${col.name}-${idx}`}
                    className="px-3 py-2 font-semibold text-[#CBD5E1] whitespace-nowrap border-r border-white/[0.06] last:border-r-0"
                  >
                    {col.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {result.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-white/[0.03] transition-colors">
                  <td className="px-3 py-2 text-[#687389] border-r border-white/[0.06]">
                    {rIdx + 1}
                  </td>
                  {result.columns.map((col, cIdx) => (
                    <td
                      key={`${col.name}-${cIdx}`}
                      className="px-3 py-2 text-[#F3F5F9] whitespace-nowrap max-w-[320px] truncate border-r border-white/[0.04] last:border-r-0"
                      title={row[col.name] === null ? "NULL" : String(row[col.name])}
                    >
                      {formatCell(row[col.name])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
