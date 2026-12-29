"use client";

import * as React from "react";
import Link from "next/link";
import { Group, Panel } from "react-resizable-panels";
import { toast } from "sonner";
import { format as formatSql } from "sql-formatter";
import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  Flag,
  Lightbulb,
  Loader2,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import type { SqlEngine, SqlExecutionResult } from "@/lib/sql-engine/types";
import type { ChallengeTutorialPayload } from "@/lib/challenge-tutorial";
import { SqlMonacoEditor } from "@/components/sql/SqlMonacoEditor";
import { ResultTable } from "@/components/sql/ResultTable";
import { EngineSelector } from "@/components/sql/EngineSelector";
import { SchemaExplorer } from "@/components/sql/SchemaExplorer";
import { SqlCodeBlock } from "@/components/sql/SqlCodeBlock";
import { RichSqlText } from "@/components/ui/RichSqlText";
import { ResizeHandle } from "@/components/ui/ResizeHandle";
import { diagnoseSqlMistake } from "@/lib/sql-engine/mistake-diagnoser";
import { SqlAutopsyPanel } from "@/components/labs/SqlAutopsyPanel";
import { recordChallengeForReview } from "@/lib/spaced-repetition";
import { playErrorTone, playSuccessChime } from "@/lib/sound-fx";
import {
  AcceptedStampOverlay,
  LevelUpShockwaveModal,
  MagneticButton,
  TypewriterHint,
} from "@/components/vfx/GameFeelVfx";
import { MatrixCompileBurst } from "@/components/vfx/SqlCinemaVfx";
import { useIsDesktop } from "@/lib/use-is-desktop";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";

export interface ChallengeSolverData {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  questionType:
    | "WRITE_SQL"
    | "PREDICT_OUTPUT"
    | "DEBUG_SQL"
    | "MULTIPLE_CHOICE"
    | "COMPLETE_QUERY"
    | "BUSINESS_CASE";
  supportedEngines: "BOTH" | "POSTGRESQL" | "MYSQL";
  topicTags: string[];
  datasetSlug: string;
  datasetName: string;
  starterSqlPg: string | null;
  starterSqlMysql: string | null;
  brokenSqlPg: string | null;
  brokenSqlMysql: string | null;
  predictPromptSql: string | null;
  choices: string[] | null;
  expectedColumns: string[] | null;
  hints: string[];
  xpReward: number;
  estimatedMinutes: number;
  companyTag: string | null;
  initialSolved: boolean;
  initialBookmarked: boolean;
  initialTutorial?: ChallengeTutorialPayload | null;
}

interface SubmissionFeedback {
  isCorrect: boolean;
  feedback: string;
  mistakeCategory?: string;
  passedCount?: number;
  totalCount?: number;
  executionTimeMs?: number;
  xpAwarded?: number;
  dailyBonusAwarded?: number;
  unlockedAchievements?: string[];
  explanationMd?: string;
  solutionSqlPg?: string;
  solutionSqlMysql?: string;
  alternativeApproaches?: Array<{ title: string; sql: string; notes: string }>;
  tutorial?: ChallengeTutorialPayload;
}

