"use client";

import * as React from "react";
import Link from "next/link";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Circle,
  Copy,
  Database,
  FileText,
  Layers,
  ListOrdered,
  Play,
  Search,
  Sparkles,
  Trophy,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  COMMAND_SECTIONS,
  type CommandSectionId,
} from "@/lib/top-sql-100";
import { useTheme } from "@/components/theme/ThemeProvider";
import { SqlCodeBlock } from "@/components/sql/SqlCodeBlock";
import { RichSqlText } from "@/components/ui/RichSqlText";
import { MagneticButton, RollingOdometer } from "@/components/vfx/GameFeelVfx";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export interface TopSql100Question {
  id: string;
  orderNumber: number;
  slug: string;
  title: string;
  description: string;
  difficulty: "EASY" | "MEDIUM" | "HARD" | "EXPERT";
  questionType: string;
  supportedEngines: "BOTH" | "POSTGRESQL" | "MYSQL";
  topicTags: string[];
  sectionId: CommandSectionId;
  datasetName: string;
  xpReward: number;
  estimatedMinutes: number;
  solutionSqlPg: string | null;
  solutionSqlMysql: string | null;
  explanationMd: string;
  alternativeApproaches: Array<{ title: string; sql: string; notes: string }>;
  hints: string[];
  solved: boolean;
  pgSolved: boolean;
  mysqlSolved: boolean;
}

const DIFF_META: Record<
  TopSql100Question["difficulty"],
  { label: string; darkClass: string; lightClass: string; bar: string }
> = {
  EASY: {
    label: "Easy",
    darkClass: "text-emerald-400",
    lightClass: "text-emerald-600",
    bar: "#22C55E",
  },
  MEDIUM: {
    label: "Medium",
    darkClass: "text-amber-400",
    lightClass: "text-amber-600",
    bar: "#F59E0B",
  },
  HARD: {
    label: "Hard",
    darkClass: "text-rose-400",
    lightClass: "text-rose-600",
    bar: "#F43F5E",
  },
  EXPERT: {
    label: "Expert",
    darkClass: "text-violet-400",
    lightClass: "text-violet-600",
    bar: "#8B5CF6",
  },
};

