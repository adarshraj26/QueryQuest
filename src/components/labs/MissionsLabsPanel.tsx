"use client";

import * as React from "react";
import {
  CheckCircle2,
  Flame,
  KeyRound,
  Lock,
  Play,
  ScrollText,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { getClientProvider, useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import type { SqlExecutionResult } from "@/lib/sql-engine/types";
import { ResultTable } from "@/components/sql/ResultTable";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { playErrorTone, playSuccessChime } from "@/lib/sound-fx";

const LOG_EVENTS = [
  { ts: "14:02:11", level: "INFO", ms: 12, query: "SELECT id, name FROM customers LIMIT 20;" },
  { ts: "14:02:19", level: "WARN", ms: 1840, query: "SELECT * FROM orders WHERE LOWER(status) = 'completed';" },
  { ts: "14:02:27", level: "ERROR", ms: 5002, query: "UPDATE inventory SET qty = qty - 1; -- deadlock detected on tx 912" },
  { ts: "14:02:41", level: "WARN", ms: 2910, query: "SELECT * FROM order_items JOIN orders; -- missing ON clause!" },
  { ts: "14:03:02", level: "INFO", ms: 8, query: "SELECT COUNT(*) FROM products;" },
];

export function MissionsLabsPanel({
  initialTab = "incident",
}: {
  initialTab?: "incident" | "escape" | "logs" | "cleaning";
}) {
  const [subTab, setSubTab] = React.useState(initialTab);
  const { ready } = useSqlEngine("postgresql", "company_hr");

  // Escape Room state (3 rooms)
  const [roomIdx, setRoomIdx] = React.useState(0);
  const [escSql, setEscSql] = React.useState("SELECT COUNT(*) FROM employees WHERE status = 'active';");
  const [escRes, setEscRes] = React.useState<SqlExecutionResult | null>(null);

  const escapeRooms = [
    {
      title: "Room 1 · The Active Roster Door",
      clue: "Count how many employees have `status = 'active'` to unlock Room 2.",
      check: (r: SqlExecutionResult) => Number(Object.values(r.rows[0] ?? {})[0]) === 15,
    },
    {
      title: "Room 2 · The Highest Earner Vault",
      clue: "Find the maximum `salary` in `employees` to unlock Room 3.",
      check: (r: SqlExecutionResult) => Number(Object.values(r.rows[0] ?? {})[0]) === 185000,
    },
    {
      title: "Room 3 · The Unassigned Key",
      clue: "Return the employee whose `department_id IS NULL` to escape!",
      check: (r: SqlExecutionResult) =>
        r.rows.some((row) => String(Object.values(row).join(" ")).includes("Nadia")),
    },
  ];

  // Log Investigator filter
  const [logFilter, setLogFilter] = React.useState<"ALL" | "WARN" | "ERROR">("ALL");

  // Data Cleaning Lab
  const [cleanSql, setCleanSql] = React.useState(
    `SELECT DISTINCT\n  TRIM(name) AS clean_name,\n  COALESCE(department_id, 0) AS dept_id,\n  LOWER(status) AS status\nFROM employees\nORDER BY clean_name;`
  );
  const [cleanRes, setCleanRes] = React.useState<SqlExecutionResult | null>(null);

  const handleEscapeTry = async () => {
    if (!ready) return;
    const provider = getClientProvider("postgresql");
    const r = await provider.executeQuery(escSql);
    setEscRes(r);
    if (r.ok && escapeRooms[roomIdx].check(r)) {
      playSuccessChime();
      toast.success(`Unlocked ${escapeRooms[roomIdx].title}!`);
      if (roomIdx < escapeRooms.length - 1) setRoomIdx(roomIdx + 1);
    } else {
      playErrorTone();
      toast.error("The lock didn't budge — check your query!");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {([
          { id: "incident", label: "Production Incident", icon: Flame },
          { id: "escape", label: "Escape Room", icon: KeyRound },
          { id: "logs", label: "Log Investigator", icon: ScrollText },
          { id: "cleaning", label: "Data Cleaning Lab", icon: Sparkles },
        ] as const).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                subTab === t.id
                  ? "border-[#F59E0B] bg-[#F59E0B]/15 text-[#FDE68A]"
                  : "border-white/[0.08] bg-[#151A24] text-[#9AA4B8] hover:text-white"
              }`}
            >
              <Icon className="h-3.5 w-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {subTab === "incident" && (
        <Card className="p-5 space-y-3 bg-[#151A24] border-[#F43F5E]/35">
          <div className="flex items-center justify-between">
            <Badge variant="destructive">SEV-1 · Revenue Spike Alert</Badge>
            <span className="font-mono text-xs text-[#9AA4B8]">On-Call Simulation</span>
          </div>
          <h3 className="text-base font-bold text-white">
            Incident: Executive Dashboard Reports Doubled Revenue!
          </h3>
          <p className="text-xs text-[#CBD5E1] leading-relaxed">
            Right after the morning deploy, someone joined `orders` directly to `order_items` and ran `SUM(orders.total_amount)`. Because each order has 3 items, every order total got counted <strong>3×</strong>!
          </p>
          <div className="rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-3 text-xs text-[#86EFAC]">
            <strong>Root Fix:</strong> Either sum `order_items.quantity * order_items.unit_price` (the item grain), OR aggregate `orders.total_amount` before joining `order_items`!
          </div>
        </Card>
      )}

      {subTab === "escape" && (
        <Card className="p-5 space-y-4 bg-[#151A24] border-[#8B5CF6]/35">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-[#FBBF24]" />
              {escapeRooms[roomIdx].title}
            </h3>
            <div className="flex gap-1.5">
              {escapeRooms.map((rm, i) => (
                <Badge key={rm.title} variant={i < roomIdx ? "success" : i === roomIdx ? "warning" : "muted"}>
                  {i < roomIdx ? <CheckCircle2 className="h-3 w-3" /> : <Lock className="h-3 w-3" />} R{i + 1}
                </Badge>
              ))}
            </div>
          </div>
          <p className="text-xs text-[#CBD5E1]">{escapeRooms[roomIdx].clue}</p>
          <textarea
            value={escSql}
            onChange={(e) => setEscSql(e.target.value)}
            rows={4}
            spellCheck={false}
            className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 font-mono text-xs text-white"
          />
          <Button size="sm" onClick={handleEscapeTry} disabled={!ready}>
            <KeyRound className="h-3.5 w-3.5" /> Test Key Query
          </Button>
          <div className="max-h-[180px] overflow-auto rounded-xl border border-white/[0.08]">
            <ResultTable result={escRes} />
          </div>
        </Card>
      )}

      {subTab === "logs" && (
        <Card className="p-5 space-y-3 bg-[#151A24]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-white">SQL Slow-Query &amp; Incident Logs</h3>
            <div className="flex gap-1.5">
              {(["ALL", "WARN", "ERROR"] as const).map((lvl) => (
                <Button
                  key={lvl}
                  size="sm"
                  variant={logFilter === lvl ? "default" : "outline"}
                  onClick={() => setLogFilter(lvl)}
                >
                  {lvl}
                </Button>
              ))}
            </div>
          </div>
          <div className="space-y-2 font-mono text-xs">
            {LOG_EVENTS.filter((e) => logFilter === "ALL" || e.level === logFilter).map((ev, i) => (
              <div
                key={i}
                className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3 flex flex-wrap items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Badge variant={ev.level === "ERROR" ? "destructive" : ev.level === "WARN" ? "warning" : "success"}>
                    {ev.level}
                  </Badge>
                  <span className="text-[#687389]">{ev.ts}</span>
                  <span className="text-[#E2E8F0] truncate">{ev.query}</span>
                </div>
                <span className={ev.ms >= 1000 ? "text-[#FB7185] font-bold" : "text-[#4ADE80]"}>
                  {ev.ms} ms
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {subTab === "cleaning" && (
        <Card className="p-5 space-y-3 bg-[#151A24]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">Data Cleaning Lab</h3>
              <p className="text-xs text-[#9AA4B8]">
                Normalize whitespace, handle NULL departments with `COALESCE`, standardize casing with `LOWER`, and deduplicate with `DISTINCT`.
              </p>
            </div>
            <Button
              size="sm"
              onClick={async () => {
                if (!ready) return;
                const provider = getClientProvider("postgresql");
                setCleanRes(await provider.executeQuery(cleanSql));
              }}
            >
              <Play className="h-3.5 w-3.5" /> Clean Dataset
            </Button>
          </div>
          <textarea
            value={cleanSql}
            onChange={(e) => setCleanSql(e.target.value)}
            rows={5}
            spellCheck={false}
            className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 font-mono text-xs text-white"
          />
          <div className="max-h-[220px] overflow-auto rounded-xl border border-white/[0.08]">
            <ResultTable result={cleanRes} />
          </div>
        </Card>
      )}
    </div>
  );
}
