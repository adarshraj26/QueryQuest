"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  Copy,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Table2,
  XCircle,
  CheckCircle2,
} from "lucide-react";
import { toast } from "sonner";
import type { VisualStory, VisualStoryStep } from "@/data/visual-stories";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface StepByStepBuilderStudioProps {
  story: VisualStory;
  onOpenEditor?: (sql: string) => void;
}

const SPEED_OPTIONS = [
  { label: "0.5x", ms: 3800 },
  { label: "1x", ms: 2400 },
  { label: "1.5x", ms: 1500 },
];

/**
 * Renders inline `backtick` SQL chips and **bold** spans cleanly.
 */
function NarrativeText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, idx) => {
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code
              key={idx}
              className="mx-0.5 rounded px-1.5 py-0.5 font-mono text-[12px] font-semibold"
              style={{
                backgroundColor: "color-mix(in srgb, var(--accent-secondary) 16%, transparent)",
                color: "var(--accent-secondary)",
              }}
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={idx} style={{ color: "var(--text-primary)" }}>
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </>
  );
}

/**
 * Universal Step-by-Step Animated SQL Construction Studio.
 * Transforms any VisualStory into a progressive build sequence starting from a
 * clean blueprint frame, highlighting every newly added column, row, and SQL line!
 */
export function StepByStepBuilderStudio({
  story,
  onOpenEditor,
}: StepByStepBuilderStudioProps) {
  const { theme } = useTheme();
  const isLight = theme.mode === "light";

  // Prepend a clean "Blueprint Start" step so users ALWAYS experience building from scratch!
  const allSteps: VisualStoryStep[] = React.useMemo(() => {
    const startStep: VisualStoryStep = {
      id: `${story.id}-blueprint-start`,
      label: "Empty Blueprint",
      heading: `Start: Prepare "${story.dbTableName}"`,
      phase: "CONCEPT",
      paragraphs: [
        `Before running **${story.title}**, we start with an empty result frame pointing at \`${story.dbTableName}\`. Click **Next** (or **Auto-Play**) to watch columns, rules, and rows build step by step!`,
      ],
      sql: `-- Ready to build: ${story.title}\n-- Source table: ${story.dbTableName} (${story.dbColumns.length} cols)`,
      resultColumns: [],
      resultRows: [],
      resultAnnotation: "0 rows · click Next to build",
      appSortLabel: "Blueprint",
      flowBadgeText: "ready to build",
    };
    return [startStep, ...story.steps];
  }, [story]);

  const [stepIdx, setStepIdx] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [speedIdx, setSpeedIdx] = React.useState(1);
  const [hideSqlQuiz, setHideSqlQuiz] = React.useState(false);
  const [focusedRowId, setFocusedRowId] = React.useState<string | null>(null);
  const [expanded, setExpanded] = React.useState(false);

  const step = allSteps[Math.min(stepIdx, allSteps.length - 1)];
  const prevStep = stepIdx > 0 ? allSteps[stepIdx - 1] : null;
  const isStart = stepIdx === 0;
  const isLast = stepIdx === allSteps.length - 1;

  // Identify newly introduced columns & rows vs previous step for pop-in highlights!
  const prevCols = new Set(prevStep?.resultColumns ?? []);
  const prevRowIds = new Set((prevStep?.resultRows ?? []).map((r) => r.id));
  const dimmedIds = new Set(step.dbDimIds ?? []);

  const prevSqlLines = new Set(
    (prevStep?.sql ?? "")
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
  );
  const sqlLines = step.sql.split("\n").map((text) => ({
    text,
    isNew: !isStart && text.trim().length > 0 && !prevSqlLines.has(text.trim()),
  }));

  // Auto-play progression
  React.useEffect(() => {
    if (!playing) return;
    const ms = SPEED_OPTIONS[speedIdx]?.ms ?? 2400;
    const timer = window.setTimeout(() => {
      if (stepIdx < allSteps.length - 1) {
        setStepIdx((i) => i + 1);
      } else {
        setPlaying(false);
      }
    }, ms);
    return () => window.clearTimeout(timer);
  }, [playing, stepIdx, speedIdx, allSteps.length]);

  // Keyboard navigation
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "Escape" && expanded) {
        setExpanded(false);
      } else if (e.key === "ArrowRight") {
        setPlaying(false);
        setStepIdx((i) => Math.min(allSteps.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setPlaying(false);
        setStepIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [allSteps.length, expanded]);

  const surface = isLight
    ? "rgba(255,255,255,0.94)"
    : "color-mix(in srgb, var(--bg-card) 94%, transparent)";
  const inner = isLight
    ? "rgba(15,23,42,0.035)"
    : "color-mix(in srgb, var(--bg-editor) 92%, transparent)";
  const hairline = isLight
    ? "rgba(15,23,42,0.1)"
    : "color-mix(in srgb, var(--text-primary) 10%, transparent)";

  const handleCopySql = async () => {
    await navigator.clipboard.writeText(step.sql);
    toast.success("Copied step SQL!");
  };

  const progressPct = Math.round(((stepIdx + 1) / allSteps.length) * 100);
  const selectedRow =
    step.resultRows.find((r) => r.id === focusedRowId) ?? null;

  const studioContent = (
    <div
      className={`rounded-2xl overflow-hidden border flex flex-col ${
        expanded ? "w-full h-full max-w-[1440px] max-h-[92vh] shadow-2xl" : ""
      }`}
      style={{
        backgroundColor: surface,
        borderColor: hairline,
      }}
    >
      {/* Animated Top Progress Track */}
      <div className="h-[3px] w-full overflow-hidden" style={{ backgroundColor: hairline }}>
        <motion.div
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="h-full"
          style={{
            background: "linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))",
          }}
        />
      </div>

      {/* Top Stepper & Controls Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 border-b"
        style={{ backgroundColor: "var(--bg-sidebar)", borderColor: hairline }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {allSteps.map((s, idx) => {
            const active = idx === stepIdx;
            const done = idx < stepIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setFocusedRowId(null);
                  setStepIdx(idx);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: active
                    ? "color-mix(in srgb, var(--accent-primary) 22%, transparent)"
                    : done
                      ? "rgba(34,197,94,0.12)"
                      : inner,
                  border: active
                    ? "1px solid var(--accent-primary)"
                    : done
                      ? "1px solid rgba(34,197,94,0.35)"
                      : `1px solid ${hairline}`,
                  color: active
                    ? "var(--accent-primary)"
                    : done
                      ? "#4ADE80"
                      : "var(--text-muted)",
                }}
              >
                <span className="font-mono">{idx + 1}</span>
                <span className="hidden md:inline max-w-[110px] truncate">{s.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          {/* Speed chips */}
          <div className="hidden sm:inline-flex items-center rounded-lg border p-0.5 text-[10px] font-mono" style={{ borderColor: hairline, backgroundColor: inner }}>
            {SPEED_OPTIONS.map((sp, i) => (
              <button
                key={sp.label}
                type="button"
                onClick={() => setSpeedIdx(i)}
                className="px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                style={{
                  backgroundColor: i === speedIdx ? "color-mix(in srgb, var(--accent-primary) 22%, transparent)" : "transparent",
                  color: i === speedIdx ? "var(--accent-primary)" : "var(--text-muted)",
                }}
              >
                {sp.label}
              </button>
            ))}
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (isLast) setStepIdx(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Pause" : "Auto-Play"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setPlaying(false);
              setFocusedRowId(null);
              setStepIdx(0);
            }}
            title="Restart from blueprint"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setExpanded((e) => !e)}
            title={expanded ? "Exit fullscreen (Esc)" : "Expand full window"}
          >
            {expanded ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </Button>
        </div>
      </div>

      {/* Main Split Stage */}
      <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-12 items-stretch flex-1 overflow-y-auto">
        {/* LEFT: Progressive Table Construction Stage */}
        <div
          className="lg:col-span-7 relative rounded-2xl p-5 sm:p-6 flex flex-col items-center justify-center min-h-[380px] qq-drafting-grid overflow-hidden border"
          style={{ backgroundColor: inner, borderColor: hairline }}
        >
          {/* Status Chip */}
          <motion.div
            key={`status-${step.id}`}
            initial={{ opacity: 0, y: -8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-mono font-bold border"
            style={{
              backgroundColor: isStart
                ? inner
                : "color-mix(in srgb, var(--accent-secondary) 16%, transparent)",
              borderColor: isStart ? hairline : "var(--accent-secondary)",
              color: isStart ? "var(--text-muted)" : "var(--accent-secondary)",
            }}
          >
            <Sparkles className="h-3 w-3" />
            {step.resultAnnotation || `${step.resultRows.length} rows`}
          </motion.div>

          {/* Animated Building Table Box */}
          <motion.div
            layout
            className="w-full max-w-[600px] rounded-2xl overflow-hidden transition-all duration-300"
            style={{
              backgroundColor: isLight ? "#FFFFFF" : "#0D1117",
              border: isStart
                ? "2px dashed color-mix(in srgb, var(--accent-primary) 50%, transparent)"
                : isLast
                  ? "2px solid #22C55E"
                  : "2px solid var(--accent-primary)",
              boxShadow: isStart
                ? "none"
                : isLast
                  ? "0 0 32px -12px rgba(34,197,94,0.45)"
                  : "0 0 28px -12px color-mix(in srgb, var(--accent-primary) 45%, transparent)",
            }}
          >
            {/* Table Title Header */}
            <div
              className="flex items-center justify-between px-4 py-2.5 border-b"
              style={{
                borderColor: hairline,
                backgroundColor: isStart
                  ? "transparent"
                  : "color-mix(in srgb, var(--accent-primary) 12%, transparent)",
              }}
            >
              <div className="flex items-center gap-2 font-mono text-sm font-bold">
                <Table2
                  className="h-4 w-4"
                  style={{ color: isStart ? "var(--text-muted)" : "var(--accent-primary)" }}
                />
                <span>{isStart ? story.dbTableName : `${story.dbTableName} → result`}</span>
              </div>
              <div className="flex items-center gap-2 font-mono text-[10.5px]">
                {step.flowBadgeText && !isStart && (
                  <Badge variant="success" className="text-[10px]">
                    {step.flowBadgeText}
                  </Badge>
                )}
                <span style={{ color: "var(--text-muted)" }}>
                  {step.resultColumns.length} cols · {step.resultRows.length} rows
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="p-4 overflow-x-auto">
              <AnimatePresence mode="wait">
                {isStart ? (
                  <motion.div
                    key="blueprint-box"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    className="py-10 flex flex-col items-center justify-center text-center gap-3"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.07, 1], opacity: [0.5, 0.95, 0.5] }}
                      transition={{ duration: 2.2, repeat: Infinity }}
                      className="h-14 w-14 rounded-2xl border-2 border-dashed flex items-center justify-center"
                      style={{ borderColor: "var(--accent-primary)" }}
                    >
                      <Table2 className="h-6 w-6 opacity-70" style={{ color: "var(--accent-primary)" }} />
                    </motion.div>
                    <div className="space-y-1">
                      <p className="font-mono text-sm font-semibold">
                        Empty Query Output Frame
                      </p>
                      <p className="text-xs max-w-xs" style={{ color: "var(--text-muted)" }}>
                        Source <code className="font-mono">{story.dbTableName}</code> holds{" "}
                        <strong>{story.dbRows.length} rows</strong>. Click{" "}
                        <strong>Next</strong> to watch columns &amp; rows construct step by step!
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`table-${step.id}`}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-2 min-w-[340px]"
                  >
                    {/* Columns Header with "+ NEW" badge for newly added columns */}
                    <div
                      className="grid gap-2 px-2.5 pb-2 border-b"
                      style={{
                        borderColor: hairline,
                        gridTemplateColumns: `repeat(${Math.max(1, step.resultColumns.length)}, minmax(0, 1fr))`,
                      }}
                    >
                      {step.resultColumns.map((col, ci) => {
                        const isNewCol = !prevCols.has(col);
                        return (
                          <motion.div
                            key={col}
                            initial={isNewCol ? { opacity: 0, y: -12, scale: 0.9 } : false}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{ delay: isNewCol ? ci * 0.07 : 0, type: "spring", stiffness: 360 }}
                            className="flex flex-col gap-0.5 min-w-0"
                          >
                            <span
                              className="font-mono text-[10.5px] font-bold uppercase tracking-wider truncate"
                              style={{ color: isNewCol ? "var(--accent-secondary)" : "var(--text-muted)" }}
                            >
                              {col}
                            </span>
                            {isNewCol && (
                              <span className="inline-block w-fit rounded bg-[color:var(--accent-secondary)]/15 px-1 text-[8.5px] font-mono font-bold text-[color:var(--accent-secondary)]">
                                + added
                              </span>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Rows dropping/sliding in dynamically */}
                    <div className="space-y-1.5 max-h-[260px] overflow-y-auto pr-0.5">
                      {step.resultRows.map((row, rIdx) => {
                        const isNewRow = !prevRowIds.has(row.id);
                        const isDim = dimmedIds.has(row.id);
                        const isFocused = focusedRowId === row.id;
                        return (
                          <motion.button
                            key={row.id}
                            type="button"
                            layout
                            onClick={() => setFocusedRowId((cur) => (cur === row.id ? null : row.id))}
                            initial={isNewRow ? { opacity: 0, x: -16, scale: 0.96 } : false}
                            animate={{
                              opacity: isDim ? 0.45 : 1,
                              x: 0,
                              scale: isFocused ? 1.015 : 1,
                            }}
                            transition={{
                              delay: isNewRow ? Math.min(rIdx * 0.06, 0.36) : 0,
                              type: "spring",
                              stiffness: 320,
                              damping: 24,
                            }}
                            className="w-full grid gap-2 rounded-xl px-2.5 py-2 text-left font-mono text-xs border transition-colors cursor-pointer"
                            style={{
                              gridTemplateColumns: `repeat(${Math.max(1, step.resultColumns.length)}, minmax(0, 1fr))`,
                              backgroundColor: isFocused
                                ? "color-mix(in srgb, var(--accent-primary) 20%, transparent)"
                                : isDim
                                  ? "rgba(239,68,68,0.09)"
                                  : isNewRow
                                    ? "rgba(34,197,94,0.1)"
                                    : inner,
                              borderColor: isFocused
                                ? "var(--accent-primary)"
                                : isDim
                                  ? "rgba(239,68,68,0.35)"
                                  : isNewRow
                                    ? "rgba(34,197,94,0.35)"
                                    : hairline,
                            }}
                          >
                            {step.resultColumns.map((col) => {
                              const val = row.cells[col];
                              return (
                                <span
                                  key={col}
                                  className={`truncate ${
                                    val === null ? "italic opacity-55" : ""
                                  } ${isDim ? "line-through" : ""}`}
                                >
                                  {val === null || val === undefined ? "NULL" : String(val)}
                                </span>
                              );
                            })}
                          </motion.button>
                        );
                      })}

                      {step.resultRows.length === 0 && (
                        <div className="py-6 text-center text-xs font-mono opacity-60">
                          0 rows returned in this step.
                        </div>
                      )}
                    </div>

                    {/* Interactive Row Inspector bar when user clicks a row */}
                    {selectedRow && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="rounded-xl px-3 py-2 text-[11px] font-mono border flex flex-wrap items-center justify-between gap-2"
                        style={{
                          backgroundColor: "color-mix(in srgb, var(--accent-primary) 10%, transparent)",
                          borderColor: "var(--accent-primary)",
                        }}
                      >
                        <span className="truncate">
                          Inspecting <strong>{selectedRow.id}</strong>:{" "}
                          {Object.entries(selectedRow.cells)
                            .map(([k, v]) => `${k}=${v ?? "NULL"}`)
                            .join(" · ")}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px]">
                          {dimmedIds.has(selectedRow.id) ? (
                            <><XCircle className="h-3 w-3 text-rose-400" /> Filtered</>
                          ) : (
                            <><CheckCircle2 className="h-3 w-3 text-emerald-400" /> Active</>
                          )}
                        </span>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <p className="mt-4 text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
            Click any row to inspect · Use ← / → arrows · Click Auto-Play to watch it build!
          </p>
        </div>

        {/* RIGHT: Narrative + Quiz Toggle + Live SQL Diff */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div
            className="rounded-2xl p-5 space-y-3 border"
            style={{ backgroundColor: inner, borderColor: hairline }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold" style={{ color: "var(--text-muted)" }}>
                STEP {stepIdx + 1} / {allSteps.length}
              </span>
              <Badge variant="cyan">{step.phase}</Badge>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-2"
              >
                <h3 className="text-lg font-bold leading-snug">{step.heading}</h3>
                {step.paragraphs.map((p, idx) => (
                  <p key={idx} className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    <NarrativeText text={p} />
                  </p>
                ))}
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-2 pt-2">
              <Button
                size="sm"
                variant="outline"
                disabled={stepIdx === 0}
                onClick={() => {
                  setPlaying(false);
                  setStepIdx((i) => Math.max(0, i - 1));
                }}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </Button>
              <Button
                size="sm"
                onClick={() => {
                  setPlaying(false);
                  if (isLast) setStepIdx(0);
                  else setStepIdx((i) => i + 1);
                }}
                className="flex-1"
              >
                {isLast ? "Replay from Start" : `Next: ${allSteps[stepIdx + 1].label}`}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Live SQL Diff Card with "Hide SQL Quiz Mode" */}
          <div
            className="flex-1 rounded-2xl p-4 font-mono text-xs leading-6 border space-y-2.5"
            style={{ backgroundColor: inner, borderColor: hairline }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b" style={{ borderColor: hairline }}>
              <span className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: "var(--accent-secondary)" }}>
                Live SQL Blueprint
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHideSqlQuiz((h) => !h)}
                  className="inline-flex items-center gap-1 text-[10.5px] font-semibold cursor-pointer opacity-80 hover:opacity-100"
                  style={{ color: "var(--text-secondary)" }}
                  title="Hide SQL to test yourself first!"
                >
                  {hideSqlQuiz ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                  {hideSqlQuiz ? "Reveal SQL" : "Quiz Mode"}
                </button>
                <button
                  type="button"
                  onClick={handleCopySql}
                  className="inline-flex items-center gap-1 text-[10.5px] font-semibold cursor-pointer opacity-80 hover:opacity-100"
                  style={{ color: "var(--text-secondary)" }}
                >
                  <Copy className="h-3 w-3" /> Copy
                </button>
                {onOpenEditor && !isStart && (
                  <button
                    type="button"
                    onClick={() => onOpenEditor(step.sql)}
                    className="inline-flex items-center gap-1 text-[10.5px] font-semibold cursor-pointer hover:underline"
                    style={{ color: "var(--accent-primary)" }}
                  >
                    <Code2 className="h-3 w-3" /> Try in Editor
                  </button>
                )}
              </div>
            </div>

            {hideSqlQuiz ? (
              <div className="py-8 text-center space-y-2">
                <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  Can you mentally write the SQL for <strong>{step.label}</strong>?
                </p>
                <Button size="sm" variant="outline" onClick={() => setHideSqlQuiz(false)}>
                  <Eye className="h-3.5 w-3.5" /> Reveal SQL
                </Button>
              </div>
            ) : (
              <div className="space-y-0.5 overflow-x-auto">
                {sqlLines.map((ln, i) => (
                  <motion.div
                    key={`${step.id}-${i}`}
                    initial={ln.isNew ? { opacity: 0, x: -8 } : false}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: ln.isNew ? i * 0.05 : 0 }}
                    className="rounded px-2 py-0.5 whitespace-pre"
                    style={{
                      backgroundColor: ln.isNew
                        ? "color-mix(in srgb, var(--accent-primary) 18%, transparent)"
                        : "transparent",
                      borderLeft: ln.isNew
                        ? "2px solid var(--accent-primary)"
                        : "2px solid transparent",
                      color: ln.isNew ? "var(--text-primary)" : "var(--text-secondary)",
                      fontWeight: ln.isNew ? 600 : 400,
                    }}
                  >
                    {ln.text}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  if (expanded && typeof document !== "undefined") {
    return createPortal(
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
        {studioContent}
      </div>,
      document.body
    );
  }

  return studioContent;
}