export function ChallengeSolverClient({
  challenge,
  timedMode = false,
}: {
  challenge: ChallengeSolverData;
  timedMode?: boolean;
}) {
  const defaultEngine: SqlEngine =
    challenge.supportedEngines === "MYSQL" ? "mysql" : "postgresql";
  const {
    engine,
    setEngine,
    ready,
    initError,
    engineVersion,
    tables,
    execute,
    previewTable,
    reset,
  } = useSqlEngine(defaultEngine, challenge.datasetSlug);

  const initialCode = (eng: SqlEngine) => {
    if (challenge.questionType === "DEBUG_SQL") {
      return (
        (eng === "mysql" ? challenge.brokenSqlMysql : challenge.brokenSqlPg) ??
        "-- Fix the broken SQL below\n"
      );
    }
    if (challenge.questionType === "COMPLETE_QUERY") {
      return (
        (eng === "mysql" ? challenge.starterSqlMysql : challenge.starterSqlPg) ??
        ""
      );
    }
    return "";
  };

  const isDesktop = useIsDesktop();
  const [sql, setSql] = React.useState(() => initialCode(defaultEngine));
  const [selectedChoice, setSelectedChoice] = React.useState<number | null>(null);
  const [runResult, setRunResult] = React.useState<SqlExecutionResult | null>(null);
  const [subFeedback, setSubFeedback] = React.useState<SubmissionFeedback | null>(null);
  const [running, setRunning] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [hintsRevealed, setHintsRevealed] = React.useState(0);
  const [activeTab, setActiveTab] = React.useState<"prompt" | "schema" | "hints" | "tutorial">("prompt");
  const [tutorial, setTutorial] = React.useState<ChallengeTutorialPayload | null>(
    challenge.initialTutorial ?? null
  );
  const [loadingTutorial, setLoadingTutorial] = React.useState(false);
  const [solved, setSolved] = React.useState(challenge.initialSolved);
  const [bookmarked, setBookmarked] = React.useState(challenge.initialBookmarked);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);

  const [reportOpen, setReportOpen] = React.useState(false);
  const [reportReason, setReportReason] = React.useState("Ambiguous prompt");
  const [reportDetails, setReportDetails] = React.useState("");
  const [runPulse, setRunPulse] = React.useState(0);
  const [achievementModal, setAchievementModal] = React.useState<string | null>(null);

  React.useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const isChoiceFormat =
    challenge.questionType === "MULTIPLE_CHOICE" ||
    challenge.questionType === "PREDICT_OUTPUT";

  const handleEngineChange = (next: SqlEngine) => {
    setEngine(next);
    setRunResult(null);
    if (
      challenge.questionType === "DEBUG_SQL" ||
      sql.trim() === initialCode(engine).trim()
    ) {
      setSql(initialCode(next));
    }
  };

  const handleRun = async () => {
    if (!sql.trim() || isChoiceFormat) return;
    setRunning(true);
    try {
      const res = await execute(sql);
      setRunResult(res);
    } finally {
      setRunning(false);
    }
  };

  const handleFormat = () => {
    try {
      setSql(
        formatSql(sql, {
          language: engine === "mysql" ? "mysql" : "postgresql",
          keywordCase: "upper",
        })
      );
    } catch {
      toast.error("Fix syntax issues before formatting.");
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/challenges/${challenge.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          engine,
          submittedSql: isChoiceFormat ? undefined : sql,
          selectedChoiceIndex: isChoiceFormat ? selectedChoice ?? undefined : undefined,
          hintsUsed: hintsRevealed,
          timeSpentSeconds: elapsedSeconds,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Submission failed.");
        return;
      }

      setSubFeedback(data as SubmissionFeedback);
      if (data.visibleOutput) {
        setRunResult(data.visibleOutput as SqlExecutionResult);
      }
      if (data.tutorial) {
        setTutorial(data.tutorial as ChallengeTutorialPayload);
      }
      if (data.isCorrect) {
        setSolved(true);
        playSuccessChime();
        recordChallengeForReview({
          slug: challenge.slug,
          title: challenge.title,
          topic: challenge.topicTags[0] ?? "SQL",
          difficulty: challenge.difficulty,
          succeededCleanly: hintsRevealed === 0,
        });
        const totalGain = (data.xpAwarded ?? 0) + (data.dailyBonusAwarded ?? 0);
        if (totalGain > 0) {
          toast.success(`Solved! +${totalGain} XP awarded.`);
        } else {
          toast.success("All tests passed!");
        }
        if (Array.isArray(data.unlockedAchievements)) {
          for (const ach of data.unlockedAchievements) {
            toast.success(`Achievement Unlocked: ${ach}!`);
            setAchievementModal(String(ach));
          }
        }
      } else {
        playErrorTone();
        recordChallengeForReview({
          slug: challenge.slug,
          title: challenge.title,
          topic: challenge.topicTags[0] ?? "SQL",
          difficulty: challenge.difficulty,
          succeededCleanly: false,
        });
        toast.error(data.mistakeCategory || "Check feedback & try again");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleBookmark = async () => {
    const res = await fetch("/api/bookmarks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetType: "CHALLENGE", targetId: challenge.id }),
    });
    if (res.ok) {
      const d = await res.json();
      setBookmarked(Boolean(d.bookmarked));
      toast.success(d.bookmarked ? "Challenge bookmarked" : "Bookmark removed");
    } else {
      toast.error("Sign in to bookmark challenges.");
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/challenges/${challenge.id}/report`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason: reportReason, details: reportDetails }),
    });
    if (res.ok) {
      toast.success("Report submitted to QueryQuest team.");
      setReportOpen(false);
      setReportDetails("");
    } else {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error || "Sign in to submit a question report.");
    }
  };

  const handleRevealNextHint = (switchToTab = false) => {
    if (hintsRevealed < challenge.hints.length) {
      setHintsRevealed((n) => Math.min(challenge.hints.length, n + 1));
    }
    if (switchToTab) {
      setActiveTab("hints");
    }
  };

  const handleLoadTutorial = async () => {
    setActiveTab("tutorial");
    if (tutorial) return;
    setLoadingTutorial(true);
    try {
      const res = await fetch(`/api/challenges/${challenge.id}/solution`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Unable to load tutorial.");
        return;
      }
      if (data.tutorial) {
        setTutorial(data.tutorial as ChallengeTutorialPayload);
      }
    } finally {
      setLoadingTutorial(false);
    }
  };

  const handleLoadSolutionIntoEditor = (
    solutionSql: string,
    engineLabel: "PostgreSQL & MySQL" | "PostgreSQL" | "MySQL 8.0"
  ) => {
    if (isChoiceFormat) return;
    if (engineLabel === "PostgreSQL" && engine !== "postgresql" && challenge.supportedEngines !== "MYSQL") {
      setEngine("postgresql");
    } else if (engineLabel === "MySQL 8.0" && engine !== "mysql" && challenge.supportedEngines !== "POSTGRESQL") {
      setEngine("mysql");
    }
    setSql(solutionSql);
    setRunResult(null);
    toast.success("Loaded answer into editor. Click Run or Submit to test it.");
  };

  const handleCopySql = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success("SQL copied to clipboard.");
    } catch {
      toast.error("Unable to copy SQL.");
    }
  };

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-4">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/challenges"
            className="inline-flex items-center gap-1.5 text-xs text-[#9AA4B8] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Challenges
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              {challenge.title}
            </h1>
            {solved && (
              <Badge variant="success">
                <CheckCircle2 className="h-3 w-3" /> Solved
              </Badge>
            )}
            {challenge.companyTag && (
              <Badge variant="default">{challenge.companyTag}</Badge>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={timedMode ? "warning" : "muted"} className="font-mono py-1 px-2.5">
            <Clock className="h-3 w-3" /> {formatTimer(elapsedSeconds)}
          </Badge>
          <Badge variant="cyan">+{challenge.xpReward} XP</Badge>
          <Button size="sm" variant="outline" onClick={handleBookmark}>
            <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? "fill-[#FBBF24] text-[#FBBF24]" : ""}`} />
            {bookmarked ? "Saved" : "Bookmark"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setReportOpen(true)}>
            <Flag className="h-3.5 w-3.5" />
            Report
          </Button>
        </div>
      </div>

      {/* Main Workspace (Resizable on Desktop, Stacked on Mobile) */}
      {isDesktop ? (
        <div className="h-[calc(100vh-10rem)] min-h-[640px]">
          <Group orientation="horizontal" className="h-full">
            <Panel defaultSize="44%" minSize="26%" maxSize="68%">
              <Card className="h-full flex flex-col overflow-hidden">
                <Tabs
                  value={activeTab}
                  onValueChange={(v) =>
                    setActiveTab(v as "prompt" | "schema" | "hints" | "tutorial")
                  }
                  className="flex flex-col h-full min-h-0"
                >
                  <div className="border-b border-white/[0.08] px-4 py-2 overflow-x-auto shrink-0">
                    <TabsList>
                      <TabsTrigger value="prompt">Problem</TabsTrigger>
                      <TabsTrigger value="schema">Schema ({challenge.datasetName})</TabsTrigger>
                      <TabsTrigger value="hints">Hints ({hintsRevealed}/{challenge.hints.length})</TabsTrigger>
                      <TabsTrigger value="tutorial">Tutorial & Answers</TabsTrigger>
                    </TabsList>
                  </div>

                  <TabsContent value="prompt" className="p-4 mt-0 space-y-4 flex-1 overflow-y-auto">
                <div className="flex flex-wrap gap-1.5">
                  <Badge variant="muted">{challenge.difficulty}</Badge>
                  <Badge variant="muted">{challenge.questionType.replace("_", " ")}</Badge>
                  {challenge.topicTags.map((t) => (
                    <Badge key={t} variant="default" className="text-[10px]">{t}</Badge>
                  ))}
                </div>

                <RichSqlText
                  text={challenge.description}
                  className="text-sm text-[#E2E8F0]"
                />

                {challenge.expectedColumns && challenge.expectedColumns.length > 0 && (
                  <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3 space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#9AA4B8]">
                      Required Output Columns
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {challenge.expectedColumns.map((col) => (
                        <code
                          key={col}
                          className="rounded bg-[#8B5CF6]/15 px-2 py-0.5 font-mono text-xs text-[#C4B5FD]"
                        >
                          {col}
                        </code>
                      ))}
                    </div>
                  </div>
                )}

                {subFeedback && (
                  <div
                    className={`rounded-xl border p-4 space-y-2 ${
                      subFeedback.isCorrect
                        ? "border-[#22C55E]/40 bg-[#22C55E]/10"
                        : "border-[#EF4444]/40 bg-[#EF4444]/10"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                          subFeedback.isCorrect ? "text-[#4ADE80]" : "text-[#F87171]"
                        }`}
                      >
                        {subFeedback.isCorrect ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : (
                          <XCircle className="h-4 w-4" />
                        )}
                        {subFeedback.isCorrect ? "Accepted Solution" : "Needs Adjustment"}
                      </span>
                      {subFeedback.mistakeCategory && (
                        <Badge variant="destructive">{subFeedback.mistakeCategory}</Badge>
                      )}
                    </div>
                    <RichSqlText
                      text={subFeedback.feedback}
                      className="text-xs text-[#F3F5F9]"
                    />
                    {!subFeedback.isCorrect && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        {hintsRevealed < challenge.hints.length && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs"
                            onClick={() => handleRevealNextHint(true)}
                          >
                            <Lightbulb className="h-3 w-3 text-[#FBBF24]" />
                            Reveal Hint {hintsRevealed + 1}/{challenge.hints.length}
                          </Button>
                        )}
                        <Button
                          size="sm"
                          variant="secondary"
                          className="h-7 text-xs"
                          onClick={handleLoadTutorial}
                        >
                          <BookOpen className="h-3 w-3 text-[#22D3EE]" />
                          View Tutorial & Answers
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                {/* Post-solve Summary Banner */}
                {subFeedback?.isCorrect && (
                  <div className="rounded-xl border border-[#22D3EE]/30 bg-[#0D1117] p-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#67E8F9]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Tutorial & multiple SQL answers unlocked
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs"
                      onClick={handleLoadTutorial}
                    >
                      <BookOpen className="h-3 w-3" />
                      Open Tutorial & Answers
                    </Button>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="schema" className="mt-0 flex-1 min-h-0">
                <SchemaExplorer
                  tables={tables}
                  onPreviewTable={async (tbl) => {
                    const r = await previewTable(tbl);
                    setRunResult(r);
                  }}
                />
              </TabsContent>

              <TabsContent value="hints" className="p-4 mt-0 space-y-3 flex-1 overflow-y-auto">
                <p className="text-xs text-[#9AA4B8]">
                  Reveal progressive hints step by step if you get stuck, or open the full tutorial & multiple answers if you can&apos;t solve it.
                </p>
                {challenge.hints.slice(0, hintsRevealed).map((h, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3 text-xs text-[#FDE68A] space-y-1"
                  >
                    <span className="font-semibold">Hint {i + 1}:</span>
                    <RichSqlText text={h} />
                  </div>
                ))}
                <div className="flex flex-wrap items-center gap-2">
                  {hintsRevealed < challenge.hints.length && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleRevealNextHint(false)}
                      >
                        <Lightbulb className="h-3.5 w-3.5 text-[#FBBF24]" />
                        Reveal Hint {hintsRevealed + 1}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setHintsRevealed(challenge.hints.length)}
                      >
                        Reveal All Hints
                      </Button>
                    </>
                  )}
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3.5 space-y-2">
                  <p className="text-xs font-medium text-[#E2E8F0]">
                    Still stuck or can&apos;t solve it?
                  </p>
                  <p className="text-[11px] text-[#9AA4B8]">
                    Open the step-by-step tutorial and compare multiple valid SQL answers to learn the pattern.
                  </p>
                  <Button size="sm" variant="secondary" onClick={handleLoadTutorial}>
                    <BookOpen className="h-3.5 w-3.5 text-[#22D3EE]" />
                    View Tutorial & Multiple Answers
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="tutorial" className="p-4 mt-0 space-y-4 flex-1 overflow-y-auto">
                {loadingTutorial ? (
                  <div className="flex items-center justify-center gap-2 py-8 text-xs text-[#9AA4B8]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#8B5CF6]" />
                    Loading tutorial and alternative answers...
                  </div>
                ) : !tutorial ? (
                  <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <BookOpen className="h-4 w-4 text-[#22D3EE]" />
                      Stuck or can&apos;t complete this challenge?
                    </div>
                    <p className="text-xs text-[#9AA4B8] leading-relaxed">
                      You can inspect progressive hints first without spoiling the answer, or reveal the complete step-by-step tutorial with multiple possible answers.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {hintsRevealed < challenge.hints.length && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRevealNextHint(true)}
                        >
                          <Lightbulb className="h-3.5 w-3.5 text-[#FBBF24]" />
                          Try Hint {hintsRevealed + 1} First
                        </Button>
                      )}
                      <Button size="sm" onClick={handleLoadTutorial}>
                        <Eye className="h-3.5 w-3.5" />
                        Show Tutorial & Multiple Answers
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Step-by-Step Tutorial */}
                    <div className="rounded-xl border border-[#22D3EE]/30 bg-[#0D1117] p-4 space-y-3">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-[#67E8F9]">
                        <BookOpen className="h-3.5 w-3.5" />
                        Question Tutorial
                      </div>
                      <div className="space-y-2.5">
                        {tutorial.steps.map((st) => (
                          <div
                            key={st.stepNumber}
                            className="rounded-lg border border-white/[0.06] bg-[#151A24] p-2.5 space-y-1"
                          >
                            <p className="text-xs font-semibold text-white">
                              Step {st.stepNumber}: {st.title}
                            </p>
                            <RichSqlText
                              text={st.detail}
                              className="text-xs text-[#CBD5E1]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Broken vs Fixed Note for DEBUG_SQL */}
                    {tutorial.brokenSqlComparison && (
                      <div className="rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/5 p-3 space-y-2">
                        <p className="text-xs font-semibold text-[#FCA5A5]">
                          Original Broken Query
                        </p>
                        <SqlCodeBlock
                          sql={
                            engine === "mysql"
                              ? tutorial.brokenSqlComparison.mysql ||
                                tutorial.brokenSqlComparison.pg ||
                                ""
                              : tutorial.brokenSqlComparison.pg ||
                                tutorial.brokenSqlComparison.mysql ||
                                ""
                          }
                          language={engine}
                          className="border-[#EF4444]/30"
                        />
                        <RichSqlText
                          text={tutorial.brokenSqlComparison.note}
                          className="text-[11px] text-[#9AA4B8]"
                        />
                      </div>
                    )}

                    {/* Choice Breakdown for MCQ / PREDICT_OUTPUT */}
                    {tutorial.choiceBreakdown && (
                      <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3.5 space-y-2">
                        <p className="text-xs font-semibold text-white">
                          Correct Answer: Option {tutorial.choiceBreakdown.correctLabel}
                        </p>
                        <div className="space-y-1.5">
                          {tutorial.choiceBreakdown.choices.map((opt) => (
                            <div
                              key={opt.label}
                              className={`rounded-lg border px-2.5 py-2 text-xs flex items-start gap-2 ${
                                opt.isCorrect
                                  ? "border-[#22C55E]/40 bg-[#22C55E]/10 text-[#86EFAC]"
                                  : "border-white/[0.06] bg-[#151A24] text-[#9AA4B8]"
                              }`}
                            >
                              <span className="font-mono font-semibold shrink-0">
                                {opt.label}.
                              </span>
                              <span>{opt.text}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Multiple Possible SQL Answers */}
                    {tutorial.solutions.length > 0 && (
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#C4B5FD] flex items-center gap-1.5">
                            <Sparkles className="h-3.5 w-3.5" />
                            Multiple Possible Answers ({tutorial.solutions.length})
                          </span>
                        </div>
                        {tutorial.solutions.map((sol, i) => (
                          <div
                            key={`${sol.title}-${i}`}
                            className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3.5 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold text-white">
                                  Option {i + 1}: {sol.title}
                                </span>
                                <Badge
                                  variant={
                                    sol.engineLabel === "MySQL 8.0"
                                      ? "mysql"
                                      : sol.engineLabel === "PostgreSQL"
                                      ? "pg"
                                      : "default"
                                  }
                                  className="text-[10px]"
                                >
                                  {sol.engineLabel}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 px-2 text-[11px]"
                                  onClick={() => handleCopySql(sol.sql)}
                                >
                                  <Copy className="h-3 w-3" />
                                  Copy
                                </Button>
                                {!isChoiceFormat && (
                                  <Button
                                    size="sm"
                                    variant="secondary"
                                    className="h-7 px-2.5 text-[11px]"
                                    onClick={() =>
                                      handleLoadSolutionIntoEditor(
                                        sol.sql,
                                        sol.engineLabel
                                      )
                                    }
                                  >
                                    <Play className="h-3 w-3" />
                                    Load Into Editor
                                  </Button>
                                )}
                              </div>
                            </div>
                            <SqlCodeBlock
                              sql={sol.sql}
                              language={
                                sol.engineLabel === "MySQL 8.0"
                                  ? "mysql"
                                  : "postgresql"
                              }
                              showCopy={false}
                            />
                            <RichSqlText
                              text={sol.notes}
                              className="text-[11px] text-[#9AA4B8]"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </Card>
            </Panel>

            <ResizeHandle orientation="horizontal" />

            <Panel defaultSize="56%" minSize="30%">
              {isChoiceFormat ? (
                <Card className="p-5 space-y-4 h-full overflow-y-auto">
                  {challenge.predictPromptSql && (
                    <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-4 space-y-2">
                      <p className="text-[11px] uppercase font-mono text-[#687389]">
                        Analyze This SQL Query
                      </p>
                      <SqlCodeBlock sql={challenge.predictPromptSql} language={engine} />
                    </div>
                  )}

                  <div className="space-y-2.5">
                    {(challenge.choices ?? []).map((choice, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedChoice(idx)}
                        className={`w-full rounded-xl border px-4 py-3 text-left text-sm transition-colors cursor-pointer ${
                          selectedChoice === idx
                            ? "border-[#8B5CF6] bg-[#8B5CF6]/15 text-white"
                            : "border-white/[0.08] bg-[#0D1117] text-[#CBD5E1] hover:border-white/[0.18]"
                        }`}
                      >
                        <span className="font-mono text-xs text-[#9AA4B8] mr-2.5">
                          {String.fromCharCode(65 + idx)}.
                        </span>
                        {choice}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button onClick={handleSubmit} disabled={submitting || selectedChoice === null}>
                      <Send className="h-3.5 w-3.5" />
                      {submitting ? "Checking..." : "Submit Answer"}
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setSelectedChoice(null);
                        setSubFeedback(null);
                      }}
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Retry
                    </Button>
                    {hintsRevealed < challenge.hints.length && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRevealNextHint(true)}
                      >
                        <Lightbulb className="h-3.5 w-3.5 text-[#FBBF24]" />
                        Hint ({hintsRevealed}/{challenge.hints.length})
                      </Button>
                    )}
                    <Button variant="secondary" size="sm" onClick={handleLoadTutorial}>
                      <BookOpen className="h-3.5 w-3.5 text-[#22D3EE]" />
                      Tutorial & Answer
                    </Button>
                  </div>
                </Card>
              ) : (
                <Group orientation="vertical" className="h-full">
                  <Panel defaultSize="54%" minSize="22%">
                    <Card className="overflow-hidden flex flex-col h-full min-h-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#10131B] px-3 py-2 shrink-0">
                        <EngineSelector
                          engine={engine}
                          onChange={handleEngineChange}
                          allowed={challenge.supportedEngines}
                          version={engineVersion}
                          error={initError}
                        />
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={handleRun}
                            disabled={!ready || running}
                          >
                            <Play className="h-3.5 w-3.5" />
                            {running ? "Running..." : "Run"}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleFormat}
                            className="hidden sm:inline-flex"
                          >
                            Format
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleRevealNextHint(true)}
                            title="Stuck? Reveal next hint"
                          >
                            <Lightbulb className="h-3.5 w-3.5 text-[#FBBF24]" />
                            <span className="hidden md:inline">
                              Hint ({hintsRevealed}/{challenge.hints.length})
                            </span>
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleLoadTutorial}
                            title="Can't make it? Open tutorial & multiple answers"
                          >
                            <BookOpen className="h-3.5 w-3.5 text-[#22D3EE]" />
                            <span className="hidden md:inline">Tutorial</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={async () => {
                              await reset();
                              setSql(initialCode(engine));
                              setRunResult(null);
                              setSubFeedback(null);
                            }}
                            title="Reset query & sandbox"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </Button>
                          <MagneticButton>
                            <Button size="sm" onClick={() => { setRunPulse((p) => p + 1); void handleSubmit(); }} disabled={submitting}>
                              <Send className="h-3.5 w-3.5" />
                              {submitting ? "Evaluating..." : "Submit"}
                            </Button>
                          </MagneticButton>
                        </div>
                      </div>

                      {hintsRevealed > 0 && !solved && (
                        <div className="border-b border-[#F59E0B]/25 bg-[#F59E0B]/10 px-3 py-2 text-xs text-[#FDE68A] flex items-start justify-between gap-2 shrink-0">
                          <div className="space-y-0.5">
                            <span className="font-semibold">Hint {hintsRevealed}: </span>
                            <TypewriterHint text={challenge.hints[hintsRevealed - 1]} />
                          </div>
                          {hintsRevealed < challenge.hints.length && (
                            <button
                              type="button"
                              onClick={() => handleRevealNextHint(false)}
                              className="shrink-0 text-[11px] font-medium text-[#FBBF24] hover:underline cursor-pointer"
                            >
                              Next hint
                            </button>
                          )}
                        </div>
                      )}

                      <div className="flex-1 min-h-0">
                        <SqlMonacoEditor
                          value={sql}
                          onChange={setSql}
                          engine={engine}
                          tables={tables}
                          onRun={handleRun}
                          onFormat={handleFormat}
                          errorMessage={runResult && !runResult.ok ? runResult.error?.message : null}
                        />
                      </div>
                    </Card>
                  </Panel>

                  <ResizeHandle orientation="vertical" />

                  <Panel defaultSize="46%" minSize="18%">
                    <Card className="relative overflow-hidden flex flex-col h-full min-h-0">
                      <MatrixCompileBurst triggerKey={runPulse} />
                      {solved && (
                        <div className="flex items-center justify-end border-b border-white/[0.06] bg-[#22C55E]/5 px-3 py-1.5 shrink-0">
                          <AcceptedStampOverlay show={solved} label="ACCEPTED" />
                        </div>
                      )}
                      <div className="flex-1 min-h-0 overflow-auto">
                        <ResultTable result={runResult} />
                      </div>

                      {((runResult && !runResult.ok) || (subFeedback && !subFeedback.isCorrect)) && (
                        <div className="border-t border-white/[0.08] bg-[#10131B] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
                          <span className="text-[#9AA4B8]">
                            Stuck or can&apos;t solve this query?
                          </span>
                          <div className="flex flex-wrap items-center gap-2">
                            {hintsRevealed < challenge.hints.length && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 text-xs"
                                onClick={() => handleRevealNextHint(true)}
                              >
                                <Lightbulb className="h-3 w-3 text-[#FBBF24]" />
                                Show Hint ({hintsRevealed + 1}/{challenge.hints.length})
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="secondary"
                              className="h-7 text-xs"
                              onClick={handleLoadTutorial}
                            >
                              <BookOpen className="h-3 w-3 text-[#22D3EE]" />
                              Tutorial & Multiple Answers
                            </Button>
                          </div>

                          {/* Query Golf Efficiency Summary on Pass OR Smart Mistake Diagnosis on Fail */}
                          {subFeedback?.isCorrect && !isChoiceFormat ? (() => {
                            const charCount = sql.trim().replace(/\s+/g, " ").length;
                            const clauseCount = (
                              sql.match(/\b(SELECT|FROM|JOIN|WHERE|GROUP\s+BY|HAVING|ORDER\s+BY|WITH|OVER)\b/gi) ?? []
                            ).length;
                            return (
                              <div className="mt-2 flex flex-wrap items-center gap-2 rounded-lg border border-[#22C55E]/30 bg-[#22C55E]/10 px-2.5 py-1.5 text-[11px] font-mono text-[#86EFAC]">
                                <Sparkles className="h-3.5 w-3.5" />
                                <span>Query Golf: {charCount} chars</span>
                                <span>·</span>
                                <span>{clauseCount} clauses</span>
                                {charCount <= 120 && (
                                  <span className="rounded bg-[#22C55E]/20 px-1.5 py-0.5 text-[10px] font-bold">
                                    Concise!
                                  </span>
                                )}
                              </div>
                            );
                          })() : subFeedback && !subFeedback.isCorrect && !isChoiceFormat ? (() => {
                            const diags = diagnoseSqlMistake(
                              sql,
                              runResult?.error?.message ?? subFeedback.feedback,
                              engine
                            );
                            return (
                              <div className="mt-2 space-y-2">
                                <SqlAutopsyPanel
                                  sql={sql}
                                  errorMessage={runResult?.error?.message ?? subFeedback.feedback}
                                  onApplyFix={(fixed) => setSql(fixed)}
                                />
                                {diags.length > 0 && (
                                  <div className="rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-2.5 space-y-1.5 text-[11px]">
                                    <p className="font-bold text-[#FBBF24]">Quick Syntax Hints:</p>
                                    {diags.map((d) => (
                                      <div key={d.id} className="space-y-1 text-[#FDE68A]">
                                        <p>
                                          <strong>{d.title}:</strong> {d.explanation}
                                        </p>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            );
                          })() : null}
                        </div>
                      )}
                    </Card>
                  </Panel>
                </Group>
              )}
            </Panel>
          </Group>
        </div>
      ) : (
        <div className="grid gap-5">
          <Card>
            <Tabs
              value={activeTab}
              onValueChange={(v) =>
                setActiveTab(v as "prompt" | "schema" | "hints" | "tutorial")
              }
            >
              <div className="border-b border-white/[0.08] px-4 py-2 overflow-x-auto">
                <TabsList>
                  <TabsTrigger value="prompt">Problem</TabsTrigger>
                  <TabsTrigger value="schema">Schema ({challenge.datasetName})</TabsTrigger>
                  <TabsTrigger value="hints">Hints ({hintsRevealed}/{challenge.hints.length})</TabsTrigger>
                  <TabsTrigger value="tutorial">Tutorial & Answers</TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="prompt" className="p-4 mt-0 space-y-3">
                <RichSqlText text={challenge.description} className="text-sm text-[#E2E8F0]" />
              </TabsContent>
              <TabsContent value="schema" className="mt-0 h-[320px]">
                <SchemaExplorer
                  tables={tables}
                  onPreviewTable={async (tbl) => {
                    const r = await previewTable(tbl);
                    setRunResult(r);
                  }}
                />
              </TabsContent>
              <TabsContent value="hints" className="p-4 mt-0 space-y-2">
                {challenge.hints.slice(0, hintsRevealed).map((h, i) => (
                  <div key={i} className="rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3 text-xs text-[#FDE68A]">
                    <RichSqlText text={`**Hint ${i + 1}:** ${h}`} />
                  </div>
                ))}
                {hintsRevealed < challenge.hints.length && (
                  <Button size="sm" variant="outline" onClick={() => handleRevealNextHint(false)}>
                    Reveal Hint {hintsRevealed + 1}
                  </Button>
                )}
              </TabsContent>
              <TabsContent value="tutorial" className="p-4 mt-0">
                {!tutorial ? (
                  <Button size="sm" onClick={handleLoadTutorial}>
                    Show Tutorial & Multiple Answers
                  </Button>
                ) : (
                  <div className="space-y-3">
                    {tutorial.solutions.map((sol, i) => (
                      <div key={i} className="space-y-1.5">
                        <p className="text-xs font-semibold text-white">{sol.title}</p>
                        <SqlCodeBlock sql={sol.sql} language={sol.engineLabel === "MySQL 8.0" ? "mysql" : "postgresql"} />
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </Card>

          {isChoiceFormat ? (
            <Card className="p-4 space-y-3">
              {challenge.predictPromptSql && (
                <SqlCodeBlock sql={challenge.predictPromptSql} language={engine} />
              )}
              <div className="space-y-2">
                {(challenge.choices ?? []).map((choice, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedChoice(idx)}
                    className={`w-full rounded-xl border px-4 py-3 text-left text-sm cursor-pointer ${
                      selectedChoice === idx
                        ? "border-[#8B5CF6] bg-[#8B5CF6]/15 text-white"
                        : "border-white/[0.08] bg-[#0D1117] text-[#CBD5E1]"
                    }`}
                  >
                    {String.fromCharCode(65 + idx)}. {choice}
                  </button>
                ))}
              </div>
              <Button onClick={handleSubmit} disabled={submitting || selectedChoice === null}>
                Submit Answer
              </Button>
            </Card>
          ) : (
            <Card className="overflow-hidden flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#10131B] px-3 py-2">
                <EngineSelector
                  engine={engine}
                  onChange={handleEngineChange}
                  allowed={challenge.supportedEngines}
                  version={engineVersion}
                  error={initError}
                />
                <div className="flex items-center gap-1.5">
                  <Button size="sm" variant="secondary" onClick={handleRun} disabled={!ready || running}>
                    Run
                  </Button>
                  <Button size="sm" onClick={handleSubmit} disabled={submitting}>
                    Submit
                  </Button>
                </div>
              </div>
              <div className="h-[260px]">
                <SqlMonacoEditor
                  value={sql}
                  onChange={setSql}
                  engine={engine}
                  tables={tables}
                  onRun={handleRun}
                  onFormat={handleFormat}
                />
              </div>
              <div className="border-t border-white/[0.08] max-h-[280px] overflow-auto">
                <ResultTable result={runResult} />
              </div>
            </Card>
          )}
        </div>
      )}

      {/* Report Question Dialog */}
      <Dialog open={reportOpen} onOpenChange={setReportOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Report Challenge Issue</DialogTitle>
            <DialogDescription>
              Help us keep QueryQuest accurate. Describe any schema or output discrepancy.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleReportSubmit} className="space-y-3">
            <Input
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="Reason (e.g. Ambiguous ordering)"
              required
            />
            <Textarea
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Provide details..."
              required
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setReportOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Submit Report</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <LevelUpShockwaveModal
        title={achievementModal}
        subtitle="New SQL mastery badge earned!"
        onClose={() => setAchievementModal(null)}
      />
    </div>
  );
}
