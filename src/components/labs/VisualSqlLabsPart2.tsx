"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  GitBranch,
  KeyRound,
  Lock,
  Play,
  ShieldAlert,
  Wrench,
  Zap,
} from "lucide-react";
import { SqlCodeBlock } from "@/components/sql/SqlCodeBlock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/* ============================================================================
 * 6. INDEX VISUALIZER (Seq Scan vs B-Tree Index Scan)
 * ==========================================================================*/
export function IndexVisualizerLab() {
  const [rowsCount, setRowsCount] = React.useState(100000);
  const [runId, setRunId] = React.useState(0);

  const seqPages = Math.ceil(rowsCount / 80);
  const idxHops = Math.max(2, Math.ceil(Math.log(rowsCount) / Math.log(120)) + 1);
  const speedup = Math.max(1, Math.round(seqPages / idxHops));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-3 text-xs font-mono">
          <span className="text-[color:var(--text-muted)]">
            Table Size: <strong className="text-[color:var(--text-primary)]">{rowsCount.toLocaleString()} rows</strong>
          </span>
          <input
            type="range"
            min={1000}
            max={1000000}
            step={1000}
            value={rowsCount}
            onChange={(e) => setRowsCount(Number(e.target.value))}
          />
        </label>
        <Button size="sm" onClick={() => setRunId((n) => n + 1)}>
          <Play className="h-3.5 w-3.5" />
          Race Both Scans
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {/* Seq Scan */}
        <Card className="p-4 space-y-3 border-rose-500/30">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-rose-400">Sequential Scan (No Index)</span>
            <Badge variant="destructive">{seqPages.toLocaleString()} pages read</Badge>
          </div>
          <div className="grid grid-cols-12 gap-1">
            {Array.from({ length: 36 }).map((_, i) => (
              <motion.span
                key={`${runId}-${i}`}
                initial={{ opacity: 0.25, backgroundColor: "rgba(255,255,255,0.08)" }}
                animate={{
                  opacity: [0.3, 1, 0.7],
                  backgroundColor: i === 29 ? "#22C55E" : "#F43F5E",
                }}
                transition={{ duration: 0.28, delay: i * 0.045 }}
                className="h-4 rounded-[3px]"
              />
            ))}
          </div>
          <p className="text-xs text-[color:var(--text-secondary)]">
            Reads every disk page sequentially from row 1 until matching row is found. Time complexity: <code className="font-mono">O(N)</code>.
          </p>
        </Card>

        {/* B-Tree Index Scan */}
        <Card className="p-4 space-y-3 border-emerald-500/30">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-emerald-400">B-Tree Index Scan</span>
            <Badge variant="success">{idxHops} hops · {speedup}× faster</Badge>
          </div>
          <div className="flex items-center justify-between gap-2 py-3">
            {["Root Node", "Branch Page", "Leaf Pointer", "Heap Row"].map((lbl, i) => (
              <React.Fragment key={lbl}>
                <motion.div
                  key={`${runId}-${lbl}`}
                  initial={{ scale: 0.85, opacity: 0.35 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.16, type: "spring", stiffness: 320 }}
                  className="flex-1 rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-2 py-3 text-center font-mono text-[10px] font-bold text-emerald-400"
                >
                  {lbl}
                </motion.div>
                {i < 3 && <Zap className="h-3.5 w-3.5 shrink-0 text-emerald-400" />}
              </React.Fragment>
            ))}
          </div>
          <p className="text-xs text-[color:var(--text-secondary)]">
            Follows balanced tree keys straight to the exact tuple location. Time complexity: <code className="font-mono">O(log N)</code>.
          </p>
        </Card>
      </div>
      <SqlCodeBlock sql={`CREATE INDEX idx_orders_email ON orders(customer_email);\nEXPLAIN ANALYZE SELECT * FROM orders WHERE customer_email = 'aria@queryquest.io';`} />
    </div>
  );
}

/* ============================================================================
 * 7. TRANSACTION TIMELINE
 * ==========================================================================*/
type IsolationLevel = "READ_UNCOMMITTED" | "READ_COMMITTED" | "REPEATABLE_READ" | "SERIALIZABLE";

