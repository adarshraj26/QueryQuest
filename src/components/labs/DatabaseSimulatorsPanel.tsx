"use client";

import * as React from "react";
import {
  Blocks,
  GitFork,
  History,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { getClientProvider, useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import type { SqlExecutionResult } from "@/lib/sql-engine/types";
import { ResultTable } from "@/components/sql/ResultTable";
import { SqlCodeBlock } from "@/components/sql/SqlCodeBlock";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { playStepClick, playSuccessChime } from "@/lib/sound-fx";

type SimTab = "butterfly" | "timemachine" | "tx" | "builder" | "architect";

export function DatabaseSimulatorsPanel({ initialTab = "butterfly" }: { initialTab?: SimTab }) {
  const [subTab, setSubTab] = React.useState<SimTab>(initialTab);
  const { ready } = useSqlEngine("postgresql", "company_hr");

  // 1. SQL Butterfly Effect
  const [joinKind, setJoinKind] = React.useState<"LEFT JOIN" | "INNER JOIN">("LEFT JOIN");
  const [butterflyRes, setButterflyRes] = React.useState<{
    left: SqlExecutionResult | null;
    inner: SqlExecutionResult | null;
  }>({ left: null, inner: null });

  const runButterfly = async (kind: "LEFT JOIN" | "INNER JOIN") => {
    setJoinKind(kind);
    if (!ready) return;
    const provider = getClientProvider("postgresql");
    const [l, i] = await Promise.all([
      provider.executeQuery(`SELECT e.name, d.name AS dept FROM employees e LEFT JOIN departments d ON e.department_id = d.id ORDER BY e.name;`),
      provider.executeQuery(`SELECT e.name, d.name AS dept FROM employees e INNER JOIN departments d ON e.department_id = d.id ORDER BY e.name;`),
    ]);
    setButterflyRes({ left: l, inner: i });
    playStepClick();
  };

  // 2. Database Time Machine
  const [snapshots, setSnapshots] = React.useState<Array<{ label: string; rows: Array<{ id: number; name: string; balance: number }> }>>([
    {
      label: "v0 · Initial Seed",
      rows: [
        { id: 1, name: "Alice", balance: 500 },
        { id: 2, name: "Bob", balance: 300 },
      ],
    },
  ]);
  const [snapIdx, setSnapIdx] = React.useState(0);

  const pushSnapshot = (label: string, mutator: (prev: Array<{ id: number; name: string; balance: number }>) => Array<{ id: number; name: string; balance: number }>) => {
    setSnapshots((prev) => {
      const base = prev[prev.length - 1].rows;
      const nextRows = mutator(base.map((r) => ({ ...r })));
      const next = [...prev, { label, rows: nextRows }];
      setSnapIdx(next.length - 1);
      return next;
    });
    playStepClick();
  };

  // 3. Transaction Simulator
  const [isolation, setIsolation] = React.useState<"READ COMMITTED" | "REPEATABLE READ" | "SERIALIZABLE">("READ COMMITTED");
  const [committedBal, setCommittedBal] = React.useState(1000);
  const [pendingBal, setPendingBal] = React.useState<number | null>(null);
  const [txLog, setTxLog] = React.useState<string[]>(["Idle — click BEGIN to start Transaction A."]);

  // 4. Visual Query Builder (SQL Without Typing)
  const [vbTable, setVbTable] = React.useState("employees");
  const [vbFilter, setVbFilter] = React.useState("salary > 100000");
  const [vbSort, setVbSort] = React.useState("salary DESC");
  const [vbLimit, setVbLimit] = React.useState("5");
  const [vbRes, setVbRes] = React.useState<SqlExecutionResult | null>(null);

  const builtSql = `SELECT name, salary, status\nFROM ${vbTable}${vbFilter ? `\nWHERE ${vbFilter}` : ""}${vbSort ? `\nORDER BY ${vbSort}` : ""}${vbLimit ? `\nLIMIT ${vbLimit}` : ""};`;

  // 5. Database Architect Mode
  const [archSql, setArchSql] = React.useState(
    `CREATE TABLE arch_books (\n  id INTEGER PRIMARY KEY,\n  title TEXT NOT NULL,\n  author_id INTEGER,\n  price NUMERIC(10,2)\n);`
  );
  const [archChecks, setArchChecks] = React.useState<Array<{ label: string; pass: boolean }>>([]);

  const runArchTest = async () => {
    const upper = archSql.toUpperCase();
    const checks = [
      { label: "Defines CREATE TABLE", pass: /CREATE\s+TABLE/i.test(upper) },
      { label: "Has PRIMARY KEY constraint", pass: /PRIMARY\s+KEY/i.test(upper) },
      { label: "Has NOT NULL constraint", pass: /NOT\s+NULL/i.test(upper) },
      { label: "Includes numeric/decimal price or amount", pass: /NUMERIC|DECIMAL|INT/i.test(upper) },
      { label: "Defines FOREIGN KEY / REFERENCES relationship", pass: /FOREIGN\s+KEY|REFERENCES/i.test(upper) },
    ];
    setArchChecks(checks);
    if (checks.every((c) => c.pass)) {
      playSuccessChime();
      toast.success("Schema passed all 5 architect requirements!");
    } else {
      toast.info("Tip: add REFERENCES authors(id) to satisfy the foreign key check!");
    }
  };

  const activeSnap = snapshots[snapIdx];
  const prevSnap = snapIdx > 0 ? snapshots[snapIdx - 1] : null;
  const activeBf = joinKind === "LEFT JOIN" ? butterflyRes.left : butterflyRes.inner;
  const vanished =
    butterflyRes.left && butterflyRes.inner
      ? butterflyRes.left.rows.length - butterflyRes.inner.rows.length
      : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {([
          { id: "butterfly", label: "Butterfly Effect", icon: GitFork },
          { id: "timemachine", label: "Time Machine", icon: History },
          { id: "tx", label: "Transaction Sim", icon: ShieldCheck },
          { id: "builder", label: "SQL Without Typing", icon: Wand2 },
          { id: "architect", label: "DB Architect", icon: Blocks },
        ] as const).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                subTab === t.id
                  ? "border-[#22D3EE] bg-[#22D3EE]/15 text-[#67E8F9]"
                  : "border-white/[0.08] bg-[#151A24] text-[#9AA4B8] hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {subTab === "butterfly" && (
        <Card className="p-5 space-y-4 bg-[#151A24]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">SQL Butterfly Effect</h3>
              <p className="text-xs text-[#9AA4B8]">
                Flip one single keyword (`LEFT JOIN` vs `INNER JOIN`) and watch rows appear or vanish instantly.
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant={joinKind === "LEFT JOIN" ? "default" : "outline"}
                onClick={() => void runButterfly("LEFT JOIN")}
              >
                LEFT JOIN
              </Button>
              <Button
                size="sm"
                variant={joinKind === "INNER JOIN" ? "default" : "outline"}
                onClick={() => void runButterfly("INNER JOIN")}
              >
                INNER JOIN
              </Button>
            </div>
          </div>
          {butterflyRes.left && butterflyRes.inner && (
            <div className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-3 py-2 text-xs text-[#FDE68A] font-mono">
              Impact: LEFT JOIN returns <strong>{butterflyRes.left.rows.length}</strong> rows · INNER JOIN returns <strong>{butterflyRes.inner.rows.length}</strong> rows ({vanished} row{vanished === 1 ? "" : "s"} vanish with INNER JOIN!)
            </div>
          )}
          <div className="max-h-[260px] overflow-auto rounded-xl border border-white/[0.08]">
            <ResultTable result={activeBf} />
          </div>
        </Card>
      )}

      {subTab === "timemachine" && (
        <Card className="p-5 space-y-4 bg-[#151A24]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">Database Time Machine</h3>
              <p className="text-xs text-[#9AA4B8]">
                Execute mutations and scrub backward/forward to inspect exact row-level diffs.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  pushSnapshot("INSERT Carol ($420)", (r) => [
                    ...r,
                    { id: r.length + 1, name: `User ${r.length + 1}`, balance: 420 },
                  ])
                }
              >
                + INSERT
              </Button>
              <Button
                size="sm"
                variant="secondary"
                onClick={() =>
                  pushSnapshot("UPDATE Alice (+100)", (r) =>
                    r.map((x) => (x.id === 1 ? { ...x, balance: x.balance + 100 } : x))
                  )
                }
              >
                ~ UPDATE
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  pushSnapshot("DELETE last row", (r) => (r.length > 1 ? r.slice(0, -1) : r))
                }
              >
                − DELETE
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="text-[#9AA4B8]">v0</span>
            <input
              type="range"
              min={0}
              max={snapshots.length - 1}
              value={snapIdx}
              onChange={(e) => setSnapIdx(Number(e.target.value))}
              className="flex-1 accent-[#22D3EE]"
            />
            <span className="text-[#67E8F9]">{activeSnap.label}</span>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] overflow-hidden">
            <table className="w-full font-mono text-xs text-left">
              <thead className="border-b border-white/[0.08] text-[#9AA4B8] uppercase text-[10px]">
                <tr>
                  <th className="px-3 py-2">id</th>
                  <th className="px-3 py-2">name</th>
                  <th className="px-3 py-2">balance</th>
                  <th className="px-3 py-2">diff vs prev</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {activeSnap.rows.map((row) => {
                  const prevRow = prevSnap?.rows.find((p) => p.id === row.id);
                  const state = !prevSnap
                    ? "base"
                    : !prevRow
                    ? "added"
                    : prevRow.balance !== row.balance
                    ? "changed"
                    : "same";
                  return (
                    <tr
                      key={row.id}
                      className={
                        state === "added"
                          ? "bg-[#22C55E]/15 text-[#86EFAC]"
                          : state === "changed"
                          ? "bg-[#F59E0B]/15 text-[#FDE68A]"
                          : "text-[#E2E8F0]"
                      }
                    >
                      <td className="px-3 py-2">{row.id}</td>
                      <td className="px-3 py-2">{row.name}</td>
                      <td className="px-3 py-2">${row.balance}</td>
                      <td className="px-3 py-2 text-[10.5px]">
                        {state === "added" ? "+ Added" : state === "changed" ? `~ $${prevRow?.balance} → $${row.balance}` : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {subTab === "tx" && (
        <Card className="p-5 space-y-4 bg-[#151A24]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">Transaction &amp; Isolation Simulator</h3>
              <p className="text-xs text-[#9AA4B8]">
                Compare uncommitted Session A edits against what Session B can read under {isolation}.
              </p>
            </div>
            <select
              value={isolation}
              onChange={(e) => setIsolation(e.target.value as typeof isolation)}
              className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-2.5 py-1 text-xs font-mono text-[#67E8F9]"
            >
              <option value="READ COMMITTED">READ COMMITTED</option>
              <option value="REPEATABLE READ">REPEATABLE READ</option>
              <option value="SERIALIZABLE">SERIALIZABLE</option>
            </select>
          </div>

          <div className="grid sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-[#8B5CF6]/35 bg-[#0D1117] p-4 space-y-1">
              <div className="font-mono text-[10.5px] text-[#C4B5FD]">SESSION A (Writer)</div>
              <div className="text-2xl font-mono font-bold text-white">
                ${pendingBal ?? committedBal}
              </div>
              <Badge variant={pendingBal !== null ? "warning" : "muted"}>
                {pendingBal !== null ? "UNCOMMITTED" : "Synced"}
              </Badge>
            </div>
            <div className="rounded-xl border border-[#22D3EE]/35 bg-[#0D1117] p-4 space-y-1">
              <div className="font-mono text-[10.5px] text-[#67E8F9]">SESSION B (Reader)</div>
              <div className="text-2xl font-mono font-bold text-white">${committedBal}</div>
              <Badge variant="success">Committed Disk Value</Badge>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setPendingBal(committedBal);
                setTxLog((l) => [`BEGIN; (Isolation: ${isolation})`, ...l]);
              }}
            >
              BEGIN
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                if (pendingBal === null) setPendingBal(committedBal - 200);
                else setPendingBal(pendingBal - 200);
                setTxLog((l) => [`UPDATE accounts SET balance = balance - 200; (pending)`, ...l]);
              }}
            >
              UPDATE (-$200)
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (pendingBal !== null) {
                  setCommittedBal(pendingBal);
                  setPendingBal(null);
                  setTxLog((l) => [`COMMIT; — Session B now sees $${pendingBal}!`, ...l]);
                  playSuccessChime();
                }
              }}
            >
              COMMIT
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => {
                setPendingBal(null);
                setTxLog((l) => [`ROLLBACK; — Reverted to $${committedBal}.`, ...l]);
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> ROLLBACK
            </Button>
          </div>

          <div className="rounded-xl bg-[#0D1117] p-3 font-mono text-[11px] text-[#9AA4B8] space-y-1 max-h-[120px] overflow-y-auto">
            {txLog.map((line, i) => (
              <div key={i}>&gt; {line}</div>
            ))}
          </div>
        </Card>
      )}

      {subTab === "builder" && (
        <Card className="p-5 space-y-4 bg-[#151A24]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">SQL Without Typing (Visual Builder)</h3>
              <p className="text-xs text-[#9AA4B8]">
                Assemble clauses with dropdowns — QueryQuest emits clean SQL and executes it live.
              </p>
            </div>
            <Button
              size="sm"
              onClick={async () => {
                if (!ready) return;
                const provider = getClientProvider("postgresql");
                setVbRes(await provider.executeQuery(builtSql));
              }}
            >
              <Play className="h-3.5 w-3.5" /> Run Visual Query
            </Button>
          </div>

          <div className="grid sm:grid-cols-4 gap-2 text-xs">
            <select value={vbTable} onChange={(e) => setVbTable(e.target.value)} className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-2.5 py-1.5 text-white font-mono">
              <option value="employees">FROM employees</option>
              <option value="departments">FROM departments</option>
            </select>
            <select value={vbFilter} onChange={(e) => setVbFilter(e.target.value)} className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-2.5 py-1.5 text-white font-mono">
              <option value="salary > 100000">WHERE salary &gt; 100k</option>
              <option value="status = 'active'">WHERE status = active</option>
              <option value="">No WHERE filter</option>
            </select>
            <select value={vbSort} onChange={(e) => setVbSort(e.target.value)} className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-2.5 py-1.5 text-white font-mono">
              <option value="salary DESC">ORDER salary DESC</option>
              <option value="name ASC">ORDER name ASC</option>
            </select>
            <select value={vbLimit} onChange={(e) => setVbLimit(e.target.value)} className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-2.5 py-1.5 text-white font-mono">
              <option value="5">LIMIT 5</option>
              <option value="3">LIMIT 3</option>
              <option value="10">LIMIT 10</option>
            </select>
          </div>

          <SqlCodeBlock sql={builtSql} language="postgresql" />
          <div className="max-h-[220px] overflow-auto rounded-xl border border-white/[0.08]">
            <ResultTable result={vbRes} />
          </div>
        </Card>
      )}

      {subTab === "architect" && (
        <Card className="p-5 space-y-4 bg-[#151A24]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">Database Architect Mode</h3>
              <p className="text-xs text-[#9AA4B8]">
                Spec: Build a table with a `PRIMARY KEY`, `NOT NULL`, numeric price, and a `FOREIGN KEY` / `REFERENCES` constraint.
              </p>
            </div>
            <Button size="sm" onClick={runArchTest}>
              <Sparkles className="h-3.5 w-3.5" /> Validate Schema Spec
            </Button>
          </div>
          <textarea
            value={archSql}
            onChange={(e) => setArchSql(e.target.value)}
            rows={7}
            spellCheck={false}
            className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 font-mono text-xs text-white"
          />
          {archChecks.length > 0 && (
            <div className="grid sm:grid-cols-2 gap-2 text-xs">
              {archChecks.map((c) => (
                <div
                  key={c.label}
                  className={`rounded-lg border px-3 py-2 font-medium ${
                    c.pass
                      ? "border-[#22C55E]/40 bg-[#22C55E]/10 text-[#86EFAC]"
                      : "border-[#F43F5E]/40 bg-[#F43F5E]/10 text-[#FDA4AF]"
                  }`}
                >
                  {c.pass ? "✓" : "✗"} {c.label}
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
