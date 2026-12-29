"use client";

import * as React from "react";
import { FileSpreadsheet, Upload, X } from "lucide-react";
import { toast } from "sonner";
import type { SqlEngine } from "@/lib/sql-engine/types";
import { getClientProvider } from "@/lib/sql-engine/useSqlEngine";
import { Button } from "@/components/ui/button";

interface CsvImportDialogProps {
  open: boolean;
  onClose: () => void;
  engine: SqlEngine;
  ready: boolean;
  onImported: (tableName: string) => void;
}

function parseCsv(text: string): { headers: string[]; rows: string[][] } {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) return { headers: [], rows: [] };

  const splitLine = (line: string) => {
    const out: string[] = [];
    let cur = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        inQuotes = !inQuotes;
      } else if (ch === "," && !inQuotes) {
        out.push(cur.trim());
        cur = "";
      } else {
        cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };

  const headers = splitLine(lines[0]).map((h, i) =>
    h
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_")
      .replace(/^_+|_+$/g, "") || `col_${i + 1}`
  );
  const rows = lines.slice(1).map(splitLine);
  return { headers, rows };
}

function inferType(values: string[], engine: SqlEngine): string {
  const nonEmpty = values.filter((v) => v !== "" && v.toLowerCase() !== "null");
  if (nonEmpty.length === 0) return "TEXT";
  if (nonEmpty.every((v) => /^-?\d+$/.test(v))) return "INTEGER";
  if (nonEmpty.every((v) => /^-?\d+\.\d+$/.test(v))) return engine === "mysql" ? "DECIMAL(12,2)" : "NUMERIC";
  if (nonEmpty.every((v) => /^(true|false)$/i.test(v))) return "BOOLEAN";
  return engine === "mysql" ? "VARCHAR(255)" : "TEXT";
}

export function CsvImportDialog({
  open,
  onClose,
  engine,
  ready,
  onImported,
}: CsvImportDialogProps) {
  const [tableName, setTableName] = React.useState("my_data");
  const [csvText, setCsvText] = React.useState(
    `id,name,team,score\n1,Ava,Core,94\n2,Ben,Growth,88\n3,Cleo,Core,97\n4,Dev,Data,91`
  );
  const [importing, setImporting] = React.useState(false);

  if (!open) return null;

  const parsed = parseCsv(csvText);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvText(text);
    const stem = file.name.replace(/\.csv$/i, "").toLowerCase().replace(/[^a-z0-9_]+/g, "_");
    if (stem) setTableName(stem);
  };

  const handleImport = async () => {
    if (!ready) {
      toast.error("Database engine is still initializing.");
      return;
    }
    const safeName = tableName.toLowerCase().replace(/[^a-z0-9_]+/g, "_").replace(/^_+|_+$/g, "");
    if (!safeName || parsed.headers.length === 0) {
      toast.error("Provide a valid table name and CSV header row.");
      return;
    }

    setImporting(true);
    try {
      const provider = getClientProvider(engine);
      const colDefs = parsed.headers.map((h, i) => {
        const colType = inferType(
          parsed.rows.map((r) => r[i] ?? ""),
          engine
        );
        return `${h} ${colType}`;
      });

      const dropRes = await provider.executeQuery(`DROP TABLE IF EXISTS ${safeName};`);
      if (!dropRes.ok) {
        toast.error(dropRes.error?.message ?? "Failed preparing table.");
        return;
      }

      const createRes = await provider.executeQuery(
        `CREATE TABLE ${safeName} (${colDefs.join(", ")});`
      );
      if (!createRes.ok) {
        toast.error(createRes.error?.message ?? "Failed creating table.");
        return;
      }

      if (parsed.rows.length > 0) {
        const valueRows = parsed.rows.slice(0, 200).map((row) => {
          const cells = parsed.headers.map((_, i) => {
            const raw = row[i] ?? "";
            if (raw === "" || raw.toLowerCase() === "null") return "NULL";
            if (/^-?\d+(\.\d+)?$/.test(raw) || /^(true|false)$/i.test(raw)) return raw;
            return `'${raw.replace(/'/g, "''")}'`;
          });
          return `(${cells.join(", ")})`;
        });
        const insertRes = await provider.executeQuery(
          `INSERT INTO ${safeName} (${parsed.headers.join(", ")}) VALUES ${valueRows.join(", ")};`
        );
        if (!insertRes.ok) {
          toast.error(insertRes.error?.message ?? "Failed inserting CSV rows.");
          return;
        }
      }

      toast.success(`Imported "${safeName}" (${Math.min(parsed.rows.length, 200)} rows)!`);
      onImported(safeName);
      onClose();
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div
        className="w-full max-w-lg rounded-2xl border bg-[#151A24] p-5 space-y-4 shadow-2xl"
        style={{ borderColor: "var(--border-strong)" }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-[#22D3EE]" />
            <div>
              <h2 className="text-sm font-bold text-white">Bring Your Own CSV</h2>
              <p className="text-[11px] text-[#9AA4B8]">
                Creates a real table inside your isolated sandbox database
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#9AA4B8] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid sm:grid-cols-[1fr_auto] gap-2 items-end">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-[#CBD5E1]">Table Name</label>
            <input
              value={tableName}
              onChange={(e) => setTableName(e.target.value)}
              className="w-full rounded-lg border border-white/[0.1] bg-[#0D1117] px-3 py-1.5 font-mono text-xs text-white"
            />
          </div>
          <label className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#22D3EE]/40 bg-[#22D3EE]/10 px-3 py-1.5 text-xs font-semibold text-[#67E8F9] cursor-pointer hover:bg-[#22D3EE]/20">
            <Upload className="h-3.5 w-3.5" />
            Upload .csv
            <input type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" />
          </label>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-medium text-[#CBD5E1]">
            Paste CSV Data ({parsed.headers.length} columns · {parsed.rows.length} rows detected)
          </label>
          <textarea
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            rows={7}
            spellCheck={false}
            className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 font-mono text-xs text-[#E2E8F0] focus:outline-none focus:ring-1 focus:ring-[#22D3EE]"
          />
        </div>

        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button size="sm" onClick={handleImport} disabled={importing || !ready}>
            <FileSpreadsheet className="h-3.5 w-3.5" />
            {importing ? "Creating Table..." : `Create Table (${engine === "mysql" ? "MySQL" : "PG"})`}
          </Button>
        </div>
      </div>
    </div>
  );
}
