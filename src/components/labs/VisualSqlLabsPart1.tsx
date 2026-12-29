"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Layers, Link2, Sparkles, XCircle } from "lucide-react";
import { SqlCodeBlock } from "@/components/sql/SqlCodeBlock";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

/* ============================================================================
 * 1. JOIN PLAYGROUND
 * ==========================================================================*/
type JoinKind = "INNER" | "LEFT" | "RIGHT" | "FULL";

const JOIN_CUSTOMERS = [
  { id: 1, name: "Aria Chen" },
  { id: 2, name: "Liam Brooks" },
  { id: 3, name: "Maya Patel" },
  { id: 4, name: "Noah Kim" },
];
const JOIN_ORDERS = [
  { oid: 101, customer_id: 1, amount: 240 },
  { oid: 102, customer_id: 1, amount: 180 },
  { oid: 103, customer_id: 2, amount: 95 },
  { oid: 104, customer_id: 99, amount: 420 },
];

export function JoinPlaygroundLab() {
  const [joinType, setJoinType] = React.useState<JoinKind>("INNER");

  const resultRows = React.useMemo(() => {
    const out: Array<{
      key: string;
      custId: string | number;
      custName: string | null;
      oid: string | number | null;
      amount: number | null;
      state: "matched" | "left-only" | "right-only";
    }> = [];
    const matchedOrderIds = new Set<number>();

    for (const c of JOIN_CUSTOMERS) {
      const matches = JOIN_ORDERS.filter((o) => o.customer_id === c.id);
      if (matches.length > 0) {
        for (const o of matches) {
          matchedOrderIds.add(o.oid);
          out.push({
            key: `m-${c.id}-${o.oid}`,
            custId: c.id,
            custName: c.name,
            oid: o.oid,
            amount: o.amount,
            state: "matched",
          });
        }
      } else if (joinType === "LEFT" || joinType === "FULL") {
        out.push({
          key: `l-${c.id}`,
          custId: c.id,
          custName: c.name,
          oid: null,
          amount: null,
          state: "left-only",
        });
      }
    }

    if (joinType === "RIGHT" || joinType === "FULL") {
      for (const o of JOIN_ORDERS) {
        if (!matchedOrderIds.has(o.oid)) {
          out.push({
            key: `r-${o.oid}`,
            custId: o.customer_id,
            custName: null,
            oid: o.oid,
            amount: o.amount,
            state: "right-only",
          });
        }
      }
    }
    return out;
  }, [joinType]);

  const sql = `SELECT c.id, c.name, o.oid, o.amount\nFROM customers c\n${
    joinType === "FULL" ? "FULL OUTER" : joinType
  } JOIN orders o\n  ON c.id = o.customer_id;`;

  const counts = {
    matched: resultRows.filter((r) => r.state === "matched").length,
    leftOnly: resultRows.filter((r) => r.state === "left-only").length,
    rightOnly: resultRows.filter((r) => r.state === "right-only").length,
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(["INNER", "LEFT", "RIGHT", "FULL"] as JoinKind[]).map((jt) => (
            <button
              key={jt}
              type="button"
              onClick={() => setJoinType(jt)}
              className="rounded-xl px-3.5 py-2 text-xs font-mono font-bold transition-all cursor-pointer border"
              style={{
                backgroundColor:
                  joinType === jt
                    ? "color-mix(in srgb, var(--accent-primary) 22%, transparent)"
                    : "var(--bg-editor)",
                borderColor:
                  joinType === jt
                    ? "var(--accent-primary)"
                    : "rgba(255,255,255,0.1)",
                color: joinType === jt ? "var(--accent-primary)" : "var(--text-secondary)",
              }}
            >
              {jt === "FULL" ? "FULL OUTER JOIN" : `${jt} JOIN`}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <Badge variant="success">{counts.matched} matched</Badge>
          {counts.leftOnly > 0 && <Badge variant="cyan">{counts.leftOnly} left NULL</Badge>}
          {counts.rightOnly > 0 && <Badge variant="warning">{counts.rightOnly} right NULL</Badge>}
        </div>
      </div>

      {/* Venn + Live Table Docking */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-5 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--text-muted)]">
              Venn Coverage
            </span>
            <Link2 className="h-4 w-4 text-[color:var(--accent-secondary)]" />
          </div>
          <svg viewBox="0 0 240 120" className="w-full max-w-[260px] mx-auto">
            <circle
              cx="92"
              cy="60"
              r="46"
              fill={joinType === "LEFT" || joinType === "FULL" ? "var(--accent-primary)" : "transparent"}
              fillOpacity={joinType === "LEFT" || joinType === "FULL" ? 0.35 : 0}
              stroke="var(--accent-primary)"
              strokeWidth="2.5"
            />
            <circle
              cx="148"
              cy="60"
              r="46"
              fill={joinType === "RIGHT" || joinType === "FULL" ? "var(--accent-secondary)" : "transparent"}
              fillOpacity={joinType === "RIGHT" || joinType === "FULL" ? 0.35 : 0}
              stroke="var(--accent-secondary)"
              strokeWidth="2.5"
            />
            {/* Overlap clip */}
            <clipPath id="qq-join-overlap">
              <circle cx="92" cy="60" r="46" />
            </clipPath>
            <circle
              cx="148"
              cy="60"
              r="46"
              clipPath="url(#qq-join-overlap)"
              fill="#22C55E"
              fillOpacity="0.45"
            />
            <text x="68" y="64" fontSize="10" fill="currentColor" fontFamily="monospace">L</text>
            <text x="116" y="64" fontSize="10" fill="currentColor" fontWeight="bold" fontFamily="monospace">∩</text>
            <text x="166" y="64" fontSize="10" fill="currentColor" fontFamily="monospace">R</text>
          </svg>
          <SqlCodeBlock sql={sql} language="postgresql" />
        </Card>

        <Card className="lg:col-span-7 p-4 space-y-3 overflow-x-auto">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[color:var(--text-muted)]">
              Result Set ({resultRows.length} rows)
            </span>
            <span className="text-[11px] font-mono text-[color:var(--text-muted)]">
              customers(4) × orders(4)
            </span>
          </div>
          <div className="space-y-1.5 min-w-[420px]">
            <div className="grid grid-cols-5 px-3 py-1 text-[10px] font-mono uppercase text-[color:var(--text-muted)]">
              <span>c.id</span>
              <span>c.name</span>
              <span>o.oid</span>
              <span>o.amount</span>
              <span className="text-right">Status</span>
            </div>
            {resultRows.map((r, i) => (
              <motion.div
                key={r.key}
                layout
                initial={{ opacity: 0, x: r.state === "right-only" ? 16 : -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.22, delay: i * 0.03 }}
                className="grid grid-cols-5 items-center rounded-xl px-3 py-2 font-mono text-xs border"
                style={{
                  backgroundColor:
                    r.state === "matched"
                      ? "rgba(34,197,94,0.12)"
                      : r.state === "left-only"
                        ? "color-mix(in srgb, var(--accent-primary) 12%, transparent)"
                        : "rgba(245,158,11,0.12)",
                  borderColor:
                    r.state === "matched"
                      ? "rgba(34,197,94,0.3)"
                      : r.state === "left-only"
                        ? "color-mix(in srgb, var(--accent-primary) 30%, transparent)"
                        : "rgba(245,158,11,0.3)",
                }}
              >
                <span>{r.custId}</span>
                <span className={r.custName ? "" : "italic opacity-60"}>
                  {r.custName ?? "NULL"}
                </span>
                <span className={r.oid !== null ? "" : "italic opacity-60"}>
                  {r.oid ?? "NULL"}
                </span>
                <span className={r.amount !== null ? "" : "italic opacity-60"}>
                  {r.amount !== null ? `$${r.amount}` : "NULL"}
                </span>
                <span className="text-right text-[10px] font-bold uppercase">
                  {r.state === "matched"
                    ? "MATCH"
                    : r.state === "left-only"
                      ? "UNMATCHED L"
                      : "UNMATCHED R"}
                </span>
              </motion.div>
            ))}
          </div>
          <p className="text-xs text-[color:var(--text-secondary)]">
            Notice <code className="font-mono">Maya (id=3)</code> &amp; <code className="font-mono">Noah (id=4)</code> have no orders, and <code className="font-mono">order #104 (customer_id=99)</code> has no matching customer.
          </p>
        </Card>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. NULL UNIVERSE
 * ==========================================================================*/
type NullMode = "compare" | "aggregates" | "logic" | "joins";

const SAMPLE_SALARIES: Array<{ emp: string; salary: number | null; bonus: number | null }> = [
  { emp: "Aria", salary: 100, bonus: 20 },
  { emp: "Liam", salary: 80, bonus: null },
  { emp: "Maya", salary: null, bonus: 15 },
  { emp: "Noah", salary: 60, bonus: 10 },
];

export function NullUniverseLab() {
  const [mode, setMode] = React.useState<NullMode>("compare");
  const [exprA, setExprA] = React.useState<"TRUE" | "FALSE" | "NULL">("TRUE");
  const [exprB, setExprB] = React.useState<"TRUE" | "FALSE" | "NULL">("NULL");
  const [op, setOp] = React.useState<"AND" | "OR">("AND");

  const eval3VL = () => {
    if (op === "AND") {
      if (exprA === "FALSE" || exprB === "FALSE") return "FALSE";
      if (exprA === "TRUE" && exprB === "TRUE") return "TRUE";
      return "UNKNOWN (NULL)";
    }
    if (exprA === "TRUE" || exprB === "TRUE") return "TRUE";
    if (exprA === "FALSE" && exprB === "FALSE") return "FALSE";
    return "UNKNOWN (NULL)";
  };

  const countAll = SAMPLE_SALARIES.length;
  const countSalary = SAMPLE_SALARIES.filter((r) => r.salary !== null).length;
  const avgIgnoreNull =
    SAMPLE_SALARIES.filter((r) => r.salary !== null).reduce((a, b) => a + (b.salary ?? 0), 0) / countSalary;
  const avgCoalesceZero =
    SAMPLE_SALARIES.reduce((a, b) => a + (b.salary ?? 0), 0) / countAll;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { id: "compare", label: "Comparisons (= vs IS NULL)" },
          { id: "aggregates", label: "Aggregates (COUNT / AVG)" },
          { id: "logic", label: "3-Valued Logic (AND / OR)" },
          { id: "joins", label: "JOINs & NOT IN Trap" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMode(tab.id as NullMode)}
            className="rounded-xl px-3.5 py-2 text-xs font-semibold border cursor-pointer transition-colors"
            style={{
              backgroundColor:
                mode === tab.id
                  ? "color-mix(in srgb, var(--accent-secondary) 18%, transparent)"
                  : "var(--bg-editor)",
              borderColor:
                mode === tab.id ? "var(--accent-secondary)" : "rgba(255,255,255,0.1)",
              color: mode === tab.id ? "var(--accent-secondary)" : "var(--text-secondary)",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {mode === "compare" && (
        <div className="grid gap-3 md:grid-cols-2">
          {[
            { expr: "NULL = NULL", res: "UNKNOWN (falsy!)", ok: false, note: "Two unknowns are never guaranteed equal." },
            { expr: "NULL != 5", res: "UNKNOWN (falsy!)", ok: false, note: "Rows with NULL vanish from WHERE col != 5." },
            { expr: "NULL IS NULL", res: "TRUE", ok: true, note: "Always use IS NULL / IS NOT NULL." },
            { expr: "COALESCE(NULL, 0)", res: "0", ok: true, note: "Replaces NULL with your fallback value." },
            { expr: "NULL IS NOT DISTINCT FROM NULL", res: "TRUE (PG)", ok: true, note: "NULL-safe equality (MySQL uses <=>)." },
            { expr: "5 + NULL", res: "NULL", ok: false, note: "NULL propagates through arithmetic." },
          ].map((c) => (
            <Card key={c.expr} className="p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <code className="font-mono text-xs font-bold text-[color:var(--text-primary)]">
                  {c.expr}
                </code>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-mono font-bold ${
                    c.ok
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-rose-500/15 text-rose-400"
                  }`}
                >
                  {c.ok ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                  {c.res}
                </span>
              </div>
              <p className="text-xs text-[color:var(--text-secondary)]">{c.note}</p>
            </Card>
          ))}
        </div>
      )}

      {mode === "aggregates" && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-4 space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[color:var(--text-muted)]">
              Sample Rows (Maya has NULL salary)
            </p>
            {SAMPLE_SALARIES.map((r) => (
              <div
                key={r.emp}
                className="flex justify-between rounded-lg px-3 py-1.5 font-mono text-xs bg-[color:var(--bg-editor)]"
              >
                <span>{r.emp}</span>
                <span>salary: {r.salary ?? "NULL"}</span>
                <span>bonus: {r.bonus ?? "NULL"}</span>
              </div>
            ))}
          </Card>
          <Card className="p-4 space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-[color:var(--text-muted)]">
              Live Aggregate Difference
            </p>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="rounded-xl p-3 bg-emerald-500/10 border border-emerald-500/25">
                <p className="text-[10px] text-emerald-400">COUNT(*)</p>
                <p className="text-xl font-bold">{countAll}</p>
              </div>
              <div className="rounded-xl p-3 bg-amber-500/10 border border-amber-500/25">
                <p className="text-[10px] text-amber-400">COUNT(salary)</p>
                <p className="text-xl font-bold">{countSalary}</p>
              </div>
              <div className="rounded-xl p-3 bg-cyan-500/10 border border-cyan-500/25">
                <p className="text-[10px] text-cyan-400">AVG(salary)</p>
                <p className="text-xl font-bold">{avgIgnoreNull.toFixed(1)}</p>
                <p className="text-[10px] opacity-70">divides by 3</p>
              </div>
              <div className="rounded-xl p-3 bg-violet-500/10 border border-violet-500/25">
                <p className="text-[10px] text-violet-400">AVG(COALESCE(sal,0))</p>
                <p className="text-xl font-bold">{avgCoalesceZero.toFixed(1)}</p>
                <p className="text-[10px] opacity-70">divides by 4</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {mode === "logic" && (
        <Card className="p-5 space-y-4">
          <p className="text-sm font-semibold">Interactive 3-Valued Logic Evaluator</p>
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <select
              value={exprA}
              onChange={(e) => setExprA(e.target.value as typeof exprA)}
              className="rounded-lg border border-white/15 bg-[color:var(--bg-editor)] px-3 py-2"
            >
              <option value="TRUE">TRUE</option>
              <option value="FALSE">FALSE</option>
              <option value="NULL">NULL</option>
            </select>
            <select
              value={op}
              onChange={(e) => setOp(e.target.value as typeof op)}
              className="rounded-lg border border-white/15 bg-[color:var(--bg-editor)] px-3 py-2 font-bold text-[color:var(--accent-primary)]"
            >
              <option value="AND">AND</option>
              <option value="OR">OR</option>
            </select>
            <select
              value={exprB}
              onChange={(e) => setExprB(e.target.value as typeof exprB)}
              className="rounded-lg border border-white/15 bg-[color:var(--bg-editor)] px-3 py-2"
            >
              <option value="TRUE">TRUE</option>
              <option value="FALSE">FALSE</option>
              <option value="NULL">NULL</option>
            </select>
            <ArrowRight className="h-4 w-4 text-[color:var(--text-muted)]" />
            <span className="rounded-xl px-4 py-2 font-bold bg-[color:var(--accent-primary)]/20 border border-[color:var(--accent-primary)]/40 text-[color:var(--accent-primary)]">
              {eval3VL()}
            </span>
          </div>
          <p className="text-xs text-[color:var(--text-secondary)]">
            Key insight: <code className="font-mono">FALSE AND NULL</code> evaluates to <strong>FALSE</strong>, while <code className="font-mono">TRUE OR NULL</code> evaluates to <strong>TRUE</strong> — SQL short-circuits when the answer is certain!
          </p>
        </Card>
      )}

      {mode === "joins" && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="p-4 space-y-2 border-rose-500/30">
            <Badge variant="destructive">Classic Bug: NOT IN + NULL</Badge>
            <SqlCodeBlock
              sql={`-- If subquery returns even ONE NULL,\n-- this ALWAYS returns 0 rows!\nSELECT * FROM users\nWHERE id NOT IN (SELECT user_id FROM bans);`}
            />
            <p className="text-xs text-[color:var(--text-secondary)]">
              Because <code className="font-mono">id != NULL</code> is <code className="font-mono">UNKNOWN</code>, every row gets rejected.
            </p>
          </Card>
          <Card className="p-4 space-y-2 border-emerald-500/30">
            <Badge variant="success">Safe Pattern: NOT EXISTS</Badge>
            <SqlCodeBlock
              sql={`-- Short-circuits & handles NULLs safely\nSELECT * FROM users u\nWHERE NOT EXISTS (\n  SELECT 1 FROM bans b WHERE b.user_id = u.id\n);`}
            />
            <p className="text-xs text-[color:var(--text-secondary)]">
              Always prefer <code className="font-mono">NOT EXISTS</code> or <code className="font-mono">WHERE user_id IS NOT NULL</code>.
            </p>
          </Card>
        </div>
      )}
    </div>
  );
}

/* ============================================================================
 * 3. GROUP BY VISUALIZER
 * ==========================================================================*/
const EMP_BUCKET_ROWS = [
  { name: "Aria", dept: "Engineering", role: "Senior", salary: 140 },
  { name: "Liam", dept: "Engineering", role: "Mid", salary: 110 },
  { name: "Maya", dept: "Sales", role: "Senior", salary: 95 },
  { name: "Noah", dept: "Sales", role: "Mid", salary: 72 },
  { name: "Elena", dept: "Support", role: "Mid", salary: 54 },
  { name: "Samir", dept: "Engineering", role: "Mid", salary: 116 },
];

export function GroupByVisualizerLab() {
  const [groupBy, setGroupBy] = React.useState<"dept" | "role">("dept");
  const [aggFn, setAggFn] = React.useState<"COUNT" | "SUM" | "AVG" | "MAX">("AVG");
  const [havingMin, setHavingMin] = React.useState(60);

  const buckets = React.useMemo(() => {
    const map = new Map<string, typeof EMP_BUCKET_ROWS>();
    for (const r of EMP_BUCKET_ROWS) {
      const k = r[groupBy];
      map.set(k, [...(map.get(k) ?? []), r]);
    }
    return Array.from(map.entries()).map(([key, rows]) => {
      const sum = rows.reduce((a, b) => a + b.salary, 0);
      const val =
        aggFn === "COUNT"
          ? rows.length
          : aggFn === "SUM"
            ? sum
            : aggFn === "AVG"
              ? Math.round(sum / rows.length)
              : Math.max(...rows.map((r) => r.salary));
      return { key, rows, value: val, passes: aggFn === "COUNT" ? true : val >= havingMin };
    });
  }, [groupBy, aggFn, havingMin]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-mono text-[color:var(--text-muted)]">GROUP BY:</span>
          {(["dept", "role"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroupBy(g)}
              className="rounded-lg px-3 py-1.5 font-mono border cursor-pointer"
              style={{
                backgroundColor: groupBy === g ? "color-mix(in srgb, var(--accent-primary) 20%, transparent)" : "var(--bg-editor)",
                borderColor: groupBy === g ? "var(--accent-primary)" : "rgba(255,255,255,0.1)",
              }}
            >
              {g}
            </button>
          ))}
          <span className="font-mono text-[color:var(--text-muted)] ml-2">AGG:</span>
          {(["COUNT", "SUM", "AVG", "MAX"] as const).map((fn) => (
            <button
              key={fn}
              type="button"
              onClick={() => setAggFn(fn)}
              className="rounded-lg px-3 py-1.5 font-mono border cursor-pointer"
              style={{
                backgroundColor: aggFn === fn ? "color-mix(in srgb, var(--accent-secondary) 20%, transparent)" : "var(--bg-editor)",
                borderColor: aggFn === fn ? "var(--accent-secondary)" : "rgba(255,255,255,0.1)",
              }}
            >
              {fn}
            </button>
          ))}
        </div>

        {aggFn !== "COUNT" && (
          <label className="flex items-center gap-2 text-xs font-mono">
            <span className="text-[color:var(--text-muted)]">HAVING ≥ ${havingMin}k</span>
            <input
              type="range"
              min={40}
              max={150}
              step={10}
              value={havingMin}
              onChange={(e) => setHavingMin(Number(e.target.value))}
            />
          </label>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {buckets.map((b) => (
          <motion.div
            key={`${groupBy}-${b.key}`}
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: b.passes ? 1 : 0.42, y: 0 }}
            className="rounded-2xl p-4 border space-y-3"
            style={{
              backgroundColor: "var(--bg-card)",
              borderColor: b.passes ? "var(--accent-primary)" : "rgba(239,68,68,0.45)",
            }}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm">{b.key}</span>
              <Badge variant={b.passes ? "success" : "destructive"}>
                {b.passes ? "KEPT" : "FILTERED"}
              </Badge>
            </div>
            <div className="space-y-1">
              {b.rows.map((r) => (
                <div
                  key={r.name}
                  className="flex justify-between rounded-lg px-2.5 py-1 font-mono text-xs bg-[color:var(--bg-editor)]"
                >
                  <span>{r.name}</span>
                  <span>${r.salary}k</span>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-white/10 flex justify-between items-center font-mono text-xs">
              <span className="text-[color:var(--text-muted)]">
                {aggFn}({aggFn === "COUNT" ? "*" : "salary"})
              </span>
              <span className="text-base font-extrabold text-[color:var(--accent-secondary)]">
                {aggFn === "COUNT" ? b.value : `$${b.value}k`}
              </span>
            </div>
          </motion.div>
        ))}
      </div>
      <SqlCodeBlock
        sql={`SELECT ${groupBy}, ${aggFn}(${aggFn === "COUNT" ? "*" : "salary"}) AS result\nFROM employees\nGROUP BY ${groupBy}${
          aggFn !== "COUNT" ? `\nHAVING ${aggFn}(salary) >= ${havingMin};` : ";"
        }`}
      />
    </div>
  );
}

/* ============================================================================
 * 4. WINDOW FUNCTION STUDIO
 * ==========================================================================*/
const WIN_ROWS = [
  { id: 1, emp: "Aria", dept: "Eng", salary: 140 },
  { id: 2, emp: "Liam", dept: "Eng", salary: 140 },
  { id: 3, emp: "Samir", dept: "Eng", salary: 110 },
  { id: 4, emp: "Maya", dept: "Sales", salary: 95 },
  { id: 5, emp: "Noah", dept: "Sales", salary: 80 },
];

export function WindowFunctionStudioLab() {
  const [partitioned, setPartitioned] = React.useState(true);
  const [fn, setFn] = React.useState<"ROW_NUMBER" | "RANK" | "DENSE_RANK" | "LAG" | "RUNNING_SUM">("DENSE_RANK");

  const computed = React.useMemo(() => {
    const groups = new Map<string, typeof WIN_ROWS>();
    for (const r of WIN_ROWS) {
      const k = partitioned ? r.dept : "ALL";
      groups.set(k, [...(groups.get(k) ?? []), r]);
    }
    const out: Array<typeof WIN_ROWS[number] & { winVal: string }> = [];
    for (const [, list] of groups) {
      const sorted = [...list].sort((a, b) => b.salary - a.salary);
      let running = 0;
      let dense = 0;
      sorted.forEach((row, idx) => {
        running += row.salary;
        if (idx === 0 || row.salary !== sorted[idx - 1].salary) dense++;
        let winVal = "";
        if (fn === "ROW_NUMBER") winVal = String(idx + 1);
        else if (fn === "RANK") {
          const firstIdx = sorted.findIndex((x) => x.salary === row.salary);
          winVal = String(firstIdx + 1);
        } else if (fn === "DENSE_RANK") winVal = String(dense);
        else if (fn === "LAG") winVal = idx === 0 ? "NULL" : `$${sorted[idx - 1].salary}k`;
        else winVal = `$${running}k`;
        out.push({ ...row, winVal });
      });
    }
    return out;
  }, [partitioned, fn]);

  const expr =
    fn === "RUNNING_SUM"
      ? "SUM(salary)"
      : fn === "LAG"
        ? "LAG(salary)"
        : `${fn}()`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(["ROW_NUMBER", "RANK", "DENSE_RANK", "LAG", "RUNNING_SUM"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFn(f)}
              className="rounded-lg px-3 py-1.5 font-mono text-xs border cursor-pointer"
              style={{
                backgroundColor: fn === f ? "color-mix(in srgb, var(--accent-primary) 22%, transparent)" : "var(--bg-editor)",
                borderColor: fn === f ? "var(--accent-primary)" : "rgba(255,255,255,0.1)",
              }}
            >
              {f}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPartitioned((p) => !p)}
          className="rounded-lg px-3 py-1.5 font-mono text-xs border cursor-pointer"
          style={{
            borderColor: partitioned ? "var(--accent-secondary)" : "rgba(255,255,255,0.1)",
            color: partitioned ? "var(--accent-secondary)" : "var(--text-secondary)",
          }}
        >
          PARTITION BY dept: {partitioned ? "ON" : "OFF"}
        </button>
      </div>

      <Card className="p-4 space-y-2 overflow-x-auto">
        <div className="grid grid-cols-4 px-3 py-1 text-[10px] font-mono uppercase text-[color:var(--text-muted)]">
          <span>employee</span>
          <span>dept</span>
          <span>salary</span>
          <span className="text-right text-[color:var(--accent-secondary)]">{expr} OVER(...)</span>
        </div>
        {computed.map((r) => (
          <motion.div
            key={`${fn}-${partitioned}-${r.id}`}
            layout
            className="grid grid-cols-4 items-center rounded-xl px-3 py-2 font-mono text-xs border"
            style={{
              backgroundColor:
                r.dept === "Eng"
                  ? "color-mix(in srgb, var(--accent-primary) 11%, transparent)"
                  : "color-mix(in srgb, var(--accent-secondary) 11%, transparent)",
              borderColor:
                r.dept === "Eng"
                  ? "color-mix(in srgb, var(--accent-primary) 30%, transparent)"
                  : "color-mix(in srgb, var(--accent-secondary) 30%, transparent)",
            }}
          >
            <span className="font-semibold">{r.emp}</span>
            <span>{r.dept}</span>
            <span>${r.salary}k</span>
            <span className="text-right font-extrabold text-[color:var(--accent-secondary)]">
              {r.winVal}
            </span>
          </motion.div>
        ))}
      </Card>

      <SqlCodeBlock
        sql={`SELECT emp, dept, salary,\n  ${expr} OVER (${partitioned ? "PARTITION BY dept " : ""}ORDER BY salary DESC) AS win_val\nFROM employees;`}
      />
    </div>
  );
}

/* ============================================================================
 * 5. CTE FLOW BUILDER
 * ==========================================================================*/
const CTE_RAW_ORDERS = [
  { id: 1, customer: "Aria", status: "completed", total: 620 },
  { id: 2, customer: "Aria", status: "completed", total: 480 },
  { id: 3, customer: "Liam", status: "cancelled", total: 900 },
  { id: 4, customer: "Liam", status: "completed", total: 350 },
  { id: 5, customer: "Maya", status: "completed", total: 1120 },
  { id: 6, customer: "Noah", status: "completed", total: 180 },
];

export function CteFlowBuilderLab() {
  const [statusFilter, setStatusFilter] = React.useState<"completed" | "ALL">("completed");
  const [vipThreshold, setVipThreshold] = React.useState(800);

  const stage1 = CTE_RAW_ORDERS.filter((o) => statusFilter === "ALL" || o.status === statusFilter);
  const stage2Map = new Map<string, number>();
  for (const o of stage1) stage2Map.set(o.customer, (stage2Map.get(o.customer) ?? 0) + o.total);
  const stage2 = Array.from(stage2Map.entries()).map(([customer, spend]) => ({ customer, spend }));
  const stage3 = stage2.filter((c) => c.spend >= vipThreshold).sort((a, b) => b.spend - a.spend);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
        <button
          type="button"
          onClick={() => setStatusFilter((s) => (s === "completed" ? "ALL" : "completed"))}
          className="rounded-lg px-3 py-1.5 border cursor-pointer"
          style={{
            borderColor: "var(--accent-primary)",
            backgroundColor: "color-mix(in srgb, var(--accent-primary) 15%, transparent)",
          }}
        >
          CTE 1 Filter: {statusFilter === "completed" ? "status = 'completed'" : "ALL statuses"}
        </button>
        <label className="flex items-center gap-2">
          <span className="text-[color:var(--text-muted)]">VIP Threshold ≥ ${vipThreshold}</span>
          <input
            type="range"
            min={200}
            max={1200}
            step={100}
            value={vipThreshold}
            onChange={(e) => setVipThreshold(Number(e.target.value))}
          />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-3 items-stretch">
        {[
          {
            label: "CTE 1 · filtered_orders",
            count: stage1.length,
            rows: stage1.map((o) => `${o.customer} · $${o.total} (${o.status})`),
            color: "var(--accent-primary)",
          },
          {
            label: "CTE 2 · customer_totals",
            count: stage2.length,
            rows: stage2.map((c) => `${c.customer} → $${c.spend}`),
            color: "var(--accent-secondary)",
          },
          {
            label: "FINAL SELECT · vip_buyers",
            count: stage3.length,
            rows: stage3.length > 0 ? stage3.map((c) => `★ ${c.customer}: $${c.spend}`) : ["(0 rows pass threshold)"],
            color: "#22C55E",
          },
        ].map((box, idx) => (
          <Card
            key={box.label}
            className="p-4 space-y-2.5 relative"
            style={{ borderTop: `3px solid ${box.color}` }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] font-bold flex items-center gap-1.5">
                {idx === 2 ? <Sparkles className="h-3.5 w-3.5 text-emerald-400" /> : <Layers className="h-3.5 w-3.5" style={{ color: box.color }} />}
                {box.label}
              </span>
              <Badge variant="muted">{box.count}r</Badge>
            </div>
            <div className="space-y-1 font-mono text-[11px]">
              {box.rows.map((line) => (
                <div key={line} className="rounded-md bg-[color:var(--bg-editor)] px-2.5 py-1.5">
                  {line}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      <SqlCodeBlock
        sql={`WITH filtered_orders AS (\n  SELECT customer, total FROM orders${
          statusFilter === "completed" ? " WHERE status = 'completed'" : ""
        }\n),\ncustomer_totals AS (\n  SELECT customer, SUM(total) AS spend FROM filtered_orders GROUP BY customer\n)\nSELECT * FROM customer_totals WHERE spend >= ${vipThreshold} ORDER BY spend DESC;`}
      />
    </div>
  );
}
