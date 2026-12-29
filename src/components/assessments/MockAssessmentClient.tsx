"use client";

import * as React from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SqlMonacoEditor } from "@/components/sql/SqlMonacoEditor";
import { useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import { ResultTable } from "@/components/sql/ResultTable";
import type { SqlExecutionResult } from "@/lib/sql-engine/types";

export interface AssessmentItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  difficulty: string;
  questionType: string;
  datasetSlug: string;
  starterSqlPg: string | null;
  predictPromptSql: string | null;
  choices: string[] | null;
}

interface MockTrack {
  id: string;
  title: string;
  difficultyLabel: string;
  durationMinutes: number;
  items: AssessmentItem[];
}

export function MockAssessmentClient({ tracks }: { tracks: MockTrack[] }) {
  const [activeTrack, setActiveTrack] = React.useState<MockTrack | null>(null);
  const [qIndex, setQIndex] = React.useState(0);
  const [secondsLeft, setSecondsLeft] = React.useState(0);
  const [answers, setAnswers] = React.useState<
    Record<string, { sql?: string; choice?: number; correct?: boolean; feedback?: string }>
  >({});
  const [finished, setFinished] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [previewRes, setPreviewRes] = React.useState<SqlExecutionResult | null>(null);

  const currentItem = activeTrack?.items[qIndex] ?? null;
  const { ready, tables, execute, setDatasetSlug } = useSqlEngine(
    "postgresql",
    currentItem?.datasetSlug || "company_hr"
  );

  const selectQuestionIndex = React.useCallback(
    (nextIdx: number, trackOverride?: MockTrack) => {
      const tr = trackOverride ?? activeTrack;
      setQIndex(nextIdx);
      setPreviewRes(null);
      const nextItem = tr?.items[nextIdx];
      if (nextItem?.datasetSlug) {
        setDatasetSlug(nextItem.datasetSlug);
      }
    },
    [activeTrack, setDatasetSlug]
  );

  React.useEffect(() => {
    if (!activeTrack || finished) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          setFinished(true);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [activeTrack, finished]);

  const startTrack = (track: MockTrack) => {
    setActiveTrack(track);
    setSecondsLeft(track.durationMinutes * 60);
    setAnswers({});
    setFinished(false);
    selectQuestionIndex(0, track);
  };

  const handleCheckCurrent = async () => {
    if (!currentItem) return;
    setSubmitting(true);
    try {
      const cur = answers[currentItem.id] ?? {};
      const isChoice =
        currentItem.questionType === "MULTIPLE_CHOICE" ||
        currentItem.questionType === "PREDICT_OUTPUT";

      const res = await fetch(`/api/challenges/${currentItem.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          engine: "postgresql",
          submittedSql: isChoice ? undefined : cur.sql ?? currentItem.starterSqlPg ?? "",
          selectedChoiceIndex: isChoice ? cur.choice : undefined,
          hintsUsed: 0,
          timeSpentSeconds: 60,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Unable to grade answer");
        return;
      }
      setAnswers((prev) => ({
        ...prev,
        [currentItem.id]: {
          ...prev[currentItem.id],
          correct: Boolean(data.isCorrect),
          feedback: data.feedback,
        },
      }));
      if (data.visibleOutput) setPreviewRes(data.visibleOutput);
      toast[data.isCorrect ? "success" : "error"](
        data.isCorrect ? "Question passed!" : "Check feedback and try or move next"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinishAssessment = async () => {
    if (!activeTrack) return;
    setFinished(true);
    const total = activeTrack.items.length;
    const correctCount = activeTrack.items.filter((it) => answers[it.id]?.correct).length;
    const scorePct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const elapsed = activeTrack.durationMinutes * 60 - secondsLeft;

    const res = await fetch("/api/assessments/mock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assessmentId: `${activeTrack.id}-${new Date().toISOString().slice(0, 10)}`,
        title: activeTrack.title,
        scorePct,
        durationSeconds: Math.max(1, elapsed),
      }),
    });
    if (res.ok) {
      const d = await res.json();
      if (d.xpAwarded > 0) {
        toast.success(`Assessment passed (${scorePct}%)! +${d.xpAwarded} XP`);
      }
      for (const a of d.unlockedAchievements ?? []) {
        toast.success(`Achievement Unlocked: ${a}`);
      }
    }
  };

  if (!activeTrack) {
    return (
      <div className="space-y-6">
        <div className="space-y-1">
          <Badge>Timed Simulations</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
            <ClipboardCheck className="h-6 w-6 text-[#8B5CF6]" />
            Mock SQL Assessments
          </h1>
          <p className="text-sm text-[#9AA4B8]">
            Simulate real technical interview screens under timed conditions across Easy, Medium, and Hard difficulty rounds.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {tracks.map((tr) => (
            <Card key={tr.id} className="flex flex-col justify-between">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge>{tr.difficultyLabel}</Badge>
                  <Badge variant="muted">
                    <Clock className="h-3 w-3" /> {tr.durationMinutes} min
                  </Badge>
                </div>
                <CardTitle className="pt-2">{tr.title}</CardTitle>
                <CardDescription>
                  {tr.items.length} curated questions mixing live SQL writing, output prediction, and architecture checks.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" onClick={() => startTrack(tr)}>
                  <Play className="h-4 w-4" />
                  Start Assessment
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (finished) {
    const total = activeTrack.items.length;
    const correctCount = activeTrack.items.filter((i) => answers[i.id]?.correct).length;
    const scorePct = total > 0 ? Math.round((correctCount / total) * 100) : 0;

    return (
      <Card className="max-w-3xl mx-auto p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <Badge variant={scorePct >= 80 ? "success" : "warning"}>
              {scorePct >= 80 ? "Assessment Passed" : "Keep Practicing"}
            </Badge>
            <h2 className="text-2xl font-bold text-white mt-2">{activeTrack.title} Results</h2>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-[#22D3EE]">{scorePct}%</p>
            <p className="text-xs text-[#9AA4B8]">{correctCount}/{total} correct</p>
          </div>
        </div>

        <div className="space-y-2">
          {activeTrack.items.map((it, idx) => {
            const ok = Boolean(answers[it.id]?.correct);
            return (
              <div
                key={it.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0D1117] px-4 py-3 text-sm"
              >
                <span className="flex items-center gap-2 text-white">
                  {ok ? (
                    <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                  ) : (
                    <XCircle className="h-4 w-4 text-[#F87171]" />
                  )}
                  {idx + 1}. {it.title}
                </span>
                <Badge variant={ok ? "success" : "destructive"}>
                  {ok ? "Passed" : "Missed"}
                </Badge>
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button onClick={() => startTrack(activeTrack)}>
            <RotateCcw className="h-4 w-4" />
            Retake Round
          </Button>
          <Button variant="outline" onClick={() => setActiveTrack(null)}>
            <Trophy className="h-4 w-4" />
            All Assessments
          </Button>
        </div>
      </Card>
    );
  }

  const mm = Math.floor(secondsLeft / 60);
  const ss = secondsLeft % 60;
  const curAns = answers[currentItem!.id] ?? {};
  const isChoice =
    currentItem!.questionType === "MULTIPLE_CHOICE" ||
    currentItem!.questionType === "PREDICT_OUTPUT";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#151A24] px-4 py-3">
        <div>
          <p className="text-xs text-[#9AA4B8]">{activeTrack.title}</p>
          <p className="text-sm font-semibold text-white">
            Question {qIndex + 1} of {activeTrack.items.length}: {currentItem!.title}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={secondsLeft < 120 ? "destructive" : "warning"} className="font-mono text-sm py-1 px-3">
            <Clock className="h-3.5 w-3.5" />
            {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
          </Badge>
          <Button size="sm" variant="outline" onClick={handleFinishAssessment}>
            Finish & Score
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {activeTrack.items.map((it, idx) => (
          <button
            key={it.id}
            type="button"
            onClick={() => selectQuestionIndex(idx)}
            className={`h-8 w-8 rounded-lg font-mono text-xs border cursor-pointer ${
              idx === qIndex
                ? "border-[#8B5CF6] bg-[#8B5CF6]/20 text-white"
                : answers[it.id]?.correct
                ? "border-[#22C55E]/40 bg-[#22C55E]/15 text-[#4ADE80]"
                : "border-white/[0.08] bg-[#151A24] text-[#9AA4B8]"
            }`}
          >
            {idx + 1}
          </button>
        ))}
      </div>

      <Card className="p-5 space-y-4">
        <p className="text-sm text-[#E2E8F0] leading-relaxed">{currentItem!.description}</p>

        {isChoice ? (
          <div className="space-y-3">
            {currentItem!.predictPromptSql && (
              <pre className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3 font-mono text-xs text-[#E2E8F0]">
                {currentItem!.predictPromptSql}
              </pre>
            )}
            <div className="space-y-2">
              {(currentItem!.choices ?? []).map((c, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() =>
                    setAnswers((p) => ({
                      ...p,
                      [currentItem!.id]: { ...p[currentItem!.id], choice: idx },
                    }))
                  }
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs cursor-pointer ${
                    curAns.choice === idx
                      ? "border-[#8B5CF6] bg-[#8B5CF6]/15 text-white"
                      : "border-white/[0.08] bg-[#0D1117] text-[#CBD5E1]"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="h-[220px] rounded-xl overflow-hidden border border-white/[0.08]">
              <SqlMonacoEditor
                value={curAns.sql ?? currentItem!.starterSqlPg ?? "SELECT "}
                onChange={(val) =>
                  setAnswers((p) => ({
                    ...p,
                    [currentItem!.id]: { ...p[currentItem!.id], sql: val },
                  }))
                }
                engine="postgresql"
                tables={tables}
              />
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                disabled={!ready}
                onClick={async () => {
                  const r = await execute(
                    curAns.sql ?? currentItem!.starterSqlPg ?? ""
                  );
                  setPreviewRes(r);
                }}
              >
                Test Run
              </Button>
            </div>
            {previewRes && (
              <div className="max-h-[200px] overflow-auto rounded-xl border border-white/[0.08]">
                <ResultTable result={previewRes} />
              </div>
            )}
          </div>
        )}

        {curAns.feedback && (
          <p
            className={`rounded-xl border p-3 text-xs ${
              curAns.correct
                ? "border-[#22C55E]/35 bg-[#22C55E]/10 text-[#4ADE80]"
                : "border-[#EF4444]/35 bg-[#EF4444]/10 text-[#FCA5A5]"
            }`}
          >
            {curAns.feedback}
          </p>
        )}

        <div className="flex items-center justify-between pt-2">
          <Button onClick={handleCheckCurrent} disabled={submitting}>
            {submitting ? "Grading..." : "Submit Answer"}
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={qIndex === 0}
              onClick={() => selectQuestionIndex(qIndex - 1)}
            >
              Previous
            </Button>
            {qIndex < activeTrack.items.length - 1 ? (
              <Button variant="secondary" onClick={() => selectQuestionIndex(qIndex + 1)}>
                Next
              </Button>
            ) : (
              <Button variant="success" onClick={handleFinishAssessment}>
                Complete Round
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
