"use client";

import * as React from "react";
import { Group, Panel } from "react-resizable-panels";
import { motion } from "framer-motion";
import {
  Activity,
  LayoutGrid,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  Zap,
} from "lucide-react";
import { SqlFlowStudio } from "@/components/visual-studio/SqlFlowStudio";
import { QueryPlanVisualizer } from "@/components/sql/QueryPlanVisualizer";
import { ALL_DATASETS } from "@/data/datasets";
import {
  buildStoryFromTrace,
  CURATED_VISUAL_STORIES,
  type VisualStory,
} from "@/data/visual-stories";
import { toast } from "sonner";
import { getClientProvider, useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import {
  traceSqlPipeline,
  type PipelineTraceResult,
} from "@/lib/sql-engine/animator";
import { SqlMonacoEditor } from "./SqlMonacoEditor";
import { EngineSelector } from "./EngineSelector";
import { ResultTable } from "./ResultTable";
import {
  findHighlightLinesForStage,
  PipelineFlowGraph,
  STAGE_VISUAL_META,
  StageTheaterCanvas,
} from "./AnimatorStageVisuals";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ResizeHandle } from "@/components/ui/ResizeHandle";
import { MotionReveal } from "@/components/ui/MotionPrimitives";
import { ScribbleSparkle } from "@/components/ui/Scribbles";
import { useIsDesktop } from "@/lib/use-is-desktop";

interface AnimatorPreset {
  id: string;
  title: string;
  datasetSlug: string;
  badge: string;
  sql: string;
}

const PRESETS: AnimatorPreset[] = [
  {
    id: "pipeline-core",
    title: "Full Logical Pipeline (WHERE → GROUP BY → HAVING → ORDER)",
    datasetSlug: "company_hr",
    badge: "Classic",
    sql: `SELECT
  department_id,
  COUNT(*) AS headcount,
  ROUND(AVG(salary)) AS average_salary
FROM employees
WHERE salary > 50000
GROUP BY department_id
HAVING AVG(salary) > 95000
ORDER BY average_salary DESC;`,
  },
  {
    id: "join-filter",
    title: "INNER JOIN Matching & Filtering",
    datasetSlug: "company_hr",
    badge: "JOIN",
    sql: `SELECT
  e.name,
  d.name AS department,
  e.salary
FROM employees e
INNER JOIN departments d ON e.department_id = d.id
WHERE e.salary >= 120000
ORDER BY e.salary DESC;`,
  },
  {
    id: "left-join-nulls",
    title: "LEFT JOIN Preserving Unmatched Rows",
    datasetSlug: "company_hr",
    badge: "LEFT JOIN",
    sql: `SELECT
  e.name,
  d.name AS department,
  e.salary
FROM employees e
LEFT JOIN departments d ON e.department_id = d.id
ORDER BY e.id;`,
  },
  {
    id: "window-rank",
    title: "Window Functions (ROW_NUMBER + Partitioning)",
    datasetSlug: "company_hr",
    badge: "Window",
    sql: `SELECT
  name,
  department_id,
  salary,
  ROW_NUMBER() OVER (PARTITION BY department_id ORDER BY salary DESC) AS dept_rank
FROM employees
WHERE department_id IS NOT NULL
ORDER BY department_id, dept_rank;`,
  },
  {
    id: "ecommerce-orders",
    title: "E-Commerce High-Value Orders",
    datasetSlug: "ecommerce",
    badge: "Analytics",
    sql: `SELECT
  c.segment,
  COUNT(o.id) AS orders_count,
  SUM(o.total_amount) AS revenue
FROM customers c
INNER JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'completed'
GROUP BY c.segment
HAVING SUM(o.total_amount) > 1000
ORDER BY revenue DESC;`,
  },
];

interface PlaybackConsoleProps {
  trace: PipelineTraceResult;
  activeIndex: number;
  playing: boolean;
  looping: boolean;
  speedMs: number;
  onPrev: () => void;
  onTogglePlay: () => void;
  onNext: () => void;
  onReplay: () => void;
  onToggleLoop: () => void;
  onChangeSpeed: (ms: number) => void;
  onSelectStage: (idx: number) => void;
}

