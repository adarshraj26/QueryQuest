"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Circle,
  Clock,
  Lightbulb,
  Play,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  ALL_INTERVIEW_COMPANIES,
  COMPANY_BADGE_COLORS,
  COMPANY_INTERVIEW_QUESTIONS,
  type CompanyInterviewQuestion,
  type InterviewCompany,
  type InterviewDifficulty,
} from "@/data/company-interviews";
import { getClientProvider, useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import type { SqlExecutionResult } from "@/lib/sql-engine/types";
import { EngineSelector } from "@/components/sql/EngineSelector";
import { ResultTable } from "@/components/sql/ResultTable";
import { SqlCodeBlock } from "@/components/sql/SqlCodeBlock";
import { RichSqlText } from "@/components/ui/RichSqlText";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/primitives";
import { playErrorTone, playSuccessChime } from "@/lib/sound-fx";

const SOLVED_KEY = "queryquest_company_interviews_solved_v1";

function normalizeResult(res: SqlExecutionResult): string {
  return JSON.stringify(
    res.rows.map((r) =>
      Object.values(r).map((v) => {
        if (v === null || v === undefined) return "NULL";
        const num = Number(v);
        if (typeof v !== "boolean" && v !== "" && Number.isFinite(num)) {
          return num.toFixed(2);
        }
        return String(v).trim().toLowerCase();
      })
    ).sort()
  );
}

function LiveCompanySolverModal({
  question,
  solved,
  onSolved,
  onClose,
}: {
  question: CompanyInterviewQuestion;
  solved: boolean;
  onSolved: (id: string) => void;
  onClose: () => void;
}) {
  const {
    engine,
    setEngine,
    ready,
    initError,
    engineVersion,
    tables,
  } = useSqlEngine("postgresql", question.datasetSlug);

  const [sql, setSql] = React.useState("");
  const [result, setResult] = React.useState<SqlExecutionResult | null>(null);
  const [expected, setExpected] = React.useState<SqlExecutionResult | null>(null);
  const [running, setRunning] = React.useState(false);
  const [hintsShown, setHintsShown] = React.useState(0);
  const [showSolution, setShowSolution] = React.useState(false);
  const [statusMsg, setStatusMsg] = React.useState<{ ok: boolean; text: string } | null>(null);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const refSql = engine === "mysql" ? question.solutionSqlMysql : question.solutionSqlPg;

  const handleRun = async () => {
    if (!ready || !sql.trim()) return;
    setRunning(true);
    setStatusMsg(null);
    try {
      const provider = getClientProvider(engine);
      const userRes = await provider.executeQuery(sql);
      setResult(userRes);
      if (!userRes.ok) {
        playErrorTone();
      }
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!ready || !sql.trim()) return;
    setRunning(true);
    try {
      const provider = getClientProvider(engine);
      const [userRes, refRes] = await Promise.all([
        provider.executeQuery(sql),
        provider.executeQuery(refSql),
      ]);
      setResult(userRes);
      setExpected(refRes);
      if (!userRes.ok) {
        playErrorTone();
        setStatusMsg({
          ok: false,
          text: userRes.error?.message || "SQL syntax error — fix and resubmit.",
        });
        return;
      }
      if (normalizeResult(userRes) === normalizeResult(refRes)) {
        playSuccessChime();
        onSolved(question.id);
        setStatusMsg({
          ok: true,
          text: `Accepted! Output matches ${question.company}'s expected result (${userRes.rows.length} rows).`,
        });
        toast.success(`Solved ${question.company}: ${question.title}!`);
      } else {
        playErrorTone();
        setStatusMsg({
          ok: false,
          text: `Wrong output: got ${userRes.rows.length} row(s), expected ${refRes.rows.length} row(s). Check column values, filters, or grouping.`,
        });
      }
    } finally {
      setRunning(false);
    }
  };

  const brand = COMPANY_BADGE_COLORS[question.company];

  const node = (
    <div className="fixed inset-0 z-[9999] flex flex-col bg-[#0B0D12] text-[#F3F5F9]">
      {/* Modal Header */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b bg-[#10131B] px-5 py-3 shrink-0"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span
            className="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-bold"
            style={{ backgroundColor: brand.bg, borderColor: brand.border, color: brand.text }}
          >
            <Building2 className="h-3 w-3" />
            {question.company}
          </span>
          <Badge
            variant={
              question.difficulty === "Hard"
                ? "destructive"
                : question.difficulty === "Medium"
                ? "warning"
                : "success"
            }
          >
            {question.difficulty}
          </Badge>
          <h2 className="text-sm sm:text-base font-bold text-white truncate">
            {question.title}
          </h2>
          {solved && (
            <Badge variant="success">
              <CheckCircle2 className="h-3 w-3" /> Solved
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <EngineSelector
            engine={engine}
            onChange={(e) => {
              setEngine(e);
              setResult(null);
              setStatusMsg(null);
            }}
            version={engineVersion}
            error={initError}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close solver"
            className="rounded-lg border border-white/[0.1] bg-[#151A24] p-1.5 text-[#9AA4B8] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Main Split Solver */}
      <div className="grid flex-1 min-h-0 lg:grid-cols-[440px_1fr] overflow-hidden">
        {/* Left: Prompt, Tables, Hints, Solution */}
        <div
          className="overflow-y-auto border-b lg:border-b-0 lg:border-r bg-[#10131B] p-5 space-y-4"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#9AA4B8]">
            <Badge variant="cyan">{question.topic}</Badge>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" /> ~{question.estimatedMinutes} min
            </span>
            <span className="font-mono text-[11px]">DB: {question.datasetSlug}</span>
          </div>

          <RichSqlText text={question.prompt} className="text-sm text-[#E2E8F0] leading-relaxed" />

          <div className="rounded-xl border border-white/[0.08] bg-[#151A24] p-3 space-y-1.5">
            <p className="text-[10.5px] font-mono uppercase tracking-wider text-[#9AA4B8]">
              Expected Output Columns
            </p>
            <div className="flex flex-wrap gap-1.5">
              {question.expectedColumns.map((col) => (
                <code
                  key={col}
                  className="rounded bg-[#0D1117] px-2 py-0.5 font-mono text-[11px] text-[#67E8F9] border border-white/[0.08]"
                >
                  {col}
                </code>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#151A24] p-3 space-y-2">
            <p className="text-[10.5px] font-mono uppercase tracking-wider text-[#9AA4B8]">
              Live Schema ({tables.length} tables)
            </p>
            <div className="space-y-1.5 max-h-[180px] overflow-y-auto text-[11px] font-mono">
              {tables.map((t) => (
                <div key={t.name} className="rounded-lg bg-[#0D1117] px-2.5 py-1.5">
                  <span className="font-bold text-[#C4B5FD]">{t.name}</span>
                  <span className="text-[#687389]">
                    ({t.columns.map((c) => c.name).join(", ")})
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Hints & Solution */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {hintsShown < question.hints.length && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setHintsShown((n) => n + 1)}
                >
                  <Lightbulb className="h-3.5 w-3.5 text-[#FBBF24]" />
                  Hint ({hintsShown}/{question.hints.length})
                </Button>
              )}
              <Button
                size="sm"
                variant="secondary"
                onClick={() => setShowSolution((s) => !s)}
              >
                <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
                {showSolution ? "Hide Solution" : "View Solution"}
              </Button>
            </div>

            {question.hints.slice(0, hintsShown).map((h, i) => (
              <div
                key={i}
                className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3 text-xs text-[#FDE68A]"
              >
                <RichSqlText text={`**Hint ${i + 1}:** ${h}`} />
              </div>
            ))}

            {showSolution && (
              <div className="rounded-xl border border-[#22C55E]/30 bg-[#22C55E]/10 p-3 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#86EFAC]">
                  Official {engine === "mysql" ? "MySQL 8.0" : "PostgreSQL"} Solution
                </p>
                <SqlCodeBlock sql={refSql} language={engine} />
                <p className="text-xs text-[#CBD5E1] leading-relaxed">
                  <strong className="text-[#86EFAC]">Interview Takeaway:</strong> {question.takeaway}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: SQL Editor + Live Results */}
        <div className="flex flex-col min-h-0 p-4 gap-3 bg-[#0B0D12]">
          <div className="flex flex-wrap items-center justify-between gap-2 shrink-0">
            <span className="text-xs font-mono text-[#9AA4B8]">
              Write your {engine === "mysql" ? "MySQL 8.0" : "PostgreSQL"} solution:
            </span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={handleRun} disabled={!ready || running}>
                <Play className="h-3.5 w-3.5" />
                Run
              </Button>
              <Button size="sm" onClick={handleSubmit} disabled={!ready || running}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                {running ? "Checking..." : "Submit Answer"}
              </Button>
            </div>
          </div>

          <textarea
            value={sql}
            onChange={(e) => setSql(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
                e.preventDefault();
                void handleRun();
              }
            }}
            rows={10}
            spellCheck={false}
            placeholder="SELECT ..."
            className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-4 font-mono text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#8B5CF6] shrink-0"
          />

          {statusMsg && (
            <div
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold shrink-0 ${
                statusMsg.ok
                  ? "border-[#22C55E]/40 bg-[#22C55E]/10 text-[#86EFAC]"
                  : "border-[#F43F5E]/40 bg-[#F43F5E]/10 text-[#FDA4AF]"
              }`}
            >
              {statusMsg.text}
            </div>
          )}

          <div className="grid flex-1 min-h-0 gap-3 lg:grid-cols-2 overflow-hidden">
            <div className="flex flex-col rounded-xl border border-white/[0.08] overflow-hidden min-h-0">
              <div className="border-b border-white/[0.08] bg-[#151A24] px-3 py-1.5 text-[11px] font-semibold text-[#CBD5E1]">
                Your Output
              </div>
              <div className="flex-1 overflow-auto">
                <ResultTable result={result} />
              </div>
            </div>
            <div className="flex flex-col rounded-xl border border-white/[0.08] overflow-hidden min-h-0">
              <div className="border-b border-white/[0.08] bg-[#151A24] px-3 py-1.5 text-[11px] font-semibold text-[#86EFAC]">
                Expected Output {expected ? `(${expected.rows.length} rows)` : "(Submit to compare)"}
              </div>
              <div className="flex-1 overflow-auto">
                <ResultTable result={expected} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(node, document.body) : node;
}

export function CompanyInterviewBank() {
  const [company, setCompany] = React.useState<"ALL" | InterviewCompany>("ALL");
  const [difficulty, setDifficulty] = React.useState<"ALL" | InterviewDifficulty>("ALL");
  const [topic, setTopic] = React.useState<string>("ALL");
  const [status, setStatus] = React.useState<"ALL" | "SOLVED" | "UNSOLVED">("ALL");
  const [query, setQuery] = React.useState("");
  const [solvedIds, setSolvedIds] = React.useState<string[]>([]);
  const [activeQ, setActiveQ] = React.useState<CompanyInterviewQuestion | null>(null);

  React.useEffect(() => {
    const id = requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(SOLVED_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setSolvedIds(parsed);
        }
      } catch {
        // Ignore
      }
    });
    return () => cancelAnimationFrame(id);
  }, []);

  const markSolved = (id: string) => {
    setSolvedIds((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        window.localStorage.setItem(SOLVED_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
      return next;
    });
  };

  const topics = Array.from(new Set(COMPANY_INTERVIEW_QUESTIONS.map((q) => q.topic)));
  const total = COMPANY_INTERVIEW_QUESTIONS.length;
  const solvedCount = COMPANY_INTERVIEW_QUESTIONS.filter((q) =>
    solvedIds.includes(q.id)
  ).length;
  const pct = total > 0 ? Math.round((solvedCount / total) * 100) : 0;

  const filtered = COMPANY_INTERVIEW_QUESTIONS.filter((q) => {
    if (company !== "ALL" && q.company !== company) return false;
    if (difficulty !== "ALL" && q.difficulty !== difficulty) return false;
    if (topic !== "ALL" && q.topic !== topic) return false;
    const isSolved = solvedIds.includes(q.id);
    if (status === "SOLVED" && !isSolved) return false;
    if (status === "UNSOLVED" && isSolved) return false;
    const s = query.trim().toLowerCase();
    if (
      s &&
      !q.title.toLowerCase().includes(s) &&
      !q.company.toLowerCase().includes(s) &&
      !q.topic.toLowerCase().includes(s)
    ) {
      return false;
    }
    return true;
  });

  return (
    <Card className="p-5 space-y-5 bg-[#151A24] border-[#22D3EE]/25">
      {/* Header + Progress Meter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Badge variant="cyan">Company-Wise Bank</Badge>
            <span className="text-[11px] text-[#9AA4B8] font-mono">
              Inspired by top tech SQL loops
            </span>
          </div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[#22D3EE]" />
            Real-World Company SQL Interview Questions
          </h2>
          <p className="text-xs text-[#9AA4B8]">
            Filter by company, difficulty, or topic — click any question to run real PostgreSQL &amp; MySQL 8.0 queries with live auto-grading.
          </p>
        </div>

        <div className="w-full lg:w-64 rounded-xl border border-white/[0.08] bg-[#0D1117] p-3 space-y-2 shrink-0">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">Progress</span>
            <span className="font-mono text-[#67E8F9]">
              {solvedCount} / {total} ({pct}%)
            </span>
          </div>
          <Progress value={pct} />
        </div>
      </div>

      {/* Company Filter Pills */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCompany("ALL")}
          className={`rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition-colors ${
            company === "ALL"
              ? "border-[#8B5CF6] bg-[#8B5CF6] text-white"
              : "border-white/[0.08] bg-[#0D1117] text-[#CBD5E1] hover:text-white"
          }`}
        >
          All Companies ({total})
        </button>
        {ALL_INTERVIEW_COMPANIES.map((c) => {
          const count = COMPANY_INTERVIEW_QUESTIONS.filter((q) => q.company === c).length;
          const brand = COMPANY_BADGE_COLORS[c];
          const active = company === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setCompany(c)}
              className="rounded-full border px-3 py-1 text-xs font-semibold cursor-pointer transition-all"
              style={{
                backgroundColor: active ? brand.bg : "var(--bg-editor)",
                borderColor: active ? brand.text : "var(--border-subtle)",
                color: active ? brand.text : "var(--text-secondary)",
              }}
            >
              {c} <span className="opacity-70 font-mono">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Search + Difficulty + Topic + Status Controls */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#687389]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search company, question title, or topic..."
            className="w-full rounded-lg border border-white/[0.1] bg-[#0D1117] py-1.5 pl-8 pr-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#22D3EE]"
          />
        </div>

        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as "ALL" | InterviewDifficulty)}
          className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-2.5 py-1.5 text-xs text-[#CBD5E1]"
        >
          <option value="ALL">All Difficulties</option>
          <option value="Easy">Easy</option>
          <option value="Medium">Medium</option>
          <option value="Hard">Hard</option>
        </select>

        <select
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-2.5 py-1.5 text-xs text-[#CBD5E1]"
        >
          <option value="ALL">All Topics</option>
          {topics.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as "ALL" | "SOLVED" | "UNSOLVED")}
          className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-2.5 py-1.5 text-xs text-[#CBD5E1]"
        >
          <option value="ALL">All Status</option>
          <option value="SOLVED">Solved</option>
          <option value="UNSOLVED">Unsolved</option>
        </select>
      </div>

      {/* DataLemur-style Clean Interview Question Table */}
      <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#0D1117]">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-white/[0.08] bg-[#10131B] text-[10.5px] uppercase tracking-wider text-[#9AA4B8]">
              <th className="px-3.5 py-2.5 w-14">Status</th>
              <th className="px-3.5 py-2.5">Question</th>
              <th className="px-3.5 py-2.5">Company</th>
              <th className="px-3.5 py-2.5">Topic</th>
              <th className="px-3.5 py-2.5">Difficulty</th>
              <th className="px-3.5 py-2.5">Dataset</th>
              <th className="px-3.5 py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            <AnimatePresence initial={false}>
              {filtered.map((q) => {
                const isSolved = solvedIds.includes(q.id);
                const brand = COMPANY_BADGE_COLORS[q.company];
                return (
                  <motion.tr
                    key={q.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setActiveQ(q)}
                    className="hover:bg-white/[0.03] cursor-pointer transition-colors"
                  >
                    <td className="px-3.5 py-3">
                      {isSolved ? (
                        <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />
                      ) : (
                        <Circle className="h-4 w-4 text-[#687389]" />
                      )}
                    </td>
                    <td className="px-3.5 py-3 font-semibold text-white">
                      {q.title}
                    </td>
                    <td className="px-3.5 py-3">
                      <span
                        className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: brand.bg,
                          borderColor: brand.border,
                          color: brand.text,
                        }}
                      >
                        {q.company}
                      </span>
                    </td>
                    <td className="px-3.5 py-3 text-[#CBD5E1] whitespace-nowrap">
                      {q.topic}
                    </td>
                    <td className="px-3.5 py-3">
                      <Badge
                        variant={
                          q.difficulty === "Hard"
                            ? "destructive"
                            : q.difficulty === "Medium"
                            ? "warning"
                            : "success"
                        }
                      >
                        {q.difficulty}
                      </Badge>
                    </td>
                    <td className="px-3.5 py-3 font-mono text-[11px] text-[#9AA4B8]">
                      {q.datasetSlug}
                    </td>
                    <td className="px-3.5 py-3 text-right">
                      <Button
                        size="sm"
                        variant={isSolved ? "outline" : "secondary"}
                        className="h-7 px-2.5 text-[11px]"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveQ(q);
                        }}
                      >
                        {isSolved ? "Review" : "Solve"}
                        <ArrowRight className="h-3 w-3" />
                      </Button>
                    </td>
                  </motion.tr>
                );
              })}
            </AnimatePresence>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center text-[#9AA4B8]">
                  No company questions match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {activeQ && (
        <LiveCompanySolverModal
          question={activeQ}
          solved={solvedIds.includes(activeQ.id)}
          onSolved={markSolved}
          onClose={() => setActiveQ(null)}
        />
      )}
    </Card>
  );
}
