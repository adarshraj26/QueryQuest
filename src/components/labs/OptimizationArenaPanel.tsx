"use client";

import * as React from "react";
import { CheckCircle2, Code2, Gauge, Play, Sparkles, Zap } from "lucide-react";
import { getClientProvider, useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import { parsePostgresExplainJson } from "@/lib/sql-engine/explain-parser";
import { SqlCodeBlock } from "@/components/sql/SqlCodeBlock";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const MULTI_SOLUTIONS = [
  {
    name: "Approach 1 · Subquery",
    readability: "High",
    compatibility: "Universal (PG, MySQL, SQLite)",
    perf: "2 passes over table",
    sql: `SELECT MAX(salary) AS second_highest\nFROM employees\nWHERE salary < (SELECT MAX(salary) FROM employees);`,
    note: "Super clean for 2nd highest, awkward for Nth highest (e.g. 5th).",
  },
  {
    name: "Approach 2 · DENSE_RANK()",
    readability: "Very High",
    compatibility: "Modern (PG, MySQL 8+)",
    perf: "Single sort/window pass",
    sql: `WITH ranked AS (\n  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk\n  FROM employees\n)\nSELECT DISTINCT salary AS second_highest\nFROM ranked\nWHERE rnk = 2;`,
    note: "Gold standard for interviews — handles ties and any Nth rank easily!",
  },
  {
    name: "Approach 3 · DISTINCT + LIMIT/OFFSET",
    readability: "High",
    compatibility: "PG, MySQL",
    perf: "Fast with salary index",
    sql: `SELECT DISTINCT salary AS second_highest\nFROM employees\nORDER BY salary DESC\nLIMIT 1 OFFSET 1;`,
    note: "Concise! Remember DISTINCT or tied top earners break the offset.",
  },
];

const REFACTOR_ITEMS = [
  { id: "select-star", label: "Avoid SELECT * — project only needed columns", done: false },
  { id: "aliases", label: "Replace vague aliases (t1, t2) with meaningful ones (e, d)", done: false },
  { id: "formatting", label: "Break clauses onto readable lines with uppercase keywords", done: false },
  { id: "null-safe", label: "Handle NULLs safely with IS NOT NULL / COALESCE", done: false },
];

export function OptimizationArenaPanel() {
  const { ready } = useSqlEngine("postgresql", "company_hr");
  const [slowSql, setSlowSql] = React.useState(
    `SELECT * FROM employees WHERE LOWER(name) LIKE '%a%';`
  );
  const [fastSql, setFastSql] = React.useState(
    `SELECT id, name, salary FROM employees WHERE salary >= 120000 ORDER BY salary DESC;`
  );
  const [metrics, setMetrics] = React.useState<{
    slowCost: number;
    fastCost: number;
    slowRows: number;
    fastRows: number;
    slowNode: string;
    fastNode: string;
  } | null>(null);
  const [benchRes, setBenchRes] = React.useState<Array<{ name: string; ms: number; val: string }>>([]);
  const [checkedRefactor, setCheckedRefactor] = React.useState<string[]>([]);
  const [showCleanSql, setShowCleanSql] = React.useState(false);

  const runArenaRace = async () => {
    if (!ready) return;
    const provider = getClientProvider("postgresql");
    const parse = async (q: string) => {
      const clean = q.trim().replace(/;+\s*$/, "");
      const res = await provider.executeQuery(`EXPLAIN (ANALYZE, FORMAT JSON) ${clean};`);
      if (!res.ok) return { cost: 0, rows: 0, node: "Error" };
      const first = Object.values(res.rows[0] ?? {})[0];
      const parsed = parsePostgresExplainJson(first, JSON.stringify(first));
      return {
        cost: parsed.root?.totalCost ?? 0,
        rows: parsed.root?.actualRows ?? parsed.root?.planRows ?? 0,
        node: parsed.root?.nodeType ?? "Plan",
      };
    };
    const [a, b] = await Promise.all([parse(slowSql), parse(fastSql)]);
    setMetrics({
      slowCost: a.cost,
      fastCost: b.cost,
      slowRows: a.rows,
      fastRows: b.rows,
      slowNode: a.node,
      fastNode: b.node,
    });
  };

  const runMultiBenchmark = async () => {
    if (!ready) return;
    const provider = getClientProvider("postgresql");
    const out: Array<{ name: string; ms: number; val: string }> = [];
    for (const s of MULTI_SOLUTIONS) {
      const r = await provider.executeQuery(s.sql);
      out.push({
        name: s.name,
        ms: r.executionTimeMs,
        val: r.ok ? String(Object.values(r.rows[0] ?? {})[0] ?? "NULL") : "Error",
      });
    }
    setBenchRes(out);
  };

  return (
    <div className="space-y-6">
      {/* 1. Query Optimization Arena */}
      <Card className="p-5 space-y-4 bg-[#151A24] border-[#A78BFA]/30">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Gauge className="h-5 w-5 text-[#A78BFA]" />
              Query Optimization Arena
            </h2>
            <p className="text-xs text-[#9AA4B8]">
              Race a slow query against your optimized version using live PostgreSQL EXPLAIN cost &amp; row scan telemetry.
            </p>
          </div>
          <Button size="sm" onClick={runArenaRace} disabled={!ready}>
            <Zap className="h-3.5 w-3.5" /> Compare EXPLAIN Plans
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1.5">
            <Badge variant="destructive">Slow / Unoptimized</Badge>
            <textarea
              value={slowSql}
              onChange={(e) => setSlowSql(e.target.value)}
              rows={3}
              spellCheck={false}
              className="w-full rounded-xl border border-[#F43F5E]/30 bg-[#0D1117] p-3 font-mono text-xs text-white"
            />
          </div>
          <div className="space-y-1.5">
            <Badge variant="success">Optimized Query</Badge>
            <textarea
              value={fastSql}
              onChange={(e) => setFastSql(e.target.value)}
              rows={3}
              spellCheck={false}
              className="w-full rounded-xl border border-[#22C55E]/30 bg-[#0D1117] p-3 font-mono text-xs text-white"
            />
          </div>
        </div>

        {metrics && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-mono text-xs">
            <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3">
              <div className="text-[10px] text-[#9AA4B8]">SLOW COST</div>
              <div className="text-base font-bold text-[#FB7185]">{metrics.slowCost.toFixed(2)}</div>
              <div className="text-[10px] text-[#687389]">{metrics.slowNode}</div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3">
              <div className="text-[10px] text-[#9AA4B8]">FAST COST</div>
              <div className="text-base font-bold text-[#4ADE80]">{metrics.fastCost.toFixed(2)}</div>
              <div className="text-[10px] text-[#687389]">{metrics.fastNode}</div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3">
              <div className="text-[10px] text-[#9AA4B8]">SLOW ROWS</div>
              <div className="text-base font-bold text-white">{metrics.slowRows}</div>
            </div>
            <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3">
              <div className="text-[10px] text-[#9AA4B8]">FAST ROWS</div>
              <div className="text-base font-bold text-[#67E8F9]">{metrics.fastRows}</div>
            </div>
          </div>
        )}
      </Card>

      {/* 2. Multiple Solutions Lab */}
      <Card className="p-5 space-y-4 bg-[#151A24] border-[#22D3EE]/25">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#22D3EE]" />
              Multiple Solutions Lab: Second-Highest Salary
            </h2>
            <p className="text-xs text-[#9AA4B8]">
              Compare 3 valid interview approaches live — readability, compatibility, and runtime trade-offs.
            </p>
          </div>
          <Button size="sm" variant="secondary" onClick={runMultiBenchmark} disabled={!ready}>
            <Play className="h-3.5 w-3.5" /> Benchmark All 3
          </Button>
        </div>

        <div className="grid gap-3 lg:grid-cols-3">
          {MULTI_SOLUTIONS.map((s) => {
            const b = benchRes.find((x) => x.name === s.name);
            return (
              <div key={s.name} className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white">{s.name}</span>
                  {b && <Badge variant="success">{b.ms}ms → {b.val}</Badge>}
                </div>
                <SqlCodeBlock sql={s.sql} language="postgresql" />
                <div className="space-y-1 text-[11px] text-[#9AA4B8]">
                  <div>Readability: <strong className="text-white">{s.readability}</strong></div>
                  <div>Support: <strong className="text-[#67E8F9]">{s.compatibility}</strong></div>
                  <div>Perf: <strong className="text-[#FBBF24]">{s.perf}</strong></div>
                  <p className="pt-1 text-[#CBD5E1]">{s.note}</p>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 3. Query Refactoring & Code Review Room */}
      <Card className="p-5 space-y-4 bg-[#151A24]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Code2 className="h-5 w-5 text-[#34D399]" />
              SQL Code Review &amp; Refactoring Room
            </h2>
            <p className="text-xs text-[#9AA4B8]">
              Inspect a messy teammate script, tick off every review issue, then reveal the clean production refactor.
            </p>
          </div>
          <Button size="sm" variant="outline" onClick={() => setShowCleanSql((v) => !v)}>
            {showCleanSql ? "Hide Refactored SQL" : "Reveal Clean Refactor"}
          </Button>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono text-[#FB7185]">PR #402 · Needs Review</span>
            <SqlCodeBlock
              sql={`select * from employees t1 left join departments t2 on t1.department_id=t2.id where t1.salary>90000 and t2.name='Engineering'`}
              language="postgresql"
            />
          </div>
          <div className="space-y-2">
            {REFACTOR_ITEMS.map((item) => {
              const checked = checkedRefactor.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    setCheckedRefactor((prev) =>
                      prev.includes(item.id) ? prev.filter((x) => x !== item.id) : [...prev, item.id]
                    )
                  }
                  className={`flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs cursor-pointer ${
                    checked
                      ? "border-[#22C55E]/40 bg-[#22C55E]/10 text-[#86EFAC]"
                      : "border-white/[0.08] bg-[#0D1117] text-[#CBD5E1]"
                  }`}
                >
                  <CheckCircle2 className={`h-3.5 w-3.5 shrink-0 ${checked ? "text-[#4ADE80]" : "text-[#687389]"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {showCleanSql && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-mono text-[#4ADE80]">Approved Clean Refactor</span>
            <SqlCodeBlock
              sql={`SELECT\n  e.id,\n  e.name,\n  e.salary,\n  d.name AS department_name\nFROM employees e\nINNER JOIN departments d\n  ON d.id = e.department_id\nWHERE e.salary > 90000\n  AND d.name = 'Engineering'\n  AND e.status = 'active'\nORDER BY e.salary DESC;`}
              language="postgresql"
            />
          </div>
        )}
      </Card>
    </div>
  );
}
