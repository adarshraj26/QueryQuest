"use client";

import * as React from "react";
import { Bug, CheckCircle2, MessageSquareWarning, Play, Trophy } from "lucide-react";
import { toast } from "sonner";
import { getClientProvider, useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import { ResultTable } from "@/components/sql/ResultTable";
import type { SqlExecutionResult } from "@/lib/sql-engine/types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { playErrorTone, playSuccessChime } from "@/lib/sound-fx";

interface BugTicket {
  id: string;
  title: string;
  reporter: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM";
  bountyXp: number;
  datasetSlug: string;
  slackMessage: string;
  brokenSql: string;
  hint: string;
  referenceSql: string;
}

const BUG_TICKETS: BugTicket[] = [
  {
    id: "bug-null-eq",
    title: "Unassigned employees dashboard returns 0 rows!",
    reporter: "@priya-hr",
    severity: "HIGH",
    bountyXp: 50,
    datasetSlug: "company_hr",
    slackMessage:
      "Hey! HR says there's definitely an employee with no department assigned, yet our alert query always returns EMPTY. Can you patch it?",
    brokenSql: `SELECT name, department_id\nFROM employees\nWHERE department_id = NULL;`,
    hint: "In SQL, `= NULL` always evaluates to UNKNOWN. Use `IS NULL`.",
    referenceSql: `SELECT name, department_id\nFROM employees\nWHERE department_id IS NULL;`,
  },
  {
    id: "bug-agg-where",
    title: "Finance report crashes with aggregate error",
    reporter: "@marcus-bi",
    severity: "CRITICAL",
    bountyXp: 75,
    datasetSlug: "company_hr",
    slackMessage:
      "Urgent: weekly board report is crashing! We just want departments whose average salary exceeds $95,000.",
    brokenSql: `SELECT department_id, ROUND(AVG(salary)) AS avg_sal\nFROM employees\nWHERE AVG(salary) > 95000\nGROUP BY department_id;`,
    hint: "Aggregate filters belong in `HAVING`, placed AFTER `GROUP BY`.",
    referenceSql: `SELECT department_id, ROUND(AVG(salary)) AS avg_sal\nFROM employees\nGROUP BY department_id\nHAVING AVG(salary) > 95000;`,
  },
  {
    id: "bug-left-join-filter",
    title: "LEFT JOIN silently dropping unassigned employees",
    reporter: "@elena-ops",
    severity: "HIGH",
    bountyXp: 100,
    datasetSlug: "company_hr",
    slackMessage:
      "We used LEFT JOIN so employees without a department still show up, but adding the `d.name` filter wiped them out!",
    brokenSql: `SELECT e.name, d.name AS department\nFROM employees e\nLEFT JOIN departments d ON e.department_id = d.id\nWHERE d.name = 'Engineering';`,
    hint: "Move `d.name = 'Engineering'` from `WHERE` into the `LEFT JOIN ... ON` condition so unmatched employees stay visible with NULL!",
    referenceSql: `SELECT e.name, d.name AS department\nFROM employees e\nLEFT JOIN departments d\n  ON e.department_id = d.id AND d.name = 'Engineering';`,
  },
];

export function BugBountyClient() {
  const [idx, setIdx] = React.useState(0);
  const ticket = BUG_TICKETS[idx];
  const { ready, setDatasetSlug } = useSqlEngine("postgresql", ticket.datasetSlug);

  const [sql, setSql] = React.useState(ticket.brokenSql);
  const [result, setResult] = React.useState<SqlExecutionResult | null>(null);
  const [showHint, setShowHint] = React.useState(false);
  const [claimedIds, setClaimedIds] = React.useState<string[]>([]);
  const [checking, setChecking] = React.useState(false);

  const switchTicket = (nextIdx: number) => {
    const t = BUG_TICKETS[nextIdx];
    setIdx(nextIdx);
    setDatasetSlug(t.datasetSlug);
    setSql(t.brokenSql);
    setResult(null);
    setShowHint(false);
  };

  const handleVerifyPatch = async () => {
    if (!ready) return;
    setChecking(true);
    try {
      const provider = getClientProvider("postgresql");
      const [userRes, refRes] = await Promise.all([
        provider.executeQuery(sql),
        provider.executeQuery(ticket.referenceSql),
      ]);
      setResult(userRes);
      if (!userRes.ok) {
        playErrorTone();
        toast.error(userRes.error?.message || "Query still throws an error.");
        return;
      }
      const norm = (r: SqlExecutionResult) =>
        JSON.stringify(
          r.rows.map((row) => Object.values(row).map((v) => String(v ?? "NULL"))).sort()
        );
      if (norm(userRes) === norm(refRes)) {
        playSuccessChime();
        setClaimedIds((prev) => (prev.includes(ticket.id) ? prev : [...prev, ticket.id]));
        toast.success(`Bounty Claimed! Bug patched (+${ticket.bountyXp} XP)!`);
      } else {
        playErrorTone();
        toast.error("Output doesn't match the expected production fix yet.");
      }
    } finally {
      setChecking(false);
    }
  };

  const totalBounty = BUG_TICKETS.filter((t) => claimedIds.includes(t.id)).reduce(
    (s, t) => s + t.bountyXp,
    0
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Bug className="h-5 w-5 text-[#F43F5E]" />
            SQL Bug Bounty Board
          </h1>
          <p className="text-sm text-[#9AA4B8]">
            Diagnose broken production queries from Slack-style incident reports and ship verified fixes.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 px-3.5 py-2 text-xs font-mono text-[#86EFAC]">
          <Trophy className="h-4 w-4 text-[#FBBF24]" />
          Claimed: {claimedIds.length}/{BUG_TICKETS.length} · <strong>{totalBounty} XP</strong>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {BUG_TICKETS.map((t, i) => {
          const solved = claimedIds.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => switchTicket(i)}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                idx === i
                  ? "border-[#F43F5E] bg-[#F43F5E]/15 text-white"
                  : "border-white/[0.08] bg-[#151A24] text-[#9AA4B8] hover:text-white"
              }`}
            >
              {solved && <CheckCircle2 className="h-3.5 w-3.5 text-[#4ADE80]" />}
              <span>{t.title}</span>
              <Badge variant="muted" className="text-[10px]">+{t.bountyXp}</Badge>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <Card className="p-5 space-y-4 bg-[#151A24] border-[#F43F5E]/30">
          <div className="flex items-center justify-between">
            <Badge variant={ticket.severity === "CRITICAL" ? "destructive" : "warning"}>
              {ticket.severity}
            </Badge>
            <span className="font-mono text-xs text-[#FBBF24]">Bounty: +{ticket.bountyXp} XP</span>
          </div>

          <h2 className="text-base font-bold text-white">{ticket.title}</h2>

          <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3.5 space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#67E8F9]">
              <MessageSquareWarning className="h-3.5 w-3.5" />
              {ticket.reporter} · #sql-incidents
            </div>
            <p className="text-xs text-[#E2E8F0] leading-relaxed">{ticket.slackMessage}</p>
          </div>

          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => setShowHint((v) => !v)}>
              {showHint ? "Hide Hint" : "Reveal Hint"}
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setSql(ticket.brokenSql)}>
              Reset Broken SQL
            </Button>
          </div>

          {showHint && (
            <div className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3 text-xs text-[#FDE68A]">
              {ticket.hint}
            </div>
          )}
        </Card>

        <Card className="p-4 space-y-3 bg-[#151A24]">
          <textarea
            value={sql}
            onChange={(e) => setSql(e.target.value)}
            rows={7}
            spellCheck={false}
            className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 font-mono text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#22D3EE]"
          />
          <Button size="sm" onClick={handleVerifyPatch} disabled={!ready || checking}>
            <Play className="h-3.5 w-3.5" />
            {checking ? "Verifying Patch..." : "Test & Claim Bounty"}
          </Button>
          <div className="max-h-[240px] overflow-auto rounded-xl border border-white/[0.08]">
            <ResultTable result={result} />
          </div>
        </Card>
      </div>
    </div>
  );
}
