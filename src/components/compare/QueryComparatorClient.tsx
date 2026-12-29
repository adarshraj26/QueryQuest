"use client";

import * as React from "react";
import { ArrowLeftRight, CheckCircle2, Play, Sparkles, XCircle } from "lucide-react";
import { ALL_DATASETS } from "@/data/datasets";
import { getClientProvider, useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import type { SqlExecutionResult } from "@/lib/sql-engine/types";
import { EngineSelector } from "@/components/sql/EngineSelector";
import { ResultTable } from "@/components/sql/ResultTable";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const PRESET_PAIRS = [
  {
    label: "Subquery vs Window Function",
    dataset: "company_hr",
    a: `SELECT name, salary\nFROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees)\nORDER BY salary DESC;`,
    b: `WITH avg_cte AS (\n  SELECT name, salary, AVG(salary) OVER () AS avg_sal\n  FROM employees\n)\nSELECT name, salary\nFROM avg_cte\nWHERE salary > avg_sal\nORDER BY salary DESC;`,
  },
  {
    label: "JOIN vs EXISTS",
    dataset: "ecommerce",
    a: `SELECT DISTINCT c.name\nFROM customers c\nINNER JOIN orders o ON o.customer_id = c.id\nORDER BY c.name;`,
    b: `SELECT c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o WHERE o.customer_id = c.id\n)\nORDER BY c.name;`,
  },
];

function resultsEqual(a: SqlExecutionResult, b: SqlExecutionResult): boolean {
  if (!a.ok || !b.ok) return false;
  if (a.rows.length !== b.rows.length) return false;
  const colsA = a.columns.map((c) => c.name);
  const colsB = b.columns.map((c) => c.name);
  if (colsA.length !== colsB.length) return false;
  const normalize = (res: SqlExecutionResult) =>
    res.rows
      .map((r) => JSON.stringify(Object.values(r).map((v) => String(v ?? "NULL"))))
      .sort();
  return JSON.stringify(normalize(a)) === JSON.stringify(normalize(b));
}

export function QueryComparatorClient() {
  const {
    engine,
    setEngine,
    datasetSlug,
    setDatasetSlug,
    ready,
    initError,
    engineVersion,
  } = useSqlEngine("postgresql", PRESET_PAIRS[0].dataset);

  const [sqlA, setSqlA] = React.useState(PRESET_PAIRS[0].a);
  const [sqlB, setSqlB] = React.useState(PRESET_PAIRS[0].b);
  const [resA, setResA] = React.useState<SqlExecutionResult | null>(null);
  const [resB, setResB] = React.useState<SqlExecutionResult | null>(null);
  const [running, setRunning] = React.useState(false);

  const handleCompare = async () => {
    if (!ready) return;
    setRunning(true);
    try {
      const provider = getClientProvider(engine);
      const [outA, outB] = await Promise.all([
        provider.executeQuery(sqlA),
        provider.executeQuery(sqlB),
      ]);
      setResA(outA);
      setResB(outB);
    } finally {
      setRunning(false);
    }
  };

  const match = resA && resB ? resultsEqual(resA, resB) : null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <ArrowLeftRight className="h-5 w-5 text-[#22D3EE]" />
            Side-by-Side Query Comparator
          </h1>
          <p className="text-sm text-[#9AA4B8]">
            Race two SQL approaches (JOIN vs EXISTS, Subquery vs CTE) on the same live database and verify identical outputs.
          </p>
        </div>
        <EngineSelector
          engine={engine}
          onChange={setEngine}
          version={engineVersion}
          error={initError}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={datasetSlug}
          onChange={(e) => {
            setDatasetSlug(e.target.value);
            setResA(null);
            setResB(null);
          }}
          className="rounded-lg border border-white/[0.1] bg-[#151A24] px-2.5 py-1.5 font-mono text-xs text-[#67E8F9]"
        >
          {ALL_DATASETS.map((d) => (
            <option key={d.slug} value={d.slug} className="bg-[#0D1117]">
              {d.slug}
            </option>
          ))}
        </select>

        {PRESET_PAIRS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setDatasetSlug(p.dataset);
              setSqlA(p.a);
              setSqlB(p.b);
              setResA(null);
              setResB(null);
            }}
            className="rounded-xl border border-white/[0.08] bg-[#151A24] px-3 py-1.5 text-xs text-[#CBD5E1] hover:border-[#8B5CF6]/50 hover:text-white cursor-pointer"
          >
            {p.label}
          </button>
        ))}

        <Button size="sm" onClick={handleCompare} disabled={!ready || running} className="ml-auto">
          <Play className="h-3.5 w-3.5" />
          {running ? "Comparing..." : "Run & Compare Both"}
        </Button>
      </div>

      {match !== null && (
        <div
          className={`rounded-xl border px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold ${
            match
              ? "border-[#22C55E]/40 bg-[#22C55E]/10 text-[#86EFAC]"
              : "border-[#F59E0B]/40 bg-[#F59E0B]/10 text-[#FDE68A]"
          }`}
        >
          <span className="flex items-center gap-2">
            {match ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
            {match
              ? "Identical Result Sets! Both queries return the exact same rows."
              : "Outputs Differ — inspect row counts, columns, or ordering below."}
          </span>
          <span className="font-mono text-[11px] flex items-center gap-3">
            <span>A: {resA?.executionTimeMs ?? 0}ms · {sqlA.length} chars</span>
            <span>B: {resB?.executionTimeMs ?? 0}ms · {sqlB.length} chars</span>
          </span>
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-4 space-y-3 bg-[#151A24]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#C4B5FD] flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Query A
            </span>
            {resA && (
              <Badge variant={resA.ok ? "success" : "destructive"}>
                {resA.ok ? `${resA.rows.length} rows · ${resA.executionTimeMs}ms` : "Error"}
              </Badge>
            )}
          </div>
          <textarea
            value={sqlA}
            onChange={(e) => setSqlA(e.target.value)}
            rows={7}
            spellCheck={false}
            className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 font-mono text-xs text-white"
          />
          <div className="max-h-[260px] overflow-auto rounded-xl border border-white/[0.08]">
            <ResultTable result={resA} />
          </div>
        </Card>

        <Card className="p-4 space-y-3 bg-[#151A24]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#67E8F9] flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Query B
            </span>
            {resB && (
              <Badge variant={resB.ok ? "success" : "destructive"}>
                {resB.ok ? `${resB.rows.length} rows · ${resB.executionTimeMs}ms` : "Error"}
              </Badge>
            )}
          </div>
          <textarea
            value={sqlB}
            onChange={(e) => setSqlB(e.target.value)}
            rows={7}
            spellCheck={false}
            className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 font-mono text-xs text-white"
          />
          <div className="max-h-[260px] overflow-auto rounded-xl border border-white/[0.08]">
            <ResultTable result={resB} />
          </div>
        </Card>
      </div>
    </div>
  );
}
