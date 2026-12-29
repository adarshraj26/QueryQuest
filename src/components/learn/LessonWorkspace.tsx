"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Group, Panel } from "react-resizable-panels";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Code2,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { SqlFlowStudio } from "@/components/visual-studio/SqlFlowStudio";
import { CreateTableFlowStudio } from "@/components/visual-studio/CreateTableFlowStudio";
import { StepByStepBuilderStudio } from "@/components/visual-studio/StepByStepBuilderStudio";
import {
  buildStoryFromTrace,
  findVisualStoryForLesson,
  type VisualStory,
} from "@/data/visual-stories";
import { getClientProvider, useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import { traceSqlPipeline } from "@/lib/sql-engine/animator";
import {
  buildLessonWalkthrough,
  type WalkthroughPlan,
} from "@/lib/sql-engine/line-explainer";
import type { SqlEngine, SqlExecutionResult } from "@/lib/sql-engine/types";
import { SqlMonacoEditor } from "@/components/sql/SqlMonacoEditor";
import { ResultTable } from "@/components/sql/ResultTable";
import { EngineSelector } from "@/components/sql/EngineSelector";
import { GuidedTour, type TourStep } from "@/components/onboarding/GuidedTour";

const LESSON_TOUR_STEPS: TourStep[] = [
  {
    target: "lesson-mode-toggle",
    title: "Switch Visual Flow & Editor",
    description:
      "Learn visually with animated DATABASE → RESULT → APP flow diagrams, or jump into the live SQL editor.",
    placement: "bottom",
  },
  {
    target: "lesson-run",
    title: "Run & Animate Every Line",
    description:
      "When you are ready, click Run Example to execute live SQL and watch step-by-step explanations.",
    placement: "bottom",
  },
  {
    target: "lesson-editor",
    title: "Write your SQL code here",
    description:
      "Edit the example query freely and experiment with PostgreSQL or MySQL syntax.",
    placement: "left",
  },
];
import { SchemaExplorer } from "@/components/sql/SchemaExplorer";
import { SqlCodeBlock } from "@/components/sql/SqlCodeBlock";
import { LessonExecutionWalkthrough } from "@/components/learn/LessonExecutionWalkthrough";
import { RichSqlText } from "@/components/ui/RichSqlText";
import { ScribbleBurst, ScribbleTag } from "@/components/ui/Scribbles";
import { ResizeHandle } from "@/components/ui/ResizeHandle";
import { useIsDesktop } from "@/lib/use-is-desktop";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export interface LessonWorkspaceData {
  id: string;
  slug: string;
  orderIndex: number;
  title: string;
  summary: string;
  explanationMd: string;
  datasetSlug: string;
  supportedEngines: "BOTH" | "POSTGRESQL" | "MYSQL";
  interactiveSqlPg: string;
  interactiveSqlMysql: string;
  syntaxExamples: Array<{
    label: string;
    postgresql: string;
    mysql: string;
    note?: string;
  }>;
  guidedExercises: Array<{
    prompt: string;
    starterSqlPg: string;
    starterSqlMysql: string;
    hint: string;
    solutionPg: string;
    solutionMysql: string;
  }>;
  assessmentQuestions: Array<{
    prompt: string;
    choices: string[];
    correctIndex: number;
    explanation: string;
  }>;
  xpReward: number;
  module: { slug: string; title: string; orderIndex: number };
  prevLesson: { slug: string; title: string } | null;
  nextLesson: { slug: string; title: string } | null;
  initialCompleted: boolean;
  initialNotes: string;
}

export function LessonWorkspace({ lesson }: { lesson: LessonWorkspaceData }) {
  const router = useRouter();
  const isDesktop = useIsDesktop();
  const initialEngine: SqlEngine =
    lesson.supportedEngines === "MYSQL" ? "mysql" : "postgresql";
  const {
    engine,
    setEngine,
    ready,
    initError,
    engineVersion,
    tables,
    previewTable,
    reset,
  } = useSqlEngine(initialEngine, lesson.datasetSlug);

  const [sql, setSql] = React.useState(
    initialEngine === "mysql" ? lesson.interactiveSqlMysql : lesson.interactiveSqlPg
  );
  const [result, setResult] = React.useState<SqlExecutionResult | null>(null);
  const [walkthrough, setWalkthrough] = React.useState<WalkthroughPlan | null>(null);
  const [walkthroughStep, setWalkthroughStep] = React.useState(0);
  const [walkthroughPlaying, setWalkthroughPlaying] = React.useState(false);
  const [running, setRunning] = React.useState(false);
  const [completed, setCompleted] = React.useState(lesson.initialCompleted);
  const [quizChoice, setQuizChoice] = React.useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = React.useState<string | null>(null);
  const [notes, setNotes] = React.useState(lesson.initialNotes);
  const [showExerciseHint, setShowExerciseHint] = React.useState(false);
  const [showExerciseSolution, setShowExerciseSolution] = React.useState(false);
  const visualStory = React.useMemo(
    () => findVisualStoryForLesson(lesson.slug),
    [lesson.slug]
  );
  const [viewMode, setViewMode] = React.useState<"flow" | "workspace">(
    visualStory ? "flow" : "workspace"
  );
  const [flowStyle, setFlowStyle] = React.useState<"builder" | "diagram">("builder");
  const [liveStory, setLiveStory] = React.useState<VisualStory | null>(null);
  const [liveStoryError, setLiveStoryError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (viewMode !== "flow" || visualStory || !ready || liveStory || liveStoryError) return;
    let active = true;
    const provider = getClientProvider(engine);
    traceSqlPipeline(provider, sql).then((tr) => {
      if (!active) return;
      const built = buildStoryFromTrace(
        lesson.title,
        `${String(lesson.module.orderIndex).padStart(2, "0")} ${lesson.module.title}`,
        tr,
        sql
      );
      if (built) setLiveStory(built);
      else setLiveStoryError(tr.reason || "Run this lesson inside Editor & Guide for the interactive walkthrough.");
    });
    return () => {
      active = false;
    };
  }, [viewMode, visualStory, ready, liveStory, liveStoryError, engine, sql, lesson.title, lesson.module.orderIndex, lesson.module.title]);

  const activeFlowStory = visualStory ?? liveStory;

  const handleEngineChange = (next: SqlEngine) => {
    setEngine(next);
    setSql(next === "mysql" ? lesson.interactiveSqlMysql : lesson.interactiveSqlPg);
    setResult(null);
    setWalkthrough(null);
    setWalkthroughPlaying(false);
  };

  const handleRun = async () => {
    if (!sql.trim()) return;
    setRunning(true);
    try {
      const provider = getClientProvider(engine);
      const trace = await traceSqlPipeline(provider, sql);
      setResult(trace.finalResult);
      if (trace.finalResult.ok) {
        const plan = buildLessonWalkthrough(sql, trace);
        setWalkthrough(plan);
        setWalkthroughStep(0);
        setWalkthroughPlaying(plan.steps.length > 1);
      } else {
        setWalkthrough(null);
        setWalkthroughPlaying(false);
      }
    } finally {
      setRunning(false);
    }
  };

  const handleReplay = async () => {
    await reset();
    setSql(engine === "mysql" ? lesson.interactiveSqlMysql : lesson.interactiveSqlPg);
    setResult(null);
    setWalkthrough(null);
    setWalkthroughPlaying(false);
    setQuizChoice(null);
    setQuizFeedback(null);
    toast.success("Lesson sandbox reset");
  };

  const handleSaveNotes = async () => {
    const res = await fetch("/api/learn/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ lessonId: lesson.id, notes }),
    });
    if (res.ok) toast.success("Lesson notes saved");
    else toast.error("Sign in to save lesson notes.");
  };

  const handleCheckQuiz = async () => {
    const q = lesson.assessmentQuestions[0];
    if (!q || quizChoice === null) {
      toast.error("Select an answer choice first.");
      return;
    }
    const passed = quizChoice === q.correctIndex;
    setQuizFeedback(
      passed ? `Correct! ${q.explanation}` : `Not quite. ${q.explanation}`
    );

    if (passed) {
      const res = await fetch("/api/learn/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: lesson.id,
          completed: true,
          quizPassed: true,
          exerciseScore: 100,
        }),
      });
      setCompleted(true);
      if (res.ok) {
        const data = await res.json();
        if (data.xpResult?.awarded) {
          toast.success(`Lesson complete! +${data.xpResult.amount} XP earned.`);
        } else {
          toast.success("Lesson check passed!");
        }
      } else {
        toast.success("Lesson check passed! Sign in to persist completion & XP.");
      }
    }
  };

  const exercise = lesson.guidedExercises[0];
  const quiz = lesson.assessmentQuestions[0];

  const leftGuideContent = (
    <div className="space-y-5">
      <Card>
        <CardHeader className="pb-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-1.5">
              Concept Explanation
              <ScribbleBurst className="h-4 w-4 text-[#C4B5FD]" />
            </CardTitle>
            <ScribbleTag>plain words &amp; examples</ScribbleTag>
          </div>
        </CardHeader>
        <CardContent className="text-sm text-[#CBD5E1]">
          <RichSqlText text={lesson.explanationMd} />
        </CardContent>
      </Card>

      {lesson.syntaxExamples.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Syntax Comparison (PostgreSQL vs MySQL)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {lesson.syntaxExamples.map((ex, idx) => (
              <div key={idx} className="space-y-2.5 rounded-xl border border-white/[0.08] bg-[#0D1117] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-white">{ex.label}</p>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="h-6 px-2 text-[11px] text-[#67E8F9]"
                    onClick={() =>
                      setSql(engine === "mysql" ? ex.mysql : ex.postgresql)
                    }
                  >
                    Try in Editor
                  </Button>
                </div>
                <div className="space-y-2">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase text-[#7DD3FC]">PostgreSQL</span>
                    <SqlCodeBlock sql={ex.postgresql} language="postgresql" />
                  </div>
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono uppercase text-[#FDBA74]">MySQL 8.0</span>
                    <SqlCodeBlock sql={ex.mysql} language="mysql" />
                  </div>
                </div>
                {ex.note && (
                  <RichSqlText text={ex.note} className="text-xs text-[#9AA4B8]" />
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {exercise && (
        <Card className="border-[#8B5CF6]/30">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Guided Practice Exercise</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <RichSqlText text={exercise.prompt} className="text-[#E2E8F0]" />
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setSql(engine === "mysql" ? exercise.starterSqlMysql : exercise.starterSqlPg);
                }}
              >
                Load Starter into Editor
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowExerciseHint((v) => !v)}
              >
                <Lightbulb className="h-3.5 w-3.5 text-[#FBBF24]" />
                {showExerciseHint ? "Hide Hint" : "Show Hint"}
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowExerciseSolution((v) => !v)}
              >
                {showExerciseSolution ? "Hide Solution" : "View Solution"}
              </Button>
            </div>
            {showExerciseHint && (
              <div className="rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-2.5 text-xs text-[#FDE68A]">
                <RichSqlText text={exercise.hint} />
              </div>
            )}
            {showExerciseSolution && (
              <SqlCodeBlock
                sql={engine === "mysql" ? exercise.solutionMysql : exercise.solutionPg}
                language={engine}
                className="border-[#22C55E]/30"
              />
            )}
          </CardContent>
        </Card>
      )}

      {quiz && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">Lesson Check (+{lesson.xpReward} XP)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <RichSqlText text={quiz.prompt} className="text-sm text-[#F3F5F9]" />
            <div className="space-y-2">
              {quiz.choices.map((ch, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setQuizChoice(idx)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                    quizChoice === idx
                      ? "border-[#8B5CF6] bg-[#8B5CF6]/15 text-white"
                      : "border-white/[0.08] bg-[#0D1117] text-[#CBD5E1] hover:border-white/[0.18]"
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>
            <Button size="sm" onClick={handleCheckQuiz}>
              Verify Answer & Complete Lesson
            </Button>
            {quizFeedback && (
              <div
                className={`rounded-lg p-2.5 text-xs border ${
                  quizChoice === quiz.correctIndex
                    ? "border-[#22C55E]/30 bg-[#22C55E]/10 text-[#4ADE80]"
                    : "border-[#EF4444]/30 bg-[#EF4444]/10 text-[#F87171]"
                }`}
              >
                <RichSqlText text={quizFeedback} />
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );

  const editorToolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#10131B] px-3 py-2 shrink-0">
      <EngineSelector
        engine={engine}
        onChange={handleEngineChange}
        allowed={lesson.supportedEngines}
        version={engineVersion}
        error={initError}
      />
      <Button data-tour="lesson-run" size="sm" onClick={handleRun} disabled={!ready || running}>
        <Play className="h-3.5 w-3.5" />
        {running ? "Running..." : "Run Example"}
      </Button>
    </div>
  );

  const editorNode = (
    <div data-tour="lesson-editor" className="h-full min-h-0">
      <SqlMonacoEditor
        value={sql}
        onChange={setSql}
        engine={engine}
        tables={tables}
        onRun={handleRun}
        errorMessage={result && !result.ok ? result.error?.message : null}
        highlightedLines={
          walkthrough && walkthrough.steps[walkthroughStep]
            ? walkthrough.steps[walkthroughStep].lineNumbers
            : []
        }
      />
    </div>
  );

  const outputNode = walkthrough ? (
    <LessonExecutionWalkthrough
      walkthrough={walkthrough}
      activeIndex={walkthroughStep}
      onActiveIndexChange={setWalkthroughStep}
      playing={walkthroughPlaying}
      onPlayingChange={setWalkthroughPlaying}
    />
  ) : (
    <div className="h-full overflow-auto">
      <ResultTable
        result={result}
        emptyLabel="Click 'Run Example' (or Ctrl/Cmd + Enter) to execute and watch the step-by-step line animation."
      />
    </div>
  );

  const schemaAndNotesCard = (
    <Card className="overflow-hidden flex flex-col h-full min-h-0">
      <Tabs defaultValue="schema" className="flex flex-col h-full min-h-0">
        <div className="border-b border-white/[0.08] px-3 py-2 shrink-0">
          <TabsList>
            <TabsTrigger value="schema">Dataset Tables ({lesson.datasetSlug})</TabsTrigger>
            <TabsTrigger value="notes">Personal Notes</TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="schema" className="mt-0 flex-1 min-h-0">
          <SchemaExplorer
            tables={tables}
            onPreviewTable={async (tbl) => {
              const r = await previewTable(tbl);
              setWalkthrough(null);
              setWalkthroughPlaying(false);
              setResult(r);
            }}
          />
        </TabsContent>
        <TabsContent value="notes" className="mt-0 p-3 space-y-2.5 flex-1 overflow-y-auto">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={5}
            placeholder="Write your SQL takeaways or syntax reminders..."
            className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]"
          />
          <Button size="sm" variant="secondary" onClick={handleSaveNotes}>
            Save Notes
          </Button>
        </TabsContent>
      </Tabs>
    </Card>
  );

  return (
    <div className="space-y-4">
      {/* Top Breadcrumb + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href={`/learn/${lesson.module.slug}`}
            className="inline-flex items-center gap-1.5 text-xs text-[#9AA4B8] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Module {lesson.module.orderIndex}: {lesson.module.title}
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              {lesson.module.orderIndex}.{lesson.orderIndex} {lesson.title}
            </h1>
            {completed && (
              <Badge variant="success">
                <CheckCircle2 className="h-3 w-3" /> Completed
              </Badge>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div data-tour="lesson-mode-toggle" className="inline-flex items-center rounded-xl border border-white/[0.1] bg-[#10131B] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("flow")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === "flow"
                  ? "bg-[#8B5CF6] text-white shadow-sm"
                  : "text-[#9AA4B8] hover:text-white"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Visual Flow
            </button>
            <button
              type="button"
              onClick={() => setViewMode("workspace")}
              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === "workspace"
                  ? "bg-[#8B5CF6] text-white shadow-sm"
                  : "text-[#9AA4B8] hover:text-white"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              Editor &amp; Guide
            </button>
          </div>
          <Button
            size="sm"
            variant="outline"
            disabled={!lesson.prevLesson}
            onClick={() =>
              lesson.prevLesson &&
              router.push(`/learn/${lesson.module.slug}/${lesson.prevLesson.slug}`)
            }
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Previous
          </Button>
          <Button size="sm" variant="ghost" onClick={handleReplay}>
            <RotateCcw className="h-3.5 w-3.5" />
            Replay
          </Button>
          <Button
            size="sm"
            disabled={!lesson.nextLesson}
            onClick={() =>
              lesson.nextLesson &&
              router.push(`/learn/${lesson.module.slug}/${lesson.nextLesson.slug}`)
            }
          >
            Next
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Visual Flow Drafting Studio OR Classic Editor & Guide Split Workspace */}
      {viewMode === "flow" ? (
        <div className="space-y-4">
          {lesson.slug === "create-table" ? (
            <CreateTableFlowStudio
              onOpenEditor={(loadedSql) => {
                setSql(loadedSql);
                setViewMode("workspace");
              }}
            />
          ) : activeFlowStory ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center rounded-xl border border-white/[0.1] bg-[#10131B] p-0.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setFlowStyle("builder")}
                    className={`rounded-lg px-3 py-1 font-semibold transition-colors cursor-pointer ${
                      flowStyle === "builder"
                        ? "bg-[#8B5CF6] text-white shadow-sm"
                        : "text-[#9AA4B8] hover:text-white"
                    }`}
                  >
                    Step Builder
                  </button>
                  <button
                    type="button"
                    onClick={() => setFlowStyle("diagram")}
                    className={`rounded-lg px-3 py-1 font-semibold transition-colors cursor-pointer ${
                      flowStyle === "diagram"
                        ? "bg-[#8B5CF6] text-white shadow-sm"
                        : "text-[#9AA4B8] hover:text-white"
                    }`}
                  >
                    Flow Diagram
                  </button>
                </div>
                <span className="text-[11px] font-mono text-[#687389]">
                  {flowStyle === "builder"
                    ? "Progressive blueprint animation + Quiz Mode"
                    : "Interactive DATABASE → RESULT → APP flow canvas"}
                </span>
              </div>

              {flowStyle === "builder" ? (
                <StepByStepBuilderStudio
                  key={lesson.slug}
                  story={{
                    ...activeFlowStory,
                    moduleLabel: `${String(lesson.module.orderIndex).padStart(2, "0")} ${lesson.module.title}`,
                    title: lesson.title,
                  }}
                  onOpenEditor={(loadedSql) => {
                    setSql(loadedSql);
                    setViewMode("workspace");
                  }}
                />
              ) : (
                <SqlFlowStudio
                  story={{
                    ...activeFlowStory,
                    moduleLabel: `${String(lesson.module.orderIndex).padStart(2, "0")} ${lesson.module.title}`,
                    title: lesson.title,
                  }}
                  onOpenEditor={(loadedSql) => {
                    setSql(loadedSql);
                    setViewMode("workspace");
                  }}
                />
              )}
            </div>
          ) : (
            <Card className="p-8 text-center space-y-3 bg-[#151A24]">
              <p className="text-sm font-medium text-white">
                {liveStoryError
                  ? liveStoryError
                  : `Generating live Visual Flow for "${lesson.title}"...`}
              </p>
              {liveStoryError && (
                <Button size="sm" onClick={() => setViewMode("workspace")}>
                  <Code2 className="h-3.5 w-3.5" />
                  Open Editor &amp; Animated Walkthrough
                </Button>
              )}
            </Card>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#151A24] px-4 py-3 text-xs text-[#9AA4B8]">
            <span>
              Ready to write SQL yourself? Jump into the live editor, syntax comparisons, guided exercise, and +{lesson.xpReward} XP lesson check.
            </span>
            <Button size="sm" onClick={() => setViewMode("workspace")}>
              <Code2 className="h-3.5 w-3.5" />
              Open Live Editor &amp; Quiz
            </Button>
          </div>

          {/* Always show the full beginner-friendly Concept Explanation right below the Visual Flow! */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle className="flex items-center gap-1.5">
                  Concept Explanation — {lesson.title}
                  <ScribbleBurst className="h-4 w-4 text-[#C4B5FD]" />
                </CardTitle>
                <ScribbleTag>plain words &amp; examples</ScribbleTag>
              </div>
            </CardHeader>
            <CardContent className="text-sm text-[#CBD5E1]">
              <RichSqlText text={lesson.explanationMd} />
            </CardContent>
          </Card>
        </div>
      ) : isDesktop ? (
        <div className="h-[calc(100vh-10rem)] min-h-[680px]">
          <Group orientation="horizontal" className="h-full">
            <Panel defaultSize="46%" minSize="26%" maxSize="68%">
              <div className="h-full overflow-y-auto pr-2">{leftGuideContent}</div>
            </Panel>

            <ResizeHandle orientation="horizontal" />

            <Panel defaultSize="54%" minSize="30%">
              <Group orientation="vertical" className="h-full">
                <Panel defaultSize="33%" minSize="18%">
                  <Card className="overflow-hidden flex flex-col h-full min-h-0">
                    {editorToolbar}
                    <div className="flex-1 min-h-0">{editorNode}</div>
                  </Card>
                </Panel>

                <ResizeHandle orientation="vertical" />

                <Panel defaultSize="43%" minSize="20%">
                  <Card className="overflow-hidden flex flex-col h-full min-h-0">
                    {outputNode}
                  </Card>
                </Panel>

                <ResizeHandle orientation="vertical" />

                <Panel defaultSize="24%" minSize="12%">
                  {schemaAndNotesCard}
                </Panel>
              </Group>
            </Panel>
          </Group>
        </div>
      ) : (
        <div className="space-y-5">
          {leftGuideContent}
          <Card className="overflow-hidden flex flex-col">
            {editorToolbar}
            <div className="h-[240px]">{editorNode}</div>
            <div className="border-t border-white/[0.08] max-h-[360px] overflow-auto">
              {outputNode}
            </div>
          </Card>
          <div className="h-[300px]">{schemaAndNotesCard}</div>
        </div>
      )}
      <GuidedTour
        tourId="lesson"
        storageKey="queryquest_tour_lesson_v1"
        steps={LESSON_TOUR_STEPS}
        autoStart
        startDelayMs={900}
      />
    </div>
  );
}