function PlaybackConsole({
  trace,
  activeIndex,
  playing,
  looping,
  speedMs,
  onPrev,
  onTogglePlay,
  onNext,
  onReplay,
  onToggleLoop,
  onChangeSpeed,
  onSelectStage,
}: PlaybackConsoleProps) {
  const stage = trace.stages[activeIndex];
  const stageColor = stage ? STAGE_VISUAL_META[stage.stage].color : "#22D3EE";
  const progressPct =
    trace.stages.length > 0
      ? Math.round(((activeIndex + 1) / trace.stages.length) * 100)
      : 0;

  return (
    <div className="space-y-3.5">
      {/* Animated Stage Progress Scrubber */}
      <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{
            background: `linear-gradient(90deg, #8B5CF6, ${stageColor})`,
          }}
          animate={{ width: `${progressPct}%` }}
          transition={{ type: "spring", stiffness: 260, damping: 26 }}
        />
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Button
            size="icon"
            variant="secondary"
            className="h-8 w-8"
            onClick={onPrev}
            disabled={activeIndex === 0}
            title="Previous stage"
          >
            <SkipBack className="h-3.5 w-3.5" />
          </Button>
          <Button size="sm" onClick={onTogglePlay} className="h-8">
            {playing ? (
              <Pause className="h-3.5 w-3.5" />
            ) : (
              <Play className="h-3.5 w-3.5" />
            )}
            {playing ? "Pause" : "Play"}
          </Button>
          <Button
            size="icon"
            variant="secondary"
            className="h-8 w-8"
            onClick={onNext}
            disabled={activeIndex >= trace.stages.length - 1}
            title="Next stage"
          >
            <SkipForward className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-8 w-8"
            onClick={onReplay}
            title="Replay from Stage 1"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
          <button
            type="button"
            onClick={onToggleLoop}
            title="Toggle Loop Playback"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
              looping
                ? "border-[#22D3EE]/45 bg-[#22D3EE]/15 text-[#67E8F9]"
                : "border-white/[0.08] bg-[#151A24] text-[#9AA4B8] hover:text-white"
            }`}
          >
            <Repeat className="h-3 w-3" />
            Loop
          </button>
        </div>

        <div className="flex items-center gap-1 text-xs">
          <span className="text-[#9AA4B8]">Speed:</span>
          {[
            { label: "0.5x", ms: 2600 },
            { label: "1x", ms: 1600 },
            { label: "1.5x", ms: 1100 },
            { label: "2x", ms: 750 },
          ].map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => onChangeSpeed(s.ms)}
              className={`rounded px-2 py-1 font-mono cursor-pointer transition-colors ${
                speedMs === s.ms
                  ? "bg-[#8B5CF6]/25 text-[#C4B5FD]"
                  : "text-[#9AA4B8] hover:text-white"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Animated Pipeline Graph */}
      <PipelineFlowGraph
        stages={trace.stages}
        activeIndex={activeIndex}
        playing={playing}
        onSelectStage={onSelectStage}
      />
    </div>
  );
}

