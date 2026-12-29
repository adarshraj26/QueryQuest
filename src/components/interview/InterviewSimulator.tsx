"use client";

import * as React from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  MessageSquare,
  Play,
  RotateCcw,
  Sparkles,
  Timer,
} from "lucide-react";
import { useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ResultTable } from "@/components/sql/ResultTable";
import { diagnoseSqlMistake } from "@/lib/sql-engine/mistake-diagnoser";
import type { SqlExecutionResult } from "@/lib/sql-engine/types";
import { playSuccessChime } from "@/lib/sound-fx";

interface MockPrompt {
  id: string;
  company: string;
  role: string;
  prompt: string;
  clarifiers: Array<{ q: string; a: string }>;
  requiredHints: string[];
  checkRegex: RegExp;
  referenceSql: string;
}

const PROMPTS: MockPrompt[] = [
  {
    id: "top-3-salaries",
    company: "Stripe-Style",
    role: "Data Engineer",
    prompt:
      "Find the top 3 highest-paid employees in each department. Return department_id, name, and salary.",
    clarifiers: [
      {
        q: "How should salary ties be handled?",
        a: "Use DENSE_RANK() so tied earners share the same rank without skipping positions.",
      },
      {
        q: "Should employees with NULL department_id be excluded?",
        a: "Yes — exclude NULL departments before ranking so only real departments appear.",
      },
    ],
    requiredHints: ["DENSE_RANK", "PARTITION BY", "department_id IS NOT NULL"],
    checkRegex: /DENSE_RANK\s*\([\s\S]*PARTITION\s+BY/i,
    referenceSql: `WITH ranked AS (
  SELECT department_id, name, salary,
         DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rnk
  FROM employees
  WHERE department_id IS NOT NULL
)
SELECT department_id, name, salary
FROM ranked
WHERE rnk <= 3
ORDER BY department_id, salary DESC;`,
  },
  {
    id: "above-dept-avg",
    company: "Meta-Style",
    role: "Product Analyst",
    prompt:
      "List every employee whose salary is strictly higher than the average salary of their own department.",
    clarifiers: [
      {
        q: "Can we use a window function or correlated subquery?",
        a: "Either works! AVG(salary) OVER (PARTITION BY department_id) is clean and single-pass.",
      },
      {
        q: "Should we return employee name, salary, and department_id?",
        a: "Yes, sort highest salary first.",
      },
    ],
    requiredHints: ["AVG", "PARTITION BY", "salary >"],
    checkRegex: /AVG\s*\([\s\S]*salary/i,
    referenceSql: `WITH with_avg AS (
  SELECT name, department_id, salary,
         AVG(salary) OVER (PARTITION BY department_id) AS dept_avg
  FROM employees
  WHERE department_id IS NOT NULL
)
SELECT name, department_id, salary
FROM with_avg
WHERE salary > dept_avg
ORDER BY salary DESC;`,
  },
];

export function InterviewSimulator() {
  const { ready, execute } = useSqlEngine("postgresql", "company_hr");
  const [promptIdx, setPromptIdx] = React.useState(0);
  const [sql, setSql] = React.useState("");
  const [seconds, setSeconds] = React.useState(900);
  const [started, setStarted] = React.useState(false);
  const [revealedClarifiers, setRevealedClarifiers] = React.useState<number[]>([]);
  const [result, setResult] = React.useState<SqlExecutionResult | null>(null);
  const [scoreCard, setScoreCard] = React.useState<{
    correctness: number;
    edgeCases: number;
    readability: number;
    performance: number;
    notes: string[];
  } | null>(null);

  const active = PROMPTS[promptIdx];

  React.useEffect(() => {
    if (!started || scoreCard) return;
    const t = setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [started, scoreCard]);

  const handleEvaluate = async () => {
    if (!sql.trim()) return;
    const res = await execute(sql);
    setResult(res);
    const diags = diagnoseSqlMistake(sql, res.error?.message, "postgresql");
    const upper = sql.toUpperCase();

    const correctness = res.ok && res.rows.length > 0 && active.checkRegex.test(sql) ? 25 : res.ok ? 18 : 8;
    const edgeCases =
      upper.includes("IS NOT NULL") || upper.includes("COALESCE") || upper.includes("DENSE_RANK")
        ? 25
        : 14;
    const readability = upper.includes("WITH ") && sql.includes("\n") ? 25 : sql.includes("\n") ? 20 : 14;
    const performance = !/SELECT\s+\*/i.test(sql) && upper.includes("OVER") ? 25 : 17;

    const notes: string[] = [];
    if (diags.length > 0) notes.push(...diags.map((d) => `${d.title}: ${d.explanation}`));
    if (/SELECT\s+\*/i.test(sql)) notes.push("Avoid SELECT * in interviews — explicitly project required columns.");
    if (!upper.includes("IS NOT NULL") && active.id === "top-3-salaries") {
      notes.push("Edge case reminder: explicitly filter NULL department_id rows.");
    }
    if (notes.length === 0) {
      notes.push("Strong, production-clean query! Clear formatting, safe edge-case handling, and single-pass execution.");
    }

    setScoreCard({ correctness, edgeCases, readability, performance, notes });
    playSuccessChime();
  };

  const resetRound = (nextIdx = promptIdx) => {
    setPromptIdx(nextIdx);
    setSql("");
    setSeconds(900);
    setStarted(false);
    setRevealedClarifiers([]);
    setResult(null);
    setScoreCard(null);
  };

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");
  const totalScore = scoreCard
    ? scoreCard.correctness + scoreCard.edgeCases + scoreCard.readability + scoreCard.performance
    : 0;

  return (
    <Card className="p-5 space-y-4 bg-[#151A24] border-[#8B5CF6]/30">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="h-5 w-5 text-[#C4B5FD]" />
          <div>
            <h2 className="text-base font-bold text-white">Interactive Mock Interview Simulator</h2>
            <p className="text-xs text-[#9AA4B8]">
              Timed round with clarifying questions, live execution, and 100-point rubric grading.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {PROMPTS.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => resetRound(i)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                promptIdx === i
                  ? "border-[#8B5CF6] bg-[#8B5CF6]/20 text-white"
                  : "border-white/[0.08] bg-[#0D1117] text-[#9AA4B8]"
              }`}
            >
              {p.company}
            </button>
          ))}
          <Badge variant={seconds < 120 ? "destructive" : "cyan"} className="font-mono">
            <Timer className="h-3 w-3" /> {mins}:{secs}
          </Badge>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_1.15fr]">
        <div className="space-y-3">
          <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="default">{active.company}</Badge>
              <Badge variant="muted">{active.role}</Badge>
            </div>
            <p className="text-sm text-white leading-relaxed">{active.prompt}</p>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3.5 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#67E8F9]">
              <MessageSquare className="h-3.5 w-3.5" />
              Ask Clarifying Questions (just like a real interview)
            </div>
            {active.clarifiers.map((c, i) => {
              const open = revealedClarifiers.includes(i);
              return (
                <div key={i} className="space-y-1">
                  <button
                    type="button"
                    onClick={() =>
                      setRevealedClarifiers((prev) =>
                        prev.includes(i) ? prev : [...prev, i]
                      )
                    }
                    className="w-full text-left rounded-lg border border-white/[0.08] bg-[#151A24] px-3 py-2 text-xs text-[#E2E8F0] hover:border-[#22D3EE]/40 cursor-pointer"
                  >
                    Q: {c.q}
                  </button>
                  {open && (
                    <p className="px-3 py-1.5 text-[11.5px] text-[#86EFAC] bg-[#22C55E]/10 rounded-lg border border-[#22C55E]/25">
                      Interviewer: {c.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <textarea
            value={sql}
            onFocus={() => setStarted(true)}
            onChange={(e) => {
              setStarted(true);
              setSql(e.target.value);
            }}
            rows={8}
            placeholder="Write your PostgreSQL interview solution against the employees table..."
            spellCheck={false}
            className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 font-mono text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]"
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" onClick={handleEvaluate} disabled={!ready || !sql.trim()}>
              <Play className="h-3.5 w-3.5" />
              Run &amp; Score Interview
            </Button>
            <Button size="sm" variant="ghost" onClick={() => resetRound(promptIdx)}>
              <RotateCcw className="h-3.5 w-3.5" /> Reset Round
            </Button>
          </div>

          {scoreCard && (
            <div className="rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#86EFAC] flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" /> Rubric Score: {totalScore} / 100
                </span>
                <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono text-[11px]">
                <div className="rounded bg-[#0D1117] p-1.5">
                  <div className="text-[#9AA4B8]">Logic</div>
                  <div className="font-bold text-white">{scoreCard.correctness}/25</div>
                </div>
                <div className="rounded bg-[#0D1117] p-1.5">
                  <div className="text-[#9AA4B8]">Edges</div>
                  <div className="font-bold text-white">{scoreCard.edgeCases}/25</div>
                </div>
                <div className="rounded bg-[#0D1117] p-1.5">
                  <div className="text-[#9AA4B8]">Clarity</div>
                  <div className="font-bold text-white">{scoreCard.readability}/25</div>
                </div>
                <div className="rounded bg-[#0D1117] p-1.5">
                  <div className="text-[#9AA4B8]">Perf</div>
                  <div className="font-bold text-white">{scoreCard.performance}/25</div>
                </div>
              </div>
              <ul className="space-y-1 text-[11.5px] text-[#CBD5E1]">
                {scoreCard.notes.map((n, idx) => (
                  <li key={idx}>• {n}</li>
                ))}
              </ul>
            </div>
          )}

          {result && (
            <div className="max-h-[200px] overflow-auto rounded-xl border border-white/[0.08]">
              <ResultTable result={result} />
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