const TX_SCENARIOS = [
  {
    id: "dirty",
    label: "Dirty Read",
    blockedAt: ["READ_COMMITTED", "REPEATABLE_READ", "SERIALIZABLE"],
    events: [
      { step: "T1", who: "A", text: "BEGIN; UPDATE accounts SET bal = 0 WHERE id = 1;" },
      { step: "T2", who: "B", text: "BEGIN; SELECT bal FROM accounts WHERE id = 1;" },
      { step: "T3", who: "A", text: "ROLLBACK; -- change undone!" },
    ],
    summary: "Session B reads Session A's uncommitted balance before A rolls back.",
  },
  {
    id: "nonrepeat",
    label: "Non-Repeatable Read",
    blockedAt: ["REPEATABLE_READ", "SERIALIZABLE"],
    events: [
      { step: "T1", who: "B", text: "BEGIN; SELECT bal FROM accounts WHERE id = 1; -- 100" },
      { step: "T2", who: "A", text: "UPDATE accounts SET bal = 250 WHERE id = 1; COMMIT;" },
      { step: "T3", who: "B", text: "SELECT bal FROM accounts WHERE id = 1; -- sees 250!" },
    ],
    summary: "Same SELECT inside Session B returns two different values after A commits.",
  },
  {
    id: "lost",
    label: "Lost Update",
    blockedAt: ["SERIALIZABLE"],
    events: [
      { step: "T1", who: "A", text: "READ bal (100) → plans +50" },
      { step: "T2", who: "B", text: "READ bal (100) → plans +20" },
      { step: "T3", who: "A", text: "WRITE 150, then B overwrites with 120!" },
    ],
    summary: "Concurrent writes overwrite each other unless guarded by row locks or SERIALIZABLE.",
  },
];

