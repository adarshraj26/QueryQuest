"use client";

import * as React from "react";
import { Download, FileJson, Table } from "lucide-react";
import { toast } from "sonner";
import type { SqlExecutionResult } from "@/lib/sql-engine/types";

export function QueryExportButtons({ result }: { result: SqlExecutionResult | null }) {
  if (!result || !result.ok || result.rows.length === 0) return null;

  const cols = result.columns.map((c) => c.name);

  const downloadBlob = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCsv = () => {
    const escape = (v: unknown) => {
      const s = v === null || v === undefined ? "" : String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const csv = [
      cols.join(","),
      ...result.rows.map((r) => cols.map((c) => escape(r[c])).join(",")),
    ].join("\n");
    downloadBlob(csv, "queryquest-result.csv", "text/csv;charset=utf-8");
    toast.success("Exported CSV!");
  };

  const handleJson = () => {
    downloadBlob(
      JSON.stringify(result.rows, null, 2),
      "queryquest-result.json",
      "application/json"
    );
    toast.success("Exported JSON!");
  };

  const handleMarkdown = async () => {
    const header = `| ${cols.join(" | ")} |`;
    const sep = `| ${cols.map(() => "---").join(" | ")} |`;
    const body = result.rows
      .slice(0, 50)
      .map((r) => `| ${cols.map((c) => String(r[c] ?? "NULL")).join(" | ")} |`);
    await navigator.clipboard.writeText([header, sep, ...body].join("\n"));
    toast.success("Copied Markdown table!");
  };

  return (
    <div className="flex items-center gap-1 pr-2">
      <button
        type="button"
        onClick={handleCsv}
        title="Download CSV"
        className="inline-flex items-center gap-1 rounded px-2 py-1 text-[10.5px] font-medium text-[#9AA4B8] hover:bg-white/[0.06] hover:text-white cursor-pointer"
      >
        <Download className="h-3 w-3" /> CSV
      </button>
      <button
        type="button"
        onClick={handleJson}
        title="Download JSON"
        className="inline-flex items-center gap-1 rounded px-2 py-1 text-[10.5px] font-medium text-[#9AA4B8] hover:bg-white/[0.06] hover:text-white cursor-pointer"
      >
        <FileJson className="h-3 w-3" /> JSON
      </button>
      <button
        type="button"
        onClick={handleMarkdown}
        title="Copy Markdown table"
        className="inline-flex items-center gap-1 rounded px-2 py-1 text-[10.5px] font-medium text-[#9AA4B8] hover:bg-white/[0.06] hover:text-white cursor-pointer"
      >
        <Table className="h-3 w-3" /> MD
      </button>
    </div>
  );
}