export function SqlExecutionAnimator() {
  const isDesktop = useIsDesktop();
  const [selectedPreset, setSelectedPreset] = React.useState(PRESETS[0]);
  const [sql, setSql] = React.useState(PRESETS[0].sql);
  const {
    engine,
    setEngine,
    datasetSlug,
    setDatasetSlug,
    ready,
    initError,
    engineVersion,
    tables,
  } = useSqlEngine("postgresql", PRESETS[0].datasetSlug);

  const [trace, setTrace] = React.useState<PipelineTraceResult | null>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [looping, setLooping] = React.useState(false);
  const [speedMs, setSpeedMs] = React.useState(2600);
  const [loading, setLoading] = React.useState(false);
  const [showDataBars, setShowDataBars] = React.useState(true);
  const [showDroppedRows, setShowDroppedRows] = React.useState(true);
  const [studioMode, setStudioMode] = React.useState<"flow" | "theater" | "explain">("flow");
  const [selectedStoryId, setSelectedStoryId] = React.useState(
    CURATED_VISUAL_STORIES[0].id
  );
  const [customStory, setCustomStory] = React.useState<VisualStory | null>(null);
  const [customFlowSql, setCustomFlowSql] = React.useState(
    "SELECT name, salary, department_id FROM employees WHERE salary >= 90000 ORDER BY salary DESC;"
  );
  const [customTracing, setCustomTracing] = React.useState(false);
  const pendingCustomTraceRef = React.useRef(false);

  const activeStory =
    (selectedStoryId === "__custom__" && customStory) ||
    CURATED_VISUAL_STORIES.find((s) => s.id === selectedStoryId) ||
    CURATED_VISUAL_STORIES[0];

  const detectDatasetForSql = React.useCallback(
    (query: string): string | null => {
      const lower = query.toLowerCase();
      const tableRefs = Array.from(
        lower.matchAll(/\b(?:from|join)\s+([a-z_][a-z0-9_]*)/g)
      ).map((m) => m[1]);
      if (tableRefs.length === 0) return null;

      const currentDef = ALL_DATASETS.find((d) => d.slug === datasetSlug);
      if (
        currentDef &&
        tableRefs.every((ref) =>
          currentDef.tables.some((t) => t.name.toLowerCase() === ref)
        )
      ) {
        return currentDef.slug;
      }

      let bestSlug: string | null = null;
      let bestScore = 0;
      for (const ds of ALL_DATASETS) {
        const score = tableRefs.filter((ref) =>
          ds.tables.some((t) => t.name.toLowerCase() === ref)
        ).length;
        if (score > bestScore) {
          bestScore = score;
          bestSlug = ds.slug;
        }
      }
      return bestScore > 0 ? bestSlug : null;
    },
    [datasetSlug]
  );

  const executeCustomFlowTrace = React.useCallback(
    async (targetDatasetSlug: string) => {
      setCustomTracing(true);
      try {
        const provider = getClientProvider(engine);
        const res = await traceSqlPipeline(provider, customFlowSql);
        if (!res.finalResult.ok) {
          toast.error(res.finalResult.error?.message || "Fix SQL error to visualize.");
          return;
        }
        const built = buildStoryFromTrace(
          "Custom Live Query",
          `${targetDatasetSlug} · ${engine === "mysql" ? "MySQL 8.0" : "PostgreSQL"}`,
          res,
          customFlowSql
        );
        if (!built) {
          toast.error(res.reason || "Query could not be broken into visual stages.");
          return;
        }
        setCustomStory(built);
        setSelectedStoryId("__custom__");
        toast.success(
          `Generated ${built.steps.length}-step interactive flow on "${targetDatasetSlug}"!`
        );
      } finally {
        setCustomTracing(false);
      }
    },
    [engine, customFlowSql]
  );

  const handleTraceCustomFlow = async () => {
    if (!customFlowSql.trim()) return;
    const detected = detectDatasetForSql(customFlowSql);
    if (detected && detected !== datasetSlug) {
      pendingCustomTraceRef.current = true;
      setCustomTracing(true);
      setDatasetSlug(detected);
      setTrace(null);
      toast.info(`Auto-switched dataset to "${detected}" for your query...`);
      return;
    }
    if (!ready) {
      pendingCustomTraceRef.current = true;
      return;
    }
    await executeCustomFlowTrace(datasetSlug);
  };

  React.useEffect(() => {
    if (!pendingCustomTraceRef.current || !ready) return;
    pendingCustomTraceRef.current = false;
    const id = requestAnimationFrame(() => {
      void executeCustomFlowTrace(datasetSlug);
    });
    return () => cancelAnimationFrame(id);
  }, [ready, datasetSlug, executeCustomFlowTrace]);

  const runTrace = React.useCallback(async () => {
    if (!ready) return;
    setLoading(true);
    setPlaying(false);
    try {
      const provider = getClientProvider(engine);
      const res = await traceSqlPipeline(provider, sql);
      setTrace(res);
      setActiveIndex(0);
      if (res.visualizable && res.stages.length > 0) {
        setPlaying(true);
      } else if (!res.finalResult.ok) {
        toast.error("Fix SQL syntax error to animate.");
      }
    } finally {
      setLoading(false);
    }
  }, [ready, engine, sql]);

  // Auto-run once dataset/engine finishes initializing
  React.useEffect(() => {
    if (!ready || trace) return;
    let active = true;
    const provider = getClientProvider(engine);
    traceSqlPipeline(provider, sql).then((res) => {
      if (!active) return;
      setTrace(res);
      setActiveIndex(0);
      if (res.visualizable && res.stages.length > 0) {
        setPlaying(true);
      }
    });
    return () => {
      active = false;
    };
  }, [ready, trace, engine, sql]);

  React.useEffect(() => {
    if (!playing || !trace?.visualizable || trace.stages.length === 0) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => {
        if (prev >= trace.stages.length - 1) {
          if (looping) return 0;
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => clearInterval(timer);
  }, [playing, looping, trace, speedMs]);

  const handleSelectPreset = (preset: AnimatorPreset) => {
    setSelectedPreset(preset);
    setSql(preset.sql);
    setDatasetSlug(preset.datasetSlug);
    setTrace(null);
    setPlaying(false);
  };

  const currentStage =
    trace?.visualizable && trace.stages.length > 0
      ? trace.stages[activeIndex]
      : undefined;

  const highlightedLines = React.useMemo(
    () => findHighlightLinesForStage(sql, currentStage),
    [sql, currentStage]
  );

  const renderStageBody = () => {
    if (!trace) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-8 gap-3 text-sm text-[#9AA4B8]">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
            className="h-9 w-9 rounded-full border-2 border-[#22D3EE]/30 border-t-[#22D3EE]"
          />
          <span>Initializing sandbox dataset and building execution pipeline...</span>
        </div>
      );
    }

    if (!trace.visualizable || !currentStage) {
      return (
        <div className="flex flex-col flex-1 min-h-0">
          <div className="border-b border-[#F59E0B]/30 bg-[#F59E0B]/10 p-4 text-xs text-[#FDE68A]">
            {trace.reason}
          </div>
          <div className="flex-1 min-h-0 overflow-auto">
            <ResultTable result={trace.finalResult} />
          </div>
        </div>
      );
    }

    return (
      <StageTheaterCanvas
        stages={trace.stages}
        activeIndex={activeIndex}
        playing={playing}
        showDataBars={showDataBars}
        showDroppedRows={showDroppedRows}
        onToggleDataBars={() => setShowDataBars((v) => !v)}
        onToggleDroppedRows={() => setShowDroppedRows((v) => !v)}
      />
    );
  };

  const consoleProps =
    trace?.visualizable && trace.stages.length > 0
      ? {
          trace,
          activeIndex,
          playing,
          looping,
          speedMs,
          onPrev: () => {
            setPlaying(false);
            setActiveIndex((i) => Math.max(0, i - 1));
          },
          onTogglePlay: () => {
            if (activeIndex >= trace.stages.length - 1) {
              setActiveIndex(0);
            }
            setPlaying((p) => !p);
          },
          onNext: () => {
            setPlaying(false);
            setActiveIndex((i) => Math.min(trace.stages.length - 1, i + 1));
          },
          onReplay: () => {
            setActiveIndex(0);
            setPlaying(true);
          },
          onToggleLoop: () => setLooping((l) => !l),
          onChangeSpeed: setSpeedMs,
          onSelectStage: (idx: number) => {
            setPlaying(false);
            setActiveIndex(idx);
          },
        }
      : null;

  return (
    <div className="space-y-5">
      <MotionReveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-[#22D3EE]" />
              Visual SQL Execution Animator
              <ScribbleSparkle className="h-4 w-4 text-[#FBBF24]" />
            </h1>
            <p className="text-sm text-[#9AA4B8]">
              Watch PostgreSQL & MySQL transform rows stage-by-stage with synchronized SQL line spotlights, join beams, group buckets, and row filters.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center rounded-xl border border-white/[0.1] bg-[#10131B] p-0.5">
              <button
                type="button"
                onClick={() => setStudioMode("flow")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  studioMode === "flow"
                    ? "bg-[#8B5CF6] text-white shadow-sm"
                    : "text-[#9AA4B8] hover:text-white"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Flow Canvas
              </button>
              <button
                type="button"
                onClick={() => setStudioMode("theater")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  studioMode === "theater"
                    ? "bg-[#8B5CF6] text-white shadow-sm"
                    : "text-[#9AA4B8] hover:text-white"
                }`}
              >
                <Zap className="h-3.5 w-3.5" />
                Stage VFX Theater
              </button>
              <button
                type="button"
                onClick={() => setStudioMode("explain")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  studioMode === "explain"
                    ? "bg-[#8B5CF6] text-white shadow-sm"
                    : "text-[#9AA4B8] hover:text-white"
                }`}
              >
                <Activity className="h-3.5 w-3.5" />
                EXPLAIN Plan
              </button>
            </div>
            <EngineSelector
              engine={engine}
              onChange={(e) => {
                setEngine(e);
                setTrace(null);
              }}
              version={engineVersion}
              error={initError}
            />
          </div>
        </div>
      </MotionReveal>

      {studioMode === "explain" ? (
        <QueryPlanVisualizer engine={engine} ready={ready} initialSql={sql} />
      ) : studioMode === "flow" ? (
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-2 rounded-xl border border-white/[0.08] bg-[#151A24] p-2.5">
            <select
              value={datasetSlug}
              onChange={(e) => {
                setDatasetSlug(e.target.value);
                setTrace(null);
              }}
              aria-label="Select sandbox dataset"
              className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-2.5 py-1.5 text-xs font-mono text-[#67E8F9] focus:outline-none focus:ring-1 focus:ring-[#22D3EE] shrink-0"
            >
              {ALL_DATASETS.map((ds) => (
                <option key={ds.slug} value={ds.slug} className="bg-[#0D1117] text-white">
                  {ds.slug}
                </option>
              ))}
            </select>
            <input
              value={customFlowSql}
              onChange={(e) => setCustomFlowSql(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  void handleTraceCustomFlow();
                }
              }}
              placeholder="Paste any SELECT query to auto-generate a live Flow Canvas..."
              className="flex-1 rounded-lg border border-white/[0.08] bg-[#0D1117] px-3 py-1.5 font-mono text-xs text-[#E2E8F0] focus:outline-none focus:ring-1 focus:ring-[#22D3EE]"
            />
            <Button
              size="sm"
              onClick={handleTraceCustomFlow}
              disabled={customTracing}
              className="shrink-0"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {customTracing ? "Tracing..." : "Visualize My SQL"}
            </Button>
          </div>
          <SqlFlowStudio
            story={activeStory}
            stories={
              customStory
                ? [customStory, ...CURATED_VISUAL_STORIES]
                : CURATED_VISUAL_STORIES
            }
            onSelectStory={setSelectedStoryId}
            onOpenEditor={(loadedSql) => {
              setSql(loadedSql);
              setStudioMode("theater");
              setTrace(null);
            }}
          />
        </div>
      ) : (
        <>
          {/* Presets Strip */}
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => {
          const isSelected = selectedPreset.id === p.id;
          return (
            <motion.button
              key={p.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleSelectPreset(p)}
              className={`relative rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer flex items-center gap-2 ${
                isSelected
                  ? "border-[#8B5CF6] bg-[#8B5CF6]/15 text-white shadow-[0_0_18px_rgba(139,92,246,0.2)]"
                  : "border-white/[0.08] bg-[#151A24] text-[#9AA4B8] hover:text-white"
              }`}
            >
              {isSelected && (
                <motion.span
                  layoutId="animator-preset-pill"
                  transition={{ type: "spring", stiffness: 360, damping: 28 }}
                  className="absolute inset-0 rounded-xl border border-[#8B5CF6]/60 pointer-events-none"
                />
              )}
              <Badge variant="muted" className="text-[10px]">
                {p.badge}
              </Badge>
              <span>{p.title}</span>
            </motion.button>
          );
        })}
      </div>

      {isDesktop ? (
        <div className="h-[calc(100vh-14.5rem)] min-h-[600px]">
          <Group orientation="horizontal" className="h-full">
            <Panel defaultSize="44%" minSize="28%" maxSize="65%">
              <Group orientation="vertical" className="h-full">
                <Panel defaultSize="52%" minSize="24%">
                  <Card className="flex flex-col overflow-hidden h-full min-h-0">
                    <CardHeader className="py-3 px-4 border-b border-white/[0.08] flex-row items-center justify-between space-y-0 shrink-0">
                      <CardTitle className="text-sm flex items-center gap-2">
                        <span>Query ({datasetSlug})</span>
                        {currentStage && (
                          <span
                            className="inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold"
                            style={{
                              backgroundColor:
                                STAGE_VISUAL_META[currentStage.stage].softBg,
                              color: STAGE_VISUAL_META[currentStage.stage].color,
                            }}
                          >
                            {currentStage.stage} active
                          </span>
                        )}
                      </CardTitle>
                      <Button size="sm" onClick={runTrace} disabled={!ready || loading}>
                        <Play className="h-3.5 w-3.5" />
                        {loading ? "Tracing..." : "Trace & Animate"}
                      </Button>
                    </CardHeader>
                    <div className="flex-1 min-h-0">
                      <SqlMonacoEditor
                        value={sql}
                        onChange={setSql}
                        engine={engine}
                        tables={tables}
                        onRun={runTrace}
                        highlightedLines={highlightedLines}
                      />
                    </div>
                  </Card>
                </Panel>

                {consoleProps && (
                  <>
                    <ResizeHandle orientation="vertical" />
                    <Panel defaultSize="48%" minSize="24%">
                      <Card className="h-full overflow-y-auto bg-[#10131B] p-4">
                        <PlaybackConsole {...consoleProps} />
                      </Card>
                    </Panel>
                  </>
                )}
              </Group>
            </Panel>

            <ResizeHandle orientation="horizontal" />

            <Panel defaultSize="56%" minSize="30%">
              <Card className="h-full flex flex-col overflow-hidden">
                {renderStageBody()}
              </Card>
            </Panel>
          </Group>
        </div>
      ) : (
        <div className="grid gap-6">
          <Card className="flex flex-col overflow-hidden">
            <CardHeader className="py-3 px-4 border-b border-white/[0.08] flex-row items-center justify-between space-y-0">
              <CardTitle className="text-sm">Query ({datasetSlug})</CardTitle>
              <Button size="sm" onClick={runTrace} disabled={!ready || loading}>
                <Play className="h-3.5 w-3.5" />
                {loading ? "Tracing..." : "Trace & Animate"}
              </Button>
            </CardHeader>
            <div className="h-[260px]">
              <SqlMonacoEditor
                value={sql}
                onChange={setSql}
                engine={engine}
                tables={tables}
                onRun={runTrace}
                highlightedLines={highlightedLines}
              />
            </div>

            {consoleProps && (
              <div className="border-t border-white/[0.08] bg-[#10131B] p-4">
                <PlaybackConsole {...consoleProps} />
              </div>
            )}
          </Card>

          <Card className="flex flex-col overflow-hidden min-h-[440px]">
            {renderStageBody()}
          </Card>
        </div>
      )}
        </>
      )}
    </div>
  );
}