export function TransactionTimelineLab() {
  const [scenarioId, setScenarioId] = React.useState("dirty");
  const [iso, setIso] = React.useState<IsolationLevel>("READ_COMMITTED");

  const scenario = TX_SCENARIOS.find((s) => s.id === scenarioId) ?? TX_SCENARIOS[0];
  const prevented = scenario.blockedAt.includes(iso);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {TX_SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScenarioId(s.id)}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold border cursor-pointer"
              style={{
                backgroundColor: scenarioId === s.id ? "color-mix(in srgb, var(--accent-primary) 20%, transparent)" : "var(--bg-editor)",
                borderColor: scenarioId === s.id ? "var(--accent-primary)" : "rgba(255,255,255,0.1)",
              }}
            >
              {s.label}
            </button>
          ))}
        </div>

        <select
          value={iso}
          onChange={(e) => setIso(e.target.value as IsolationLevel)}
          className="rounded-lg border border-white/15 bg-[color:var(--bg-editor)] px-3 py-1.5 font-mono text-xs"
        >
          <option value="READ_UNCOMMITTED">READ UNCOMMITTED</option>
          <option value="READ_COMMITTED">READ COMMITTED</option>
          <option value="REPEATABLE_READ">REPEATABLE READ</option>
          <option value="SERIALIZABLE">SERIALIZABLE</option>
        </select>
      </div>

      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono uppercase tracking-wider text-[color:var(--text-muted)]">
            Shared Timeline · Session A vs Session B
          </span>
          <Badge variant={prevented ? "success" : "destructive"}>
            {prevented ? (
              <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" /> PREVENTED</span>
            ) : (
              <span className="inline-flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> ANOMALY POSSIBLE</span>
            )}
          </Badge>
        </div>

        <div className="space-y-2">
          {scenario.events.map((ev, i) => (
            <motion.div
              key={`${scenario.id}-${ev.step}`}
              initial={{ opacity: 0, x: ev.who === "A" ? -12 : 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              className="grid grid-cols-12 items-center gap-2"
            >
              <span className="col-span-1 font-mono text-[10px] font-bold text-[color:var(--text-muted)]">
                {ev.step}
              </span>
              <div className={`col-span-11 grid grid-cols-2 gap-2`}>
                <div className={ev.who === "A" ? "" : "opacity-15"}>
                  {ev.who === "A" ? (
                    <div className="rounded-xl px-3 py-2 font-mono text-[11px] border border-[color:var(--accent-primary)]/40 bg-[color:var(--accent-primary)]/12">
                      <strong>Session A:</strong> {ev.text}
                    </div>
                  ) : (
                    <div className="h-px bg-white/10 mt-4" />
                  )}
                </div>
                <div className={ev.who === "B" ? "" : "opacity-15"}>
                  {ev.who === "B" ? (
                    <div className="rounded-xl px-3 py-2 font-mono text-[11px] border border-[color:var(--accent-secondary)]/40 bg-[color:var(--accent-secondary)]/12">
                      <strong>Session B:</strong> {ev.text}
                    </div>
                  ) : (
                    <div className="h-px bg-white/10 mt-4" />
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <p className="text-xs text-[color:var(--text-secondary)] pt-1">{scenario.summary}</p>
      </Card>
    </div>
  );
}

/* ============================================================================
 * 8. NORMALIZATION LAB (0NF -> 1NF -> 2NF -> 3NF)
 * ==========================================================================*/
const NORM_STAGES = [
  {
    id: "0NF",
    title: "0NF · Unnormalized Mess",
    rule: "Repeating comma-separated lists cause impossible updates & joins.",
    tables: [
      {
        name: "orders_raw",
        cols: ["order_id", "customer", "city", "zip", "items"],
        rows: [
          ["1", "Aria", "Austin", "78701", "Desk, Lamp"],
          ["2", "Liam", "NYC", "10001", "Chair"],
        ],
      },
    ],
    sql: `-- Bad: multi-valued "items" & duplicate city/zip metadata`,
  },
  {
    id: "1NF",
    title: "1NF · Atomic Values",
    rule: "Split repeating lists so every cell holds a single atomic value.",
    tables: [
      {
        name: "order_lines_1nf",
        cols: ["order_id", "item", "customer", "city", "zip"],
        rows: [
          ["1", "Desk", "Aria", "Austin", "78701"],
          ["1", "Lamp", "Aria", "Austin", "78701"],
          ["2", "Chair", "Liam", "NYC", "10001"],
        ],
      },
    ],
    sql: `CREATE TABLE order_lines_1nf (order_id INT, item VARCHAR(80), customer VARCHAR(80), city VARCHAR(60), zip VARCHAR(12));`,
  },
  {
    id: "2NF",
    title: "2NF · Remove Partial Dependencies",
    rule: "Move order-level facts out of the composite (order_id, item) table.",
    tables: [
      { name: "orders", cols: ["order_id (PK)", "customer", "city", "zip"], rows: [["1", "Aria", "Austin", "78701"], ["2", "Liam", "NYC", "10001"]] },
      { name: "order_items", cols: ["order_id (FK)", "item"], rows: [["1", "Desk"], ["1", "Lamp"], ["2", "Chair"]] },
    ],
    sql: `CREATE TABLE orders (order_id INT PRIMARY KEY, customer VARCHAR(80), city VARCHAR(60), zip VARCHAR(12));\nCREATE TABLE order_items (order_id INT REFERENCES orders(order_id), item VARCHAR(80));`,
  },
  {
    id: "3NF",
    title: "3NF · Remove Transitive Dependencies",
    rule: "city depends on zip, not order_id — isolate postal lookup cleanly!",
    tables: [
      { name: "postal_codes", cols: ["zip (PK)", "city"], rows: [["78701", "Austin"], ["10001", "NYC"]] },
      { name: "orders", cols: ["order_id (PK)", "customer", "zip (FK)"], rows: [["1", "Aria", "78701"], ["2", "Liam", "10001"]] },
      { name: "order_items", cols: ["order_id (FK)", "item"], rows: [["1", "Desk"], ["1", "Lamp"], ["2", "Chair"]] },
    ],
    sql: `CREATE TABLE postal_codes (zip VARCHAR(12) PRIMARY KEY, city VARCHAR(60));\nCREATE TABLE orders (order_id INT PRIMARY KEY, customer VARCHAR(80), zip VARCHAR(12) REFERENCES postal_codes(zip));\nCREATE TABLE order_items (order_id INT REFERENCES orders(order_id), item VARCHAR(80));`,
  },
];

export function NormalizationLab() {
  const [stageIdx, setStageIdx] = React.useState(0);
  const stage = NORM_STAGES[stageIdx];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {NORM_STAGES.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setStageIdx(idx)}
            className="rounded-xl px-4 py-2 text-xs font-mono font-bold border cursor-pointer"
            style={{
              backgroundColor: idx === stageIdx ? "color-mix(in srgb, var(--accent-primary) 22%, transparent)" : "var(--bg-editor)",
              borderColor: idx === stageIdx ? "var(--accent-primary)" : "rgba(255,255,255,0.1)",
            }}
          >
            {s.id}
          </button>
        ))}
      </div>

      <Card className="p-4 space-y-3">
        <div>
          <h4 className="text-sm font-bold">{stage.title}</h4>
          <p className="text-xs text-[color:var(--text-secondary)]">{stage.rule}</p>
        </div>

        <div
          className={`grid gap-3 ${
            stage.tables.length === 1
              ? "md:grid-cols-1"
              : stage.tables.length === 2
                ? "md:grid-cols-2"
                : "md:grid-cols-3"
          }`}
        >
          {stage.tables.map((t) => (
            <div key={t.name} className="rounded-xl border border-white/10 bg-[color:var(--bg-editor)] p-3 overflow-x-auto">
              <p className="font-mono text-xs font-bold text-[color:var(--accent-secondary)] mb-2">
                {t.name}
              </p>
              <table className="w-full text-left font-mono text-[11px]">
                <thead>
                  <tr className="border-b border-white/10 text-[color:var(--text-muted)]">
                    {t.cols.map((c) => (
                      <th key={c} className="py-1 pr-3">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {t.rows.map((r, ri) => (
                    <tr key={ri} className="border-b border-white/[0.04]">
                      {r.map((cell, ci) => (
                        <td key={ci} className="py-1 pr-3">{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>

        <SqlCodeBlock sql={stage.sql} />
      </Card>
    </div>
  );
}

/* ============================================================================
 * 9. CONSTRAINT PLAYGROUND
 * ==========================================================================*/
const CONSTRAINTS = [
  {
    id: "PK",
    label: "PRIMARY KEY",
    badSql: "INSERT INTO users (id, email) VALUES (1, 'new@demo.io'); -- id 1 exists!",
    error: 'ERROR: duplicate key value violates unique constraint "users_pkey" (id=1)',
    goodSql: "INSERT INTO users (id, email) VALUES (3, 'new@demo.io');",
    okMsg: "Inserted row (3, 'new@demo.io') — primary key uniqueness preserved!",
  },
  {
    id: "FK",
    label: "FOREIGN KEY",
    badSql: "INSERT INTO orders (user_id, total) VALUES (999, 120.00); -- user 999 missing!",
    error: 'ERROR: insert or update on table "orders" violates foreign key constraint "orders_user_id_fkey"',
    goodSql: "INSERT INTO orders (user_id, total) VALUES (1, 120.00);",
    okMsg: "Inserted order linked to valid user id=1 — referential integrity preserved!",
  },
  {
    id: "UNIQUE",
    label: "UNIQUE",
    badSql: "INSERT INTO users (id, email) VALUES (4, 'aria@demo.io'); -- duplicate email!",
    error: 'ERROR: duplicate key value violates unique constraint "users_email_key"',
    goodSql: "INSERT INTO users (id, email) VALUES (4, 'aria2@demo.io');",
    okMsg: "Inserted unique email 'aria2@demo.io'!",
  },
  {
    id: "CHECK",
    label: "CHECK (price > 0)",
    badSql: "INSERT INTO products (name, price) VALUES ('Lamp', -25.00);",
    error: 'ERROR: new row for relation "products" violates check constraint "products_price_check"',
    goodSql: "INSERT INTO products (name, price) VALUES ('Lamp', 25.00);",
    okMsg: "Inserted valid positive price $25.00!",
  },
];

export function ConstraintPlaygroundLab() {
  const [selected, setSelected] = React.useState(0);
  const [status, setStatus] = React.useState<"idle" | "error" | "fixed">("idle");

  const c = CONSTRAINTS[selected];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {CONSTRAINTS.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setSelected(idx);
              setStatus("idle");
            }}
            className="inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-mono font-bold border cursor-pointer"
            style={{
              backgroundColor: idx === selected ? "color-mix(in srgb, var(--accent-primary) 20%, transparent)" : "var(--bg-editor)",
              borderColor: idx === selected ? "var(--accent-primary)" : "rgba(255,255,255,0.1)",
            }}
          >
            <KeyRound className="h-3.5 w-3.5" />
            {item.label}
          </button>
        ))}
      </div>

      <Card className="p-4 space-y-3">
        <SqlCodeBlock sql={status === "fixed" ? c.goodSql : c.badSql} />
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="destructive" onClick={() => setStatus("error")}>
            <ShieldAlert className="h-3.5 w-3.5" />
            Try Breaking Constraint
          </Button>
          <Button size="sm" variant="success" onClick={() => setStatus("fixed")}>
            <Wrench className="h-3.5 w-3.5" />
            Repair &amp; Insert Valid Row
          </Button>
        </div>

        {status === "error" && (
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/10 px-3.5 py-2.5 font-mono text-xs text-rose-400">
            {c.error}
          </div>
        )}
        {status === "fixed" && (
          <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3.5 py-2.5 font-mono text-xs text-emerald-400 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {c.okMsg}
          </div>
        )}
      </Card>
    </div>
  );
}

/* ============================================================================
 * 10. SQL MEMORY MAP
 * ==========================================================================*/
const MAP_NODES = [
  { id: "select", label: "SELECT", next: ["where", "join", "agg"], href: "/top-100", desc: "Choose output columns, aliases & DISTINCT." },
  { id: "where", label: "WHERE", next: ["null", "agg"], href: "/top-100", desc: "Filter raw rows before grouping." },
  { id: "null", label: "NULL Logic", next: ["join"], href: "/labs?tab=null-universe", desc: "Handle IS NULL, COALESCE & 3-valued logic." },
  { id: "join", label: "JOINs", next: ["sub", "cte"], href: "/labs?tab=join-playground", desc: "Combine tables via PK/FK keys." },
  { id: "agg", label: "GROUP BY", next: ["having", "window"], href: "/labs?tab=group-by", desc: "Bucket rows & run COUNT/SUM/AVG." },
  { id: "having", label: "HAVING", next: ["order"], href: "/animator", desc: "Filter aggregated groups." },
  { id: "sub", label: "Subqueries", next: ["cte"], href: "/top-100", desc: "Nested scalar, IN & EXISTS filters." },
  { id: "cte", label: "WITH CTE", next: ["window"], href: "/labs?tab=cte-flow", desc: "Name readable intermediate tables." },
  { id: "window", label: "OVER ()", next: ["order", "index"], href: "/labs?tab=window-studio", desc: "Rank & compute rolling windows per partition." },
  { id: "order", label: "ORDER / LIMIT", next: ["index"], href: "/top-100", desc: "Sort & paginate final result." },
  { id: "index", label: "Indexes & Plans", next: [], href: "/labs?tab=index-viz", desc: "Accelerate scans with B-Tree indexes." },
];

export function SqlMemoryMapLab() {
  const [selectedId, setSelectedId] = React.useState("join");
  const active = MAP_NODES.find((n) => n.id === selectedId) ?? MAP_NODES[0];
  const upstream = MAP_NODES.filter((n) => n.next.includes(selectedId)).map((n) => n.id);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2.5">
        {MAP_NODES.map((node) => {
          const isSelected = node.id === selectedId;
          const isNext = active.next.includes(node.id);
          const isPrev = upstream.includes(node.id);
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedId(node.id)}
              className="rounded-xl px-4 py-2.5 text-xs font-mono font-bold border transition-all cursor-pointer"
              style={{
                backgroundColor: isSelected
                  ? "var(--accent-primary)"
                  : isNext
                    ? "rgba(34,211,238,0.18)"
                    : isPrev
                      ? "rgba(34,197,94,0.18)"
                      : "var(--bg-editor)",
                borderColor: isSelected
                  ? "var(--accent-primary)"
                  : isNext
                    ? "var(--accent-secondary)"
                    : isPrev
                      ? "#22C55E"
                      : "rgba(255,255,255,0.1)",
                color: isSelected ? "var(--accent-primary-ink)" : "var(--text-primary)",
                transform: isSelected ? "scale(1.06)" : "scale(1)",
              }}
            >
              {node.label}
            </button>
          );
        })}
      </div>

      <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-xl">
          <div className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-[color:var(--accent-primary)]" />
            <h4 className="text-base font-bold">{active.label}</h4>
            {upstream.length > 0 && (
              <Badge variant="success">Builds on: {upstream.join(", ")}</Badge>
            )}
            {active.next.length > 0 && (
              <Badge variant="cyan">Unlocks: {active.next.join(", ")}</Badge>
            )}
          </div>
          <p className="text-sm text-[color:var(--text-secondary)]">{active.desc}</p>
        </div>
        <Button asChild size="sm">
          <Link href={active.href}>
            Explore {active.label}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Button>
      </Card>
    </div>
  );
}
