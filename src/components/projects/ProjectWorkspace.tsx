"use client";

import * as React from "react";
import Link from "next/link";
import { Group, Panel } from "react-resizable-panels";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Lightbulb,
  Play,
  Send,
  ShieldCheck,
} from "lucide-react";
import { useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import type { SqlEngine, SqlExecutionResult } from "@/lib/sql-engine/types";
import { SqlMonacoEditor } from "@/components/sql/SqlMonacoEditor";
import { ResultTable } from "@/components/sql/ResultTable";
import { EngineSelector } from "@/components/sql/EngineSelector";
import { SchemaExplorer } from "@/components/sql/SchemaExplorer";
import { RichSqlText } from "@/components/ui/RichSqlText";
import { ResizeHandle } from "@/components/ui/ResizeHandle";
import { useIsDesktop } from "@/lib/use-is-desktop";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/primitives";

export interface ProjectLabData {
  id: string;
  slug: string;
  title: string;
  domain: string;
  backgroundMd: string;
  datasetSlug: string;
  xpReward: number;
  tasks: Array<{
    id: string;
    orderIndex: number;
    title: string;
    promptMd: string;
    difficulty: string;
    starterSqlPg: string | null;
    starterSqlMysql: string | null;
    expectedColumns: string[];
    hints: string[];
    xpReward: number;
    isAssessment: boolean;
  }>;
  initialCompletedTaskIds: string[];
}

export function ProjectWorkspace({ project }: { project: ProjectLabData }) {
  const isDesktop = useIsDesktop();
  const {
    engine,
    setEngine,
    ready,
    initError,
    engineVersion,
    tables,
    execute,
    previewTable,
  } = useSqlEngine("postgresql", project.datasetSlug);

  const [activeIdx, setActiveIdx] = React.useState(0);
  const [completedIds, setCompletedIds] = React.useState<string[]>(
    project.initialCompletedTaskIds
  );
  const activeTask = project.tasks[activeIdx];

  const starterFor = (t: ProjectLabData["tasks"][number], eng: SqlEngine) =>
    (eng === "mysql" ? t.starterSqlMysql : t.starterSqlPg) ?? "-- Write your SQL query\nSELECT ";

  const [sql, setSql] = React.useState(() => starterFor(activeTask, "postgresql"));
  const [result, setResult] = React.useState<SqlExecutionResult | null>(null);
  const [feedback, setFeedback] = React.useState<{
    isCorrect: boolean;
    message: string;
    explanationMd?: string;
  } | null>(null);
  const [hintsShown, setHintsShown] = React.useState(0);
  const [running, setRunning] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const selectTask = (index: number) => {
    const t = project.tasks[index];
    setActiveIdx(index);
    setSql(starterFor(t, engine));
    setResult(null);
    setFeedback(null);
    setHintsShown(0);
  };

  const handleEngineSwitch = (next: SqlEngine) => {
    setEngine(next);
    setSql(starterFor(activeTask, next));
    setResult(null);
  };

  const handleRun = async () => {
    if (!sql.trim()) return;
    setRunning(true);
    try {
      const res = await execute(sql);
      setResult(res);
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/projects/${project.slug}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskId: activeTask.id,
          engine,
          submittedSql: sql,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Evaluation failed.");
        return;
      }

      if (data.visibleOutput) {
        setResult(data.visibleOutput as SqlExecutionResult);
      }
      setFeedback({
        isCorrect: Boolean(data.isCorrect),
        message: data.feedback,
        explanationMd: data.explanationMd,
      });

      if (data.isCorrect) {
        setCompletedIds((prev) => Array.from(new Set([...prev, activeTask.id])));
        if (data.xpAwarded > 0) {
          toast.success(`Task passed! +${data.xpAwarded} XP`);
        } else {
          toast.success("Task passed!");
        }
        if (data.projectCompletedBonus > 0) {
          toast.success(`Project Complete! +${data.projectCompletedBonus} Bonus XP!`);
        }
      } else {
        toast.error("Task output didn't match expected result.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const pct = Math.round((completedIds.length / Math.max(1, project.tasks.length)) * 100);

  const ticketsPanelCard = (
    <div className="h-full overflow-y-auto space-y-4 pr-1">
      <Card className="p-4 space-y-2">
        <p className="text-[11px] uppercase tracking-wider font-semibold text-[#22C55E]">
          Assignment Brief
        </p>
        <p className="text-xs text-[#CBD5E1] leading-relaxed">{project.backgroundMd}</p>
      </Card>

      <Card className="p-3 space-y-1.5">
        <p className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#9AA4B8]">
          Project Tickets
        </p>
        {project.tasks.map((t, idx) => {
          const done = completedIds.includes(t.id);
          const active = idx === activeIdx;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => selectTask(idx)}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs transition-colors cursor-pointer ${
                active
                  ? "bg-[#8B5CF6]/15 border border-[#8B5CF6]/40 text-white"
                  : "hover:bg-white/[0.04] text-[#CBD5E1] border border-transparent"
              }`}
            >
              <span className="flex items-center gap-2 min-w-0">
                {done ? (
                  <CheckCircle2 className="h-4 w-4 text-[#22C55E] shrink-0" />
                ) : t.isAssessment ? (
                  <ShieldCheck className="h-4 w-4 text-[#FBBF24] shrink-0" />
                ) : (
                  <Circle className="h-4 w-4 text-[#687389] shrink-0" />
                )}
                <span className="truncate font-medium">
                  {t.orderIndex}. {t.title}
                </span>
              </span>
              <Badge variant="muted" className="text-[10px] shrink-0">
                +{t.xpReward}
              </Badge>
            </button>
          );
        })}
      </Card>
    </div>
  );

  const schemaPanelCard = (
    <Card className="h-full overflow-hidden">
      <SchemaExplorer
        tables={tables}
        onPreviewTable={async (tbl) => {
          const r = await previewTable(tbl);
          setResult(r);
        }}
      />
    </Card>
  );

  const promptCard = (
    <Card className="h-full overflow-y-auto">
      <CardHeader className="pb-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Badge variant={activeTask.isAssessment ? "warning" : "default"}>
              {activeTask.isAssessment ? "Final Assessment" : `Ticket #${activeTask.orderIndex}`}
            </Badge>
            <CardTitle className="text-base">{activeTask.title}</CardTitle>
          </div>
          <Badge variant="cyan">+{activeTask.xpReward} XP</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-[#E2E8F0]">
        <RichSqlText text={activeTask.promptMd} />
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-[#9AA4B8]">Expected columns:</span>
          {activeTask.expectedColumns.map((col) => (
            <code key={col} className="rounded bg-[#0D1117] px-2 py-0.5 font-mono text-[#C4B5FD]">
              {col}
            </code>
          ))}
        </div>

        {activeTask.hints.slice(0, hintsShown).map((h, i) => (
          <div
            key={i}
            className="rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-2.5 text-xs text-[#FDE68A] space-y-1"
          >
            <strong>Hint {i + 1}:</strong>
            <RichSqlText text={h} />
          </div>
        ))}
        {hintsShown < activeTask.hints.length && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setHintsShown((n) => n + 1)}
          >
            <Lightbulb className="h-3.5 w-3.5 text-[#FBBF24]" />
            Show Hint {hintsShown + 1}
          </Button>
        )}

        {feedback && (
          <div
            className={`rounded-xl border p-3 text-xs space-y-1 ${
              feedback.isCorrect
                ? "border-[#22C55E]/40 bg-[#22C55E]/10 text-[#DCFCE7]"
                : "border-[#EF4444]/40 bg-[#EF4444]/10 text-[#FCA5A5]"
            }`}
          >
            <p className="font-semibold">{feedback.message}</p>
            {feedback.explanationMd && (
              <RichSqlText text={feedback.explanationMd} className="text-[#CBD5E1]" />
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );

  const editorToolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#10131B] px-3 py-2 shrink-0">
      <EngineSelector
        engine={engine}
        onChange={handleEngineSwitch}
        version={engineVersion}
        error={initError}
      />
      <div className="flex items-center gap-2">
        <Button size="sm" variant="secondary" onClick={handleRun} disabled={!ready || running}>
          <Play className="h-3.5 w-3.5" />
          {running ? "Running..." : "Run"}
        </Button>
        <Button size="sm" onClick={handleSubmit} disabled={submitting}>
          <Send className="h-3.5 w-3.5" />
          {submitting ? "Evaluating..." : "Submit Ticket"}
        </Button>
      </div>
    </div>
  );

  const editorNode = (
    <SqlMonacoEditor
      value={sql}
      onChange={setSql}
      engine={engine}
      tables={tables}
      onRun={handleRun}
    />
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-xs text-[#9AA4B8] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Real-World SQL Lab
          </Link>
          <h1 className="text-xl sm:text-2xl font-bold text-white">{project.title}</h1>
        </div>
        <div className="w-full sm:w-64 space-y-1">
          <div className="flex justify-between text-xs text-[#9AA4B8]">
            <span>{completedIds.length}/{project.tasks.length} Tasks</span>
            <span className="font-mono text-white">{pct}%</span>
          </div>
          <Progress value={pct} />
        </div>
      </div>

      {isDesktop ? (
        <div className="h-[calc(100vh-10.5rem)] min-h-[640px]">
          <Group orientation="horizontal" className="h-full">
            <Panel defaultSize="33%" minSize="22%" maxSize="55%">
              <Group orientation="vertical" className="h-full">
                <Panel defaultSize="58%" minSize="25%">
                  {ticketsPanelCard}
                </Panel>
                <ResizeHandle orientation="vertical" />
                <Panel defaultSize="42%" minSize="18%">
                  {schemaPanelCard}
                </Panel>
              </Group>
            </Panel>

            <ResizeHandle orientation="horizontal" />

            <Panel defaultSize="67%" minSize="38%">
              <Group orientation="vertical" className="h-full">
                <Panel defaultSize="30%" minSize="16%">
                  {promptCard}
                </Panel>
                <ResizeHandle orientation="vertical" />
                <Panel defaultSize="38%" minSize="18%">
                  <Card className="overflow-hidden flex flex-col h-full min-h-0">
                    {editorToolbar}
                    <div className="flex-1 min-h-0">{editorNode}</div>
                  </Card>
                </Panel>
                <ResizeHandle orientation="vertical" />
                <Panel defaultSize="32%" minSize="16%">
                  <Card className="overflow-auto h-full min-h-0">
                    <ResultTable result={result} />
                  </Card>
                </Panel>
              </Group>
            </Panel>
          </Group>
        </div>
      ) : (
        <div className="space-y-4">
          {ticketsPanelCard}
          <div className="h-[280px]">{schemaPanelCard}</div>
          {promptCard}
          <Card className="overflow-hidden flex flex-col">
            {editorToolbar}
            <div className="h-[260px]">{editorNode}</div>
            <div className="border-t border-white/[0.08] max-h-[270px] overflow-auto">
              <ResultTable result={result} />
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
