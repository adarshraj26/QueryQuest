"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowDown,
  ArrowUpDown,
  CheckCircle2,
  Database,
  Filter,
  GitMerge,
  Layers,
  ListFilter,
  Sparkles,
  Table2,
  TrendingUp,
  XCircle,
  Zap,
} from "lucide-react";
import type {
  AnimatedRow,
  ExecutionStage,
  PipelineStageType,
} from "@/lib/sql-engine/animator";
import { Badge } from "@/components/ui/badge";
import { RollingOdometer } from "@/components/vfx/GameFeelVfx";

export interface StageVisualMeta {
  color: string;
  softBg: string;
  border: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const STAGE_VISUAL_META: Record<PipelineStageType, StageVisualMeta> = {
  FROM: {
    color: "#38BDF8",
    softBg: "rgba(56, 189, 248, 0.14)",
    border: "rgba(56, 189, 248, 0.35)",
    label: "Load Source",
    icon: Database,
  },
  JOIN: {
    color: "#A855F7",
    softBg: "rgba(168, 85, 247, 0.14)",
    border: "rgba(168, 85, 247, 0.35)",
    label: "Merge Tables",
    icon: GitMerge,
  },
  WHERE: {
    color: "#F43F5E",
    softBg: "rgba(244, 63, 94, 0.14)",
    border: "rgba(244, 63, 94, 0.35)",
    label: "Row Filter",
    icon: Filter,
  },
  "GROUP BY": {
    color: "#8B5CF6",
    softBg: "rgba(139, 92, 246, 0.16)",
    border: "rgba(139, 92, 246, 0.38)",
    label: "Bucket Fold",
    icon: Layers,
  },
  HAVING: {
    color: "#F59E0B",
    softBg: "rgba(245, 158, 11, 0.15)",
    border: "rgba(245, 158, 11, 0.38)",
    label: "Group Gate",
    icon: ListFilter,
  },
  WINDOW: {
    color: "#EC4899",
    softBg: "rgba(236, 72, 153, 0.15)",
    border: "rgba(236, 72, 153, 0.38)",
    label: "Window Frame",
    icon: TrendingUp,
  },
  SELECT: {
    color: "#22D3EE",
    softBg: "rgba(34, 211, 238, 0.14)",
    border: "rgba(34, 211, 238, 0.35)",
    label: "Project Columns",
    icon: Table2,
  },
  DISTINCT: {
    color: "#14B8A6",
    softBg: "rgba(20, 184, 166, 0.14)",
    border: "rgba(20, 184, 166, 0.35)",
    label: "Deduplicate",
    icon: Sparkles,
  },
  "ORDER BY": {
    color: "#22C55E",
    softBg: "rgba(34, 197, 94, 0.14)",
    border: "rgba(34, 197, 94, 0.35)",
    label: "Sort Result",
    icon: ArrowUpDown,
  },
  LIMIT: {
    color: "#84CC16",
    softBg: "rgba(132, 204, 22, 0.14)",
    border: "rgba(132, 204, 22, 0.35)",
    label: "Slice Window",
    icon: Zap,
  },
};

const PARTITION_PALETTE = [
  "#22D3EE",
  "#8B5CF6",
  "#F59E0B",
  "#EC4899",
  "#22C55E",
  "#38BDF8",
];

/** Maps the active pipeline stage back to 1-indexed SQL line numbers for Monaco highlight. */
export function findHighlightLinesForStage(
  sql: string,
  stage?: ExecutionStage
): number[] {
  if (!stage || !sql.trim()) return [];
  const lines = sql.split("\n");
  const matched: number[] = [];

  const keywordForStage: Record<PipelineStageType, RegExp> = {
    FROM: /^\s*FROM\b/i,
    JOIN: /\bJOIN\b/i,
    WHERE: /^\s*WHERE\b/i,
    "GROUP BY": /^\s*GROUP\s+BY\b/i,
    HAVING: /^\s*HAVING\b/i,
    WINDOW: /\bOVER\s*\(/i,
    SELECT: /^\s*SELECT\b/i,
    DISTINCT: /\bDISTINCT\b/i,
    "ORDER BY": /^\s*ORDER\s+BY\b/i,
    LIMIT: /^\s*LIMIT\b/i,
  };

  const stopKeywords =
    /^\s*(SELECT|FROM|WHERE|GROUP\s+BY|HAVING|ORDER\s+BY|LIMIT|(?:INNER|LEFT|RIGHT|FULL|CROSS)?\s*JOIN)\b/i;

  const targetRegex = keywordForStage[stage.stage];
  let capturingSelectBlock = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (stage.stage === "SELECT" || stage.stage === "DISTINCT") {
      if (/^\s*SELECT\b/i.test(line)) {
        capturingSelectBlock = true;
        matched.push(i + 1);
        continue;
      }
      if (capturingSelectBlock) {
        if (stopKeywords.test(line) && !/^\s*SELECT\b/i.test(line)) {
          capturingSelectBlock = false;
        } else {
          matched.push(i + 1);
        }
      }
    } else if (targetRegex.test(line)) {
      matched.push(i + 1);
    }
  }

  return matched.length > 0 ? matched : [1];
}

interface PipelineFlowGraphProps {
  stages: ExecutionStage[];
  activeIndex: number;
  playing: boolean;
  onSelectStage: (index: number) => void;
}

export function PipelineFlowGraph({
  stages,
  activeIndex,
  playing,
  onSelectStage,
}: PipelineFlowGraphProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-semibold uppercase tracking-wider text-[#9AA4B8] flex items-center gap-1.5">
          <Zap className="h-3.5 w-3.5 text-[#22D3EE]" />
          Logical Execution Beam
        </span>
        <span className="font-mono text-[#687389]">
          Step {activeIndex + 1} of {stages.length}
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-y-2.5 gap-x-1">
        {stages.map((st, idx) => {
          const meta = STAGE_VISUAL_META[st.stage];
          const Icon = meta.icon;
          const isActive = idx === activeIndex;
          const isCompleted = idx < activeIndex;
          const isLast = idx === stages.length - 1;

          return (
            <React.Fragment key={`${st.stage}-${st.stepNumber}`}>
              <motion.button
                type="button"
                onClick={() => onSelectStage(idx)}
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className="relative rounded-xl border px-2.5 py-1.5 text-left transition-colors cursor-pointer overflow-hidden"
                style={{
                  borderColor: isActive
                    ? meta.color
                    : isCompleted
                    ? "rgba(34, 197, 94, 0.35)"
                    : "var(--border-subtle)",
                  backgroundColor: isActive
                    ? meta.softBg
                    : isCompleted
                    ? "rgba(34, 197, 94, 0.08)"
                    : "var(--bg-card)",
                  boxShadow: isActive ? `0 0 18px ${meta.softBg}` : undefined,
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="animator-stage-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl pointer-events-none"
                    style={{
                      border: `1.5px solid ${meta.color}`,
                    }}
                  />
                )}
                {isActive && playing && (
                  <motion.span
                    aria-hidden="true"
                    className="absolute inset-y-0 w-10 pointer-events-none opacity-45"
                    style={{
                      background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)`,
                    }}
                    initial={{ x: "-100%" }}
                    animate={{ x: "260%" }}
                    transition={{
                      duration: 1.35,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                  />
                )}
                <div className="relative z-10 flex items-center gap-1.5">
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded-md"
                    style={{
                      backgroundColor: isActive ? meta.color : meta.softBg,
                      color: isActive ? "#0B0D12" : meta.color,
                    }}
                  >
                    <Icon className="h-3 w-3" />
                  </span>
                  <div>
                    <div className="font-mono text-[11px] font-semibold leading-tight text-white">
                      {st.stepNumber}. {st.stage}
                    </div>
                    <div className="font-mono text-[10px] text-[#9AA4B8] leading-tight">
                      {st.stats.outputCount} row{st.stats.outputCount === 1 ? "" : "s"}
                    </div>
                  </div>
                </div>
              </motion.button>

              {!isLast && (
                <div className="relative flex items-center w-5 h-4 justify-center shrink-0">
                  <div
                    className="h-[2px] w-full rounded-full transition-colors duration-300"
                    style={{
                      backgroundColor:
                        idx < activeIndex
                          ? "rgba(34, 197, 94, 0.55)"
                          : "var(--border-subtle)",
                    }}
                  />
                  {idx === activeIndex - 1 || (idx === activeIndex && playing) ? (
                    <motion.span
                      aria-hidden="true"
                      className="absolute h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: meta.color,
                        boxShadow: `0 0 8px ${meta.color}`,
                      }}
                      initial={{ x: -8, opacity: 0 }}
                      animate={{ x: 8, opacity: [0, 1, 0] }}
                      transition={{
                        duration: 0.9,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                    />
                  ) : null}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

interface StageTheaterCanvasProps {
  stages: ExecutionStage[];
  activeIndex: number;
  playing: boolean;
  showDataBars: boolean;
  showDroppedRows: boolean;
  onToggleDataBars: () => void;
  onToggleDroppedRows: () => void;
}

export function StageTheaterCanvas({
  stages,
  activeIndex,
  playing,
  showDataBars,
  showDroppedRows,
  onToggleDataBars,
  onToggleDroppedRows,
}: StageTheaterCanvasProps) {
  const currentStage = stages[activeIndex];
  const meta = STAGE_VISUAL_META[currentStage.stage];
  const StageIcon = meta.icon;
  const isFinalStage = activeIndex === stages.length - 1;
  const [expandedBucket, setExpandedBucket] = React.useState<number | null>(0);

  const inputCount = Math.max(currentStage.stats.inputCount, 1);
  const outputCount = currentStage.stats.outputCount;
  const survivalPct = Math.min(
    100,
    Math.round((outputCount / inputCount) * 100)
  );
  const delta = outputCount - currentStage.stats.inputCount;

  const hasFilterableRows = currentStage.rows.some((r) => r.status === "filtered");
  const visibleRows = React.useMemo(() => {
    if (showDroppedRows || !hasFilterableRows) return currentStage.rows;
    return currentStage.rows.filter((r) => r.status !== "filtered");
  }, [currentStage.rows, showDroppedRows, hasFilterableRows]);

  // Compute numeric column maxima for animated proportionality bars
  const numericColumnMax = React.useMemo(() => {
    const maxMap: Record<string, number> = {};
    for (const col of currentStage.columns) {
      let max = 0;
      for (const row of currentStage.rows) {
        const raw = row.data[col];
        const num = typeof raw === "number" ? raw : Number(raw);
        if (
          raw !== null &&
          raw !== "" &&
          typeof raw !== "boolean" &&
          !Number.isNaN(num) &&
          Number.isFinite(num)
        ) {
          if (Math.abs(num) > max) max = Math.abs(num);
        }
      }
      if (max > 0 && !/^id$|_id$/i.test(col)) {
        maxMap[col] = max;
      }
    }
    return maxMap;
  }, [currentStage]);

  // Detect partition boundary colors for WINDOW stage
  const partitionColorByRowIndex = React.useMemo(() => {
    if (currentStage.stage !== "WINDOW") return {};
    const keyCol =
      currentStage.columns.find((c) => /department|category|segment|group/i.test(c)) ||
      currentStage.columns[1];
    if (!keyCol) return {};
    const map: Record<number, string> = {};
    const seen = new Map<string, string>();
    currentStage.rows.forEach((row, idx) => {
      const k = String(row.data[keyCol] ?? "NULL");
      if (!seen.has(k)) {
        seen.set(k, PARTITION_PALETTE[seen.size % PARTITION_PALETTE.length]);
      }
      map[idx] = seen.get(k)!;
    });
    return map;
  }, [currentStage]);

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={`${currentStage.stepNumber}-${currentStage.stage}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="relative flex flex-col flex-1 min-h-0 overflow-hidden"
      >
        {/* Ambient Morphing VFX Stage Aura */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-56 w-80 rounded-full blur-3xl opacity-25"
          style={{ backgroundColor: meta.color }}
          animate={{
            scale: playing ? [1, 1.15, 1] : 1,
            opacity: playing ? [0.18, 0.3, 0.18] : 0.16,
          }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Animated Stage Scanline Beam on Transition */}
        <motion.div
          aria-hidden="true"
          key={`beam-${currentStage.stepNumber}`}
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] z-20"
          style={{
            background: `linear-gradient(90deg, transparent, ${meta.color}, transparent)`,
            boxShadow: `0 0 14px ${meta.color}`,
          }}
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 1, opacity: [0.95, 0.95, 0] }}
          transition={{ duration: 0.85, ease: "easeOut" }}
        />

        {/* Stage Header + VFX Funnel Telemetry */}
        <div className="relative z-10 border-b border-white/[0.08] bg-[#10131B] p-4 space-y-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <motion.span
                initial={{ scale: 0.88 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 360, damping: 22 }}
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold font-mono border"
                style={{
                  backgroundColor: meta.softBg,
                  borderColor: meta.border,
                  color: meta.color,
                }}
              >
                <StageIcon className="h-3.5 w-3.5" />
                Stage {currentStage.stepNumber}/{stages.length}: {currentStage.stage}
              </motion.span>
              <h3 className="text-sm font-semibold text-white">
                {currentStage.title}
              </h3>
              {isFinalStage && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#22C55E]/40 bg-[#22C55E]/15 px-2 py-0.5 text-[10px] font-semibold text-[#4ADE80]"
                >
                  <Sparkles className="h-3 w-3" /> Final Output
                </motion.span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {hasFilterableRows && (
                <button
                  type="button"
                  onClick={onToggleDroppedRows}
                  className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    showDroppedRows
                      ? "border-[#F43F5E]/40 bg-[#F43F5E]/12 text-[#FDA4AF]"
                      : "border-white/[0.08] bg-[#151A24] text-[#9AA4B8] hover:text-white"
                  }`}
                >
                  {showDroppedRows ? "X-Ray: Showing Drops" : "Only Kept Rows"}
                </button>
              )}
              <button
                type="button"
                onClick={onToggleDataBars}
                className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                  showDataBars
                    ? "border-[#22D3EE]/40 bg-[#22D3EE]/12 text-[#67E8F9]"
                    : "border-white/[0.08] bg-[#151A24] text-[#9AA4B8] hover:text-white"
                }`}
              >
                {showDataBars ? "Data Bars: On" : "Data Bars: Off"}
              </button>
            </div>
          </div>

          <p className="text-xs text-[#9AA4B8] leading-relaxed">
            {currentStage.explanation}
          </p>

          {/* Throughput Funnel Meter & Active Clause Pill */}
          <div className="grid sm:grid-cols-[1fr_230px] gap-2.5 items-center">
            <div
              className="rounded-lg border px-3 py-1.5 font-mono text-xs flex items-center gap-2 overflow-x-auto"
              style={{
                borderColor: meta.border,
                backgroundColor: "var(--bg-editor)",
                color: meta.color,
              }}
            >
              <Zap className="h-3.5 w-3.5 shrink-0 opacity-85" />
              <span className="truncate">{currentStage.sqlHighlight}</span>
            </div>

            <div className="rounded-lg border border-white/[0.08] bg-[#0D1117] px-3 py-1.5 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-[#9AA4B8]">
                  Flow: <RollingOdometer value={currentStage.stats.inputCount} /> →{" "}
                  <strong className="text-white">
                    <RollingOdometer value={outputCount} />
                  </strong>
                </span>
                <span
                  style={{
                    color:
                      delta < 0 ? "#FB7185" : delta > 0 ? "#4ADE80" : meta.color,
                  }}
                >
                  {delta === 0
                    ? `${survivalPct}% kept`
                    : delta < 0
                    ? `${delta} filtered (${survivalPct}%)`
                    : `+${delta} expanded`}
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/[0.07] overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: `linear-gradient(90deg, ${meta.color}, #22D3EE)`,
                  }}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.max(survivalPct, 4)}%` }}
                  transition={{ duration: 0.55, ease: "easeOut" }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Stage-Specific Interactive Body */}
        {currentStage.groups && currentStage.groups.length > 0 ? (
          <div className="relative z-10 flex-1 overflow-y-auto p-4 space-y-3">
            <div className="flex items-center justify-between text-xs text-[#9AA4B8]">
              <span>
                Click any bucket to inspect all rows folded into that group&apos;s aggregate:
              </span>
              <Badge variant="muted">{currentStage.groups.length} buckets</Badge>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {currentStage.groups.map((grp, gIdx) => {
                const isOpen = expandedBucket === gIdx;
                return (
                  <motion.div
                    key={`${grp.groupKey}-${gIdx}`}
                    initial={{ opacity: 0, scale: 0.94, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{
                      delay: gIdx * 0.06,
                      type: "spring",
                      stiffness: 300,
                      damping: 24,
                    }}
                    onClick={() => setExpandedBucket(isOpen ? null : gIdx)}
                    className="rounded-xl border border-[#8B5CF6]/35 bg-[#0D1117] p-3.5 space-y-2.5 cursor-pointer hover:border-[#8B5CF6]/70 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#C4B5FD] flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5 text-[#8B5CF6]" />
                        Group: {grp.groupKey}
                      </span>
                      <Badge variant="default">{grp.members.length} rows → 1</Badge>
                    </div>

                    {/* Visual Input Member Chips Funneling In */}
                    <div className="rounded-lg border border-white/[0.06] bg-[#151A24]/70 p-2 space-y-1.5">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#687389]">
                        Source Rows in Bucket
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(isOpen ? grp.members : grp.members.slice(0, 4)).map(
                          (member, mIdx) => {
                            const previewVal =
                              member.name ??
                              member.id ??
                              Object.values(member)[0] ??
                              `Row ${mIdx + 1}`;
                            const extraMetric =
                              member.salary ??
                              member.total_amount ??
                              member.amount ??
                              null;
                            return (
                              <motion.span
                                key={mIdx}
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: gIdx * 0.06 + mIdx * 0.03 }}
                                className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#0D1117] px-2 py-0.5 font-mono text-[11px] text-[#CBD5E1]"
                              >
                                <span>{String(previewVal)}</span>
                                {extraMetric !== null && extraMetric !== undefined && (
                                  <span className="text-[#22D3EE]">
                                    ({String(extraMetric)})
                                  </span>
                                )}
                              </motion.span>
                            );
                          }
                        )}
                        {!isOpen && grp.members.length > 4 && (
                          <span className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px] text-[#9AA4B8]">
                            +{grp.members.length - 4} more
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Animated Collapse Arrow */}
                    <div className="flex items-center justify-center">
                      <motion.div
                        animate={{ y: [0, 3, 0] }}
                        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
                        className="inline-flex items-center gap-1 rounded-full bg-[#8B5CF6]/15 px-2.5 py-0.5 font-mono text-[10px] text-[#C4B5FD]"
                      >
                        <ArrowDown className="h-3 w-3" />
                        Aggregated Output
                      </motion.div>
                    </div>

                    {/* Glowing Aggregate Result */}
                    <div className="rounded-lg border border-[#22C55E]/35 bg-[#22C55E]/10 px-3 py-2 font-mono text-xs text-[#4ADE80] flex flex-wrap gap-x-4 gap-y-1">
                      {Object.entries(grp.aggregateRow).map(([k, v], kIdx) => (
                        <span key={`${k}-${kIdx}`}>
                          <span className="text-[#9AA4B8]">{k}: </span>
                          <span className="font-semibold">
                            {v === null ? "NULL" : String(v)}
                          </span>
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="relative z-10 flex-1 overflow-auto">
            {/* Stage Visual Callout Strip for JOIN / WHERE / WINDOW */}
            {currentStage.stage === "JOIN" && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#151A24]/60 px-4 py-2 text-[11px]">
                <span className="flex items-center gap-1.5 text-[#C4B5FD] font-medium">
                  <GitMerge className="h-3.5 w-3.5 text-[#A855F7]" />
                  Join Pairing Scanner:
                </span>
                <div className="flex items-center gap-3 font-mono">
                  <span className="inline-flex items-center gap-1 text-[#4ADE80]">
                    <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
                    {currentStage.rows.filter((r) => r.status === "matched").length} Matched Pairs
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#FBBF24]">
                    <span className="h-2 w-2 rounded-full bg-[#F59E0B]" />
                    {currentStage.rows.filter((r) => r.status === "unmatched").length} Outer NULL Padded
                  </span>
                </div>
              </div>
            )}

            {currentStage.stage === "WINDOW" && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-[#151A24]/60 px-4 py-2 text-[11px]">
                <span className="flex items-center gap-1.5 text-[#F9A8D4] font-medium">
                  <TrendingUp className="h-3.5 w-3.5 text-[#EC4899]" />
                  Color bands on the left edge show independent PARTITION frames
                </span>
                <span className="font-mono text-[#9AA4B8]">Rows stay uncollapsed</span>
              </div>
            )}

            <table className="w-full border-collapse text-left font-mono text-xs">
              <thead className="sticky top-0 z-10 bg-[#151A24] border-b border-white/[0.08]">
                <tr>
                  <th className="px-3 py-2 text-[#687389] w-24">State</th>
                  {currentStage.columns.map((col, colIdx) => (
                    <th
                      key={`${col}-${colIdx}`}
                      className="px-3 py-2 text-[#CBD5E1] whitespace-nowrap"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {visibleRows.map((row: AnimatedRow, idx: number) => {
                  const filteredOut = row.status === "filtered";
                  const matched = row.status === "matched";
                  const unmatched = row.status === "unmatched";
                  const highlighted = row.status === "highlighted";
                  const partColor = partitionColorByRowIndex[idx];

                  return (
                    <motion.tr
                      key={`${currentStage.stepNumber}-${idx}`}
                      initial={{
                        opacity: 0,
                        x: matched ? -26 : filteredOut ? 0 : 12,
                        scaleY: filteredOut ? 1.05 : 1,
                        scale: 0.985,
                      }}
                      animate={{
                        opacity: filteredOut ? 0.52 : 1,
                        x: 0,
                        scaleY: filteredOut ? 0.94 : 1,
                        scale: 1,
                      }}
                      transition={{
                        duration: matched ? 0.38 : 0.28,
                        delay: Math.min(idx * 0.028, 0.38),
                        type: matched ? "spring" : "tween",
                        stiffness: 260,
                        damping: 20,
                      }}
                      className={
                        filteredOut
                          ? "bg-[#EF4444]/10 text-[#F87171]/80 line-through decoration-[#F43F5E]/80"
                          : matched
                          ? "bg-[#22C55E]/10 hover:bg-[#22C55E]/15 qq-weld-flash"
                          : unmatched
                          ? "bg-[#F59E0B]/10 hover:bg-[#F59E0B]/15 border-l-2 border-dashed border-[#F59E0B]/60"
                          : highlighted
                          ? "hover:bg-[#22D3EE]/[0.06]"
                          : "hover:bg-white/[0.03]"
                      }
                      style={
                        partColor
                          ? { boxShadow: `inset 4px 0 0 ${partColor}` }
                          : undefined
                      }
                    >
                      <td className="px-3 py-2 whitespace-nowrap">
                        {filteredOut ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#EF4444]/15 px-2 py-0.5 text-[10px] text-[#F87171] no-underline">
                            <XCircle className="h-3 w-3" /> Drop
                          </span>
                        ) : matched ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#22C55E]/15 px-2 py-0.5 text-[10px] text-[#4ADE80]">
                            <GitMerge className="h-3 w-3" /> Pair
                          </span>
                        ) : unmatched ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#F59E0B]/15 px-2 py-0.5 text-[10px] text-[#FBBF24]">
                            <CheckCircle2 className="h-3 w-3" /> Outer
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px]"
                            style={{
                              backgroundColor: meta.softBg,
                              color: meta.color,
                            }}
                          >
                            <CheckCircle2 className="h-3 w-3" /> Keep
                          </span>
                        )}
                      </td>
                      {currentStage.columns.map((col, colIdx) => {
                        const val = row.data[col];
                        const maxVal = numericColumnMax[col];
                        const numVal =
                          maxVal && val !== null && val !== undefined
                            ? Math.abs(Number(val))
                            : 0;
                        const barPct =
                          showDataBars && maxVal && !filteredOut && Number.isFinite(numVal)
                            ? Math.max(4, Math.min(100, Math.round((numVal / maxVal) * 100)))
                            : 0;

                        return (
                          <td
                            key={`${col}-${colIdx}`}
                            className="relative px-3 py-2 whitespace-nowrap"
                          >
                            {barPct > 0 && (
                              <motion.span
                                aria-hidden="true"
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{
                                  duration: 0.45,
                                  delay: Math.min(idx * 0.025, 0.35),
                                }}
                                style={{
                                  width: `${barPct}%`,
                                  backgroundColor: partColor || meta.color,
                                  transformOrigin: "left",
                                }}
                                className="pointer-events-none absolute inset-y-1 left-1 rounded opacity-15"
                              />
                            )}
                            <span className="relative z-10">
                              {val === null || val === undefined ? (
                                <span className="text-[#687389] italic">NULL</span>
                              ) : (
                                String(val)
                              )}
                            </span>
                          </td>
                        );
                      })}
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