function SolutionPeekModal({
  question,
  onClose,
}: {
  question: TopSql100Question;
  onClose: () => void;
}) {
  const { theme } = useTheme();
  const isLight = theme.mode === "light";
  const [dialect, setDialect] = React.useState<"pg" | "mysql">("pg");

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const activeSql =
    dialect === "pg"
      ? question.solutionSqlPg || question.solutionSqlMysql || ""
      : question.solutionSqlMysql || question.solutionSqlPg || "";

  const handleCopy = async () => {
    if (!activeSql) return;
    await navigator.clipboard.writeText(activeSql);
    toast.success("Copied reference SQL!");
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-2xl max-h-[86vh] flex flex-col rounded-2xl overflow-hidden shadow-2xl"
          style={{
            backgroundColor: "var(--bg-card)",
            border: isLight
              ? "1px solid rgba(15,23,42,0.14)"
              : "1px solid color-mix(in srgb, var(--text-primary) 14%, transparent)",
            color: "var(--text-primary)",
          }}
        >
          {/* Header */}
          <div
            className="flex items-start justify-between gap-4 px-5 py-4"
            style={{
              borderBottom: isLight
                ? "1px solid rgba(15,23,42,0.1)"
                : "1px solid color-mix(in srgb, var(--text-primary) 10%, transparent)",
            }}
          >
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md"
                  style={{
                    backgroundColor: "color-mix(in srgb, var(--accent-primary) 16%, transparent)",
                    color: "var(--accent-primary)",
                  }}
                >
                  #{String(question.orderNumber).padStart(2, "0")}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    isLight
                      ? DIFF_META[question.difficulty].lightClass
                      : DIFF_META[question.difficulty].darkClass
                  }`}
                >
                  {DIFF_META[question.difficulty].label}
                </span>
                <span className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                  · {question.datasetName} · +{question.xpReward} XP
                </span>
              </div>
              <h3 className="text-lg font-bold truncate">{question.title}</h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close solution modal"
              className="rounded-lg p-1.5 opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
              style={{ color: "var(--text-secondary)" }}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          <div className="overflow-y-auto px-5 py-4 space-y-5 flex-1">
            <div className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              <RichSqlText text={question.description} />
            </div>

            {/* Dialect toggle + Reference SQL */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Editorial Solution
                </span>
                <div className="flex items-center gap-2">
                  <div
                    className="inline-flex rounded-lg p-0.5 text-[11px] font-semibold"
                    style={{
                      backgroundColor: "var(--bg-editor)",
                      border: isLight
                        ? "1px solid rgba(15,23,42,0.1)"
                        : "1px solid rgba(255,255,255,0.08)",
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => setDialect("pg")}
                      className="px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                      style={{
                        backgroundColor:
                          dialect === "pg"
                            ? "color-mix(in srgb, var(--accent-secondary) 22%, transparent)"
                            : "transparent",
                        color:
                          dialect === "pg"
                            ? "var(--accent-secondary)"
                            : "var(--text-muted)",
                      }}
                    >
                      PostgreSQL
                    </button>
                    <button
                      type="button"
                      onClick={() => setDialect("mysql")}
                      className="px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                      style={{
                        backgroundColor:
                          dialect === "mysql"
                            ? "color-mix(in srgb, var(--accent-primary) 22%, transparent)"
                            : "transparent",
                        color:
                          dialect === "mysql"
                            ? "var(--accent-primary)"
                            : "var(--text-muted)",
                      }}
                    >
                      MySQL 8.0
                    </button>
                  </div>
                  <Button size="sm" variant="outline" onClick={handleCopy}>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </Button>
                </div>
              </div>
              {activeSql ? (
                <SqlCodeBlock
                  sql={activeSql}
                  language={dialect === "pg" ? "postgresql" : "mysql"}
                />
              ) : (
                <p className="text-xs italic" style={{ color: "var(--text-muted)" }}>
                  Open in the SQL IDE to inspect this problem&apos;s interactive schema.
                </p>
              )}
            </div>

            {/* Explanation */}
            <div
              className="rounded-xl p-3.5 space-y-1.5"
              style={{
                backgroundColor: isLight
                  ? "rgba(15,23,42,0.035)"
                  : "color-mix(in srgb, var(--bg-editor) 85%, transparent)",
                border: isLight
                  ? "1px solid rgba(15,23,42,0.08)"
                  : "1px solid rgba(255,255,255,0.07)",
              }}
            >
              <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
                Why It Works
              </p>
              <div className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                <RichSqlText text={question.explanationMd} />
              </div>
            </div>

            {/* Alternative Approaches */}
            {question.alternativeApproaches.length > 0 && (
              <div className="space-y-2.5">
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "var(--text-muted)" }}>
                  Alternative Approaches ({question.alternativeApproaches.length})
                </p>
                {question.alternativeApproaches.map((alt) => (
                  <div
                    key={alt.title}
                    className="rounded-xl p-3 space-y-2"
                    style={{
                      backgroundColor: isLight
                        ? "rgba(15,23,42,0.03)"
                        : "color-mix(in srgb, var(--bg-editor) 75%, transparent)",
                      border: isLight
                        ? "1px solid rgba(15,23,42,0.08)"
                        : "1px solid rgba(255,255,255,0.06)",
                    }}
                  >
                    <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                      {alt.title}
                    </p>
                    <SqlCodeBlock
                      sql={alt.sql}
                      language={dialect === "pg" ? "postgresql" : "mysql"}
                    />
                    <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                      {alt.notes}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            className="flex items-center justify-between gap-3 px-5 py-3.5"
            style={{
              borderTop: isLight
                ? "1px solid rgba(15,23,42,0.1)"
                : "1px solid color-mix(in srgb, var(--text-primary) 10%, transparent)",
              backgroundColor: "var(--bg-sidebar)",
            }}
          >
            <Button variant="ghost" size="sm" onClick={onClose}>
              Close
            </Button>
            <Button asChild size="sm">
              <Link href={`/challenges/${question.slug}`}>
                <Play className="h-3.5 w-3.5" />
                Solve in SQL IDE
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}

export function TopSql100Client({
  questions,
}: {
  questions: TopSql100Question[];
}) {
  const { theme } = useTheme();
  const isLight = theme.mode === "light";

  const [query, setQuery] = React.useState("");
  const [diffFilter, setDiffFilter] = React.useState<string>("ALL");
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | "SOLVED" | "UNSOLVED">("ALL");
  const [engineFilter, setEngineFilter] = React.useState<"ALL" | "POSTGRESQL" | "MYSQL">("ALL");
  const [openSections, setOpenSections] = React.useState<Set<CommandSectionId>>(
    () => new Set(COMMAND_SECTIONS.map((s) => s.id))
  );
  const [solutionTarget, setSolutionTarget] = React.useState<TopSql100Question | null>(null);

  const filteredQuestions = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return questions.filter((item) => {
      if (diffFilter !== "ALL" && item.difficulty !== diffFilter) return false;
      if (statusFilter === "SOLVED" && !item.solved) return false;
      if (statusFilter === "UNSOLVED" && item.solved) return false;
      if (engineFilter === "POSTGRESQL" && item.supportedEngines === "MYSQL") return false;
      if (engineFilter === "MYSQL" && item.supportedEngines === "POSTGRESQL") return false;
      if (q) {
        const hay = `${item.title} ${item.datasetName} ${item.topicTags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [questions, query, diffFilter, statusFilter, engineFilter]);

  const sectionsWithItems = React.useMemo(() => {
    return COMMAND_SECTIONS.map((meta) => {
      const allInSection = questions.filter((q) => q.sectionId === meta.id);
      const visibleInSection = filteredQuestions.filter((q) => q.sectionId === meta.id);
      const solvedInSection = allInSection.filter((q) => q.solved).length;
      return {
        meta,
        all: allInSection,
        visible: visibleInSection,
        solvedCount: solvedInSection,
      };
    }).filter((s) => s.all.length > 0);
  }, [questions, filteredQuestions]);

  // Overall progress metrics
  const totalCount = questions.length;
  const totalSolved = questions.filter((q) => q.solved).length;
  const overallPct = totalCount > 0 ? Math.round((totalSolved / totalCount) * 100) : 0;
  const nextUnsolved = questions.find((q) => !q.solved) ?? questions[0] ?? null;

  const diffStats = React.useMemo(() => {
    const calc = (diffs: TopSql100Question["difficulty"][]) => {
      const pool = questions.filter((q) => diffs.includes(q.difficulty));
      return { total: pool.length, solved: pool.filter((q) => q.solved).length };
    };
    return {
      easy: calc(["EASY"]),
      medium: calc(["MEDIUM"]),
      hard: calc(["HARD", "EXPERT"]),
    };
  }, [questions]);

  const toggleSection = (id: CommandSectionId) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allExpanded = openSections.size === sectionsWithItems.length;
  const toggleAll = () => {
    if (allExpanded) setOpenSections(new Set());
    else setOpenSections(new Set(sectionsWithItems.map((s) => s.meta.id)));
  };

  const jumpToSection = (id: CommandSectionId) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    const el = document.getElementById(`cmd-section-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const hairline = isLight
    ? "rgba(15, 23, 42, 0.09)"
    : "color-mix(in srgb, var(--text-primary) 9%, transparent)";
  const cardSurface = isLight
    ? "rgba(255, 255, 255, 0.92)"
    : "color-mix(in srgb, var(--bg-card) 92%, transparent)";
  const subtleBg = isLight
    ? "rgba(15, 23, 42, 0.035)"
    : "color-mix(in srgb, var(--bg-editor) 80%, transparent)";

  // Circular progress ring math
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (overallPct / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Study Plan Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative rounded-2xl p-5 sm:p-6 overflow-hidden"
        style={{
          backgroundColor: cardSurface,
          border: `1px solid ${hairline}`,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full blur-[90px] opacity-35"
          style={{
            background: "radial-gradient(circle, var(--accent-primary), transparent 70%)",
          }}
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="cyan" className="gap-1">
                <ListOrdered className="h-3 w-3" />
                Study Plan
              </Badge>
              <Badge variant="muted">Segregated by SQL Command</Badge>
              <Badge variant="pg">PostgreSQL &amp; MySQL 8.0</Badge>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>
              Top SQL{" "}
              <span
                className="bg-clip-text text-transparent"
                style={{
                  backgroundImage:
                    "linear-gradient(120deg, var(--accent-primary), var(--accent-secondary))",
                }}
              >
                100
              </span>{" "}
              Practice Plan
            </h1>
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Master every essential SQL command in order — from <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-white/[0.06]">SELECT</code> and{" "}
              <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-white/[0.06]">JOIN</code> to{" "}
              <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-white/[0.06]">WITH CTE</code> and{" "}
              <code className="font-mono text-xs px-1.5 py-0.5 rounded bg-white/[0.06]">OVER ()</code> window functions. Every problem runs live against real PostgreSQL and MySQL datasets.
            </p>
          </div>

          {nextUnsolved && (
            <MagneticButton className="rounded-xl">
              <Button asChild size="lg">
                <Link href={`/challenges/${nextUnsolved.slug}`}>
                  <Play className="h-4 w-4" />
                  {totalSolved > 0 ? "Continue Plan" : "Start #01"}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </MagneticButton>
          )}
        </div>
      </motion.div>

      {/* Main Grid: Command Sections (Left) + Study Plan Summary (Right) */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* LEFT COLUMN: Filter Bar + Segregated Command Accordion List */}
        <div className="lg:col-span-8 space-y-4">
          {/* Search & Filter Toolbar */}
          <div
            className="rounded-2xl p-3.5 space-y-3"
            style={{
              backgroundColor: cardSurface,
              border: `1px solid ${hairline}`,
            }}
          >
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: "var(--text-muted)" }}
                />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search questions, commands, or datasets..."
                  className="h-9 w-full rounded-lg border pl-9 pr-3 text-xs outline-none transition-all focus:ring-2 focus:ring-[color:var(--accent-primary)]/30"
                  style={{
                    backgroundColor: subtleBg,
                    borderColor: hairline,
                    color: "var(--text-primary)",
                  }}
                />
              </div>

              <Button size="sm" variant="outline" onClick={toggleAll}>
                {allExpanded ? "Collapse All" : "Expand All"}
              </Button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {["ALL", "EASY", "MEDIUM", "HARD", "EXPERT"].map((d) => {
                  const active = diffFilter === d;
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setDiffFilter(d)}
                      className="rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active
                          ? "color-mix(in srgb, var(--accent-primary) 20%, transparent)"
                          : subtleBg,
                        color: active ? "var(--accent-primary)" : "var(--text-secondary)",
                        border: active
                          ? "1px solid color-mix(in srgb, var(--accent-primary) 45%, transparent)"
                          : `1px solid ${hairline}`,
                      }}
                    >
                      {d === "ALL" ? "All Levels" : d.charAt(0) + d.slice(1).toLowerCase()}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1.5">
                {(["ALL", "UNSOLVED", "SOLVED"] as const).map((st) => {
                  const active = statusFilter === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className="rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer"
                      style={{
                        backgroundColor: active
                          ? "color-mix(in srgb, var(--accent-secondary) 18%, transparent)"
                          : subtleBg,
                        color: active ? "var(--accent-secondary)" : "var(--text-muted)",
                        border: active
                          ? "1px solid color-mix(in srgb, var(--accent-secondary) 40%, transparent)"
                          : `1px solid ${hairline}`,
                      }}
                    >
                      {st === "ALL" ? "All" : st === "SOLVED" ? "Solved" : "Unsolved"}
                    </button>
                  );
                })}

                <select
                  aria-label="Filter by SQL engine"
                  value={engineFilter}
                  onChange={(e) => setEngineFilter(e.target.value as typeof engineFilter)}
                  className="h-7 rounded-lg border px-2 text-[11px] outline-none cursor-pointer"
                  style={{
                    backgroundColor: subtleBg,
                    borderColor: hairline,
                    color: "var(--text-secondary)",
                  }}
                >
                  <option value="ALL">Both Engines</option>
                  <option value="POSTGRESQL">PostgreSQL</option>
                  <option value="MYSQL">MySQL 8.0</option>
                </select>
              </div>
            </div>
          </div>

          {/* Command-Segregated Question Accordions */}
          {sectionsWithItems.map(({ meta, all, visible, solvedCount }, sIdx) => {
            if (visible.length === 0) return null;
            const isOpen = openSections.has(meta.id);
            const pct = all.length > 0 ? Math.round((solvedCount / all.length) * 100) : 0;

            return (
              <motion.section
                key={meta.id}
                id={`cmd-section-${meta.id}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(sIdx * 0.04, 0.25) }}
                className="rounded-2xl overflow-hidden scroll-mt-24"
                style={{
                  backgroundColor: cardSurface,
                  border: `1px solid ${hairline}`,
                }}
              >
                {/* Section Header Bar (LeetCode Top SQL style) */}
                <button
                  type="button"
                  onClick={() => toggleSection(meta.id)}
                  className="w-full flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 text-left transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isLight
                      ? "rgba(15, 23, 42, 0.025)"
                      : "color-mix(in srgb, var(--bg-sidebar) 88%, transparent)",
                    borderBottom: isOpen ? `1px solid ${hairline}` : "none",
                  }}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="shrink-0 rounded-md px-2 py-1 font-mono text-[10.5px] font-bold tracking-wider"
                      style={{
                        backgroundColor: `${meta.accentColor}20`,
                        color: meta.accentColor,
                        border: `1px solid ${meta.accentColor}40`,
                      }}
                    >
                      {meta.commandBadge}
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-sm sm:text-[15px] font-bold truncate" style={{ color: "var(--text-primary)" }}>
                        {meta.title}
                      </h2>
                      <p className="text-[11px] truncate hidden sm:block" style={{ color: "var(--text-muted)" }}>
                        {meta.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="hidden sm:flex items-center gap-2">
                      <div
                        className="h-1.5 w-16 rounded-full overflow-hidden"
                        style={{
                          backgroundColor: isLight
                            ? "rgba(15,23,42,0.08)"
                            : "rgba(255,255,255,0.08)",
                        }}
                      >
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.6, ease: "easeOut" }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: meta.accentColor }}
                        />
                      </div>
                      <span className="font-mono text-[11px]" style={{ color: "var(--text-muted)" }}>
                        {solvedCount}/{all.length}
                      </span>
                    </div>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                      style={{ color: "var(--text-muted)" }}
                    />
                  </div>
                </button>

                {/* Question Rows */}
                {isOpen && (
                  <div className="divide-y" style={{ borderColor: hairline }}>
                    {visible.map((q) => {
                      const dm = DIFF_META[q.difficulty];
                      return (
                        <div
                          key={q.id}
                          style={{ borderColor: hairline }}
                          className="group flex items-center justify-between gap-3 px-4 sm:px-5 py-3 transition-colors hover:bg-[color:var(--accent-primary)]/[0.05]"
                        >
                          {/* Left: Check ring + index + title */}
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            <div className="shrink-0" title={q.solved ? "Solved" : "Not solved yet"}>
                              {q.solved ? (
                                <CheckCircle2 className="h-[18px] w-[18px] text-emerald-400" />
                              ) : (
                                <Circle
                                  className="h-[18px] w-[18px] opacity-35 group-hover:opacity-70 transition-opacity"
                                  style={{ color: "var(--text-muted)" }}
                                />
                              )}
                            </div>

                            <span
                              className="font-mono text-[11px] shrink-0 w-7"
                              style={{ color: "var(--text-muted)" }}
                            >
                              {String(q.orderNumber).padStart(2, "0")}.
                            </span>

                            <Link
                              href={`/challenges/${q.slug}`}
                              className="min-w-0 flex-1 group/link"
                            >
                              <span
                                className="text-sm font-medium group-hover/link:text-[color:var(--accent-primary)] transition-colors line-clamp-1"
                                style={{ color: "var(--text-primary)" }}
                              >
                                {q.title}
                              </span>
                              <span
                                className="hidden md:inline-flex items-center gap-1.5 text-[10.5px] ml-0.5"
                                style={{ color: "var(--text-muted)" }}
                              >
                                {q.datasetName} · +{q.xpReward} XP
                                {q.pgSolved && (
                                  <span className="inline-flex items-center gap-0.5 text-cyan-400 font-mono">
                                    <Check className="h-2.5 w-2.5" />PG
                                  </span>
                                )}
                                {q.mysqlSolved && (
                                  <span className="inline-flex items-center gap-0.5 text-amber-400 font-mono">
                                    <Check className="h-2.5 w-2.5" />MySQL
                                  </span>
                                )}
                              </span>
                            </Link>
                          </div>

                          {/* Right: Solution Button + Difficulty */}
                          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                            <button
                              type="button"
                              onClick={() => setSolutionTarget(q)}
                              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium transition-colors cursor-pointer opacity-75 hover:opacity-100"
                              style={{
                                color: "var(--text-secondary)",
                                backgroundColor: isLight
                                  ? "rgba(15,23,42,0.04)"
                                  : "rgba(255,255,255,0.04)",
                                border: `1px solid ${hairline}`,
                              }}
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Solution</span>
                            </button>

                            <span
                              className={`w-14 text-right text-xs font-semibold ${
                                isLight ? dm.lightClass : dm.darkClass
                              }`}
                            >
                              {dm.label}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </motion.section>
            );
          })}

          {filteredQuestions.length === 0 && (
            <div
              className="rounded-2xl p-10 text-center space-y-2"
              style={{
                backgroundColor: cardSurface,
                border: `1px solid ${hairline}`,
              }}
            >
              <Database className="h-7 w-7 mx-auto opacity-45" style={{ color: "var(--text-muted)" }} />
              <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                No matching questions in Top SQL 100
              </p>
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                Try clearing the search query or switching difficulty/engine filters.
              </p>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Sticky Study Plan Progress Sidebar */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          {/* Circular Progress Summary Card */}
          <div
            className="rounded-2xl p-5 space-y-5"
            style={{
              backgroundColor: cardSurface,
              border: `1px solid ${hairline}`,
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-bold" style={{ color: "var(--text-primary)" }}>
                  Your Progress
                </h3>
              </div>
              <span className="font-mono text-xs font-semibold" style={{ color: "var(--accent-primary)" }}>
                {overallPct}%
              </span>
            </div>

            <div className="flex items-center gap-5">
              {/* Animated SVG Progress Ring */}
              <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke={isLight ? "rgba(15,23,42,0.08)" : "rgba(255,255,255,0.08)"}
                    strokeWidth="8"
                  />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r={radius}
                    fill="none"
                    stroke="url(#qq-top100-grad)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    initial={{ strokeDashoffset: circumference }}
                    animate={{ strokeDashoffset: dashOffset }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                  />
                  <defs>
                    <linearGradient id="qq-top100-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="var(--accent-primary)" />
                      <stop offset="100%" stopColor="var(--accent-secondary)" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <RollingOdometer
                    value={totalSolved}
                    className="text-xl font-extrabold leading-none"
                  />
                  <span className="text-[10px] font-mono mt-0.5" style={{ color: "var(--text-muted)" }}>
                    / {totalCount}
                  </span>
                </div>
              </div>

              {/* Difficulty Breakdown Bars */}
              <div className="flex-1 space-y-2.5 text-xs">
                {[
                  { label: "Easy", color: "#22C55E", stat: diffStats.easy },
                  { label: "Medium", color: "#F59E0B", stat: diffStats.medium },
                  { label: "Hard / Exp", color: "#F43F5E", stat: diffStats.hard },
                ].map((row) => {
                  const pct = row.stat.total > 0 ? (row.stat.solved / row.stat.total) * 100 : 0;
                  return (
                    <div key={row.label} className="space-y-1">
                      <div className="flex justify-between">
                        <span style={{ color: "var(--text-secondary)" }}>{row.label}</span>
                        <span className="font-mono font-semibold" style={{ color: "var(--text-primary)" }}>
                          {row.stat.solved}/{row.stat.total}
                        </span>
                      </div>
                      <div
                        className="h-1.5 rounded-full overflow-hidden"
                        style={{
                          backgroundColor: isLight
                            ? "rgba(15,23,42,0.08)"
                            : "rgba(255,255,255,0.08)",
                        }}
                      >
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.7, ease: "easeOut" }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: row.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Command Sections Quick Jump */}
          <div
            className="rounded-2xl p-4 space-y-2.5"
            style={{
              backgroundColor: cardSurface,
              border: `1px solid ${hairline}`,
            }}
          >
            <div className="flex items-center gap-2 px-1">
              <Layers className="h-4 w-4" style={{ color: "var(--accent-secondary)" }} />
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--text-secondary)" }}>
                Jump to Command
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {sectionsWithItems.map(({ meta, all, solvedCount }) => (
                <button
                  key={meta.id}
                  type="button"
                  onClick={() => jumpToSection(meta.id)}
                  className="flex items-center justify-between gap-1.5 rounded-lg px-2.5 py-2 text-left text-[11px] transition-colors cursor-pointer hover:bg-[color:var(--accent-primary)]/[0.08]"
                  style={{
                    backgroundColor: subtleBg,
                    border: `1px solid ${hairline}`,
                  }}
                >
                  <span className="font-mono font-semibold truncate" style={{ color: meta.accentColor }}>
                    {meta.commandBadge}
                  </span>
                  <span className="font-mono shrink-0" style={{ color: "var(--text-muted)" }}>
                    {solvedCount}/{all.length}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Study Tips Card */}
          <div
            className="rounded-2xl p-4 space-y-2 text-xs"
            style={{
              backgroundColor: cardSurface,
              border: `1px solid ${hairline}`,
            }}
          >
            <div className="flex items-center gap-1.5 font-semibold" style={{ color: "var(--accent-primary)" }}>
              <Sparkles className="h-3.5 w-3.5" />
              How to Complete Top 100
            </div>
            <ul className="space-y-1.5 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              <li>• Work top-to-bottom from <code className="font-mono">SELECT</code> → <code className="font-mono">OVER ()</code>.</li>
              <li>• Click any title to solve live with hidden test cases &amp; SQL Autopsy.</li>
              <li>• Use <strong>Solution</strong> to compare PostgreSQL &amp; MySQL 8.0 idioms.</li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Editorial Solution Peek Modal */}
      {solutionTarget && (
        <SolutionPeekModal
          question={solutionTarget}
          onClose={() => setSolutionTarget(null)}
        />
      )}
    </div>
  );
}
