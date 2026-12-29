"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { WalkthroughPlan } from "@/lib/sql-engine/line-explainer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RichSqlText } from "@/components/ui/RichSqlText";
import { ResultTable } from "@/components/sql/ResultTable";

interface LessonExecutionWalkthroughProps {
  walkthrough: WalkthroughPlan;
  activeIndex: number;
  onActiveIndexChange: React.Dispatch<React.SetStateAction<number>>;
  playing: boolean;
  onPlayingChange: React.Dispatch<React.SetStateAction<boolean>>;
}

export function LessonExecutionWalkthrough({
  walkthrough,
  activeIndex,
  onActiveIndexChange,
  playing,
  onPlayingChange,
}: LessonExecutionWalkthroughProps) {
  const [speedMs, setSpeedMs] = React.useState(2800);
  const [viewMode, setViewMode] = React.useState<"animate" | "result">("animate");

  const steps = walkthrough.steps;
  const currentStep = steps[activeIndex] ?? steps[0];

  React.useEffect(() => {
    if (!playing || steps.length <= 1 || viewMode !== "animate") return;
    const timer = setTimeout(() => {
      onActiveIndexChange((prev) => {
        if (prev + 1 >= steps.length) {
          onPlayingChange(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => clearTimeout(timer);
  }, [playing, activeIndex, steps.length, speedMs, viewMode, onActiveIndexChange, onPlayingChange]);

  if (!walkthrough.finalResult.ok) {
    return <ResultTable result={walkthrough.finalResult} />;
  }

  if (steps.length === 0) {
    return <ResultTable result={walkthrough.finalResult} />;
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Top Bar: Mode Switch + Animation Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#10131B] px-3 py-2">
        <div className="flex items-center gap-1 rounded-lg border border-white/[0.08] bg-[#0D1117] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setViewMode("animate")}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
              viewMode === "animate"
                ? "bg-[#8B5CF6]/25 text-[#DDD6FE]"
                : "text-[#9AA4B8] hover:text-white"
            }`}
          >
            <Sparkles className="h-3 w-3 text-[#22D3EE]" />
            Step Animation ({steps.length})
          </button>
          <button
            type="button"
            onClick={() => {
              onPlayingChange(false);
              setViewMode("result");
            }}
            className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
              viewMode === "result"
                ? "bg-[#8B5CF6]/25 text-[#DDD6FE]"
                : "text-[#9AA4B8] hover:text-white"
            }`}
          >
            Final Table ({walkthrough.finalResult.rowCount})
          </button>
        </div>

        {viewMode === "animate" && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              size="icon"
              variant="secondary"
              className="h-7 w-7"
              onClick={() => {
                onPlayingChange(false);
                onActiveIndexChange((i) => Math.max(0, i - 1));
              }}
              disabled={activeIndex === 0}
              title="Previous step"
            >
              <SkipBack className="h-3 w-3" />
            </Button>
            <Button
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => {
                if (activeIndex >= steps.length - 1 && !playing) {
                  onActiveIndexChange(0);
                }
                onPlayingChange((p) => !p);
              }}
            >
              {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              {playing ? "Pause" : "Play"}
            </Button>
            <Button
              size="icon"
              variant="secondary"
              className="h-7 w-7"
              onClick={() => {
                onPlayingChange(false);
                onActiveIndexChange((i) => Math.min(steps.length - 1, i + 1));
              }}
              disabled={activeIndex >= steps.length - 1}
              title="Next step"
            >
              <SkipForward className="h-3 w-3" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7"
              onClick={() => {
                onActiveIndexChange(0);
                onPlayingChange(true);
              }}
              title="Replay animation"
            >
              <RotateCcw className="h-3 w-3" />
            </Button>
            <div className="flex items-center gap-0.5 border-l border-white/[0.08] pl-1.5 text-[11px]">
              {[
                { label: "0.5x", ms: 2800 },
                { label: "1x", ms: 1800 },
                { label: "2x", ms: 900 },
              ].map((sp) => (
                <button
                  key={sp.label}
                  type="button"
                  onClick={() => setSpeedMs(sp.ms)}
                  className={`rounded px-1.5 py-0.5 font-mono cursor-pointer ${
                    speedMs === sp.ms
                      ? "bg-[#8B5CF6]/25 text-[#C4B5FD]"
                      : "text-[#9AA4B8] hover:text-white"
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {viewMode === "result" ? (
        <div className="flex-1 min-h-[180px] overflow-auto">
          <ResultTable result={walkthrough.finalResult} />
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-3 bg-[#0B0D12]">
          {/* Step Order Pills */}
          <div className="flex flex-wrap items-center gap-1">
            {steps.map((st, idx) => (
              <React.Fragment key={`${st.stepNumber}-${st.badge}`}>
                <button
                  type="button"
                  onClick={() => {
                    onPlayingChange(false);
                    onActiveIndexChange(idx);
                  }}
                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-medium transition-all cursor-pointer ${
                    idx === activeIndex
                      ? "border-[#22D3EE] bg-[#22D3EE]/15 text-[#67E8F9]"
                      : idx < activeIndex
                      ? "border-[#22C55E]/30 bg-[#22C55E]/10 text-[#4ADE80]"
                      : "border-white/[0.08] bg-[#151A24] text-[#9AA4B8] hover:text-white"
                  }`}
                >
                  {st.stepNumber}. {st.badge}
                </button>
                {idx < steps.length - 1 && (
                  <ArrowRight className="h-3 w-3 text-[#687389]" />
                )}
              </React.Fragment>
            ))}
          </div>

          {/* Interactive Synced Line-by-Line Code Tracer */}
          <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-2.5 space-y-1 font-mono text-xs">
            {walkthrough.sqlLines.map((line) => {
              if (!line.text.trim()) return null;
              const isActive = currentStep.lineNumbers.includes(line.lineNumber);
              return (
                <motion.div
                  key={line.lineNumber}
                  animate={{
                    backgroundColor: isActive
                      ? "rgba(139, 92, 246, 0.18)"
                      : "rgba(0, 0, 0, 0)",
                    borderColor: isActive
                      ? "rgba(34, 211, 238, 0.55)"
                      : "rgba(255, 255, 255, 0)",
                  }}
                  transition={{ duration: 0.2 }}
                  onClick={() => {
                    const targetIdx = steps.findIndex((s) =>
                      s.lineNumbers.includes(line.lineNumber)
                    );
                    if (targetIdx !== -1) {
                      onPlayingChange(false);
                      onActiveIndexChange(targetIdx);
                    }
                  }}
                  className="flex items-start gap-2.5 rounded-lg border px-2 py-1 cursor-pointer"
                >
                  <span className="w-4 shrink-0 text-right text-[11px] text-[#687389] select-none">
                    {line.lineNumber}
                  </span>
                  <span
                    className={`flex-1 whitespace-pre-wrap break-words ${
                      isActive ? "text-white font-semibold" : "text-[#9AA4B8]"
                    }`}
                  >
                    {line.text}
                  </span>
                  {isActive && (
                    <Badge variant="cyan" className="shrink-0 text-[10px] py-0">
                      Executing
                    </Badge>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Animated Step Explanation + Intermediate Dataset */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`${currentStep.stepNumber}-${currentStep.badge}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-2.5"
            >
              <div className="rounded-xl border border-[#22D3EE]/30 bg-[#151A24] p-3 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="cyan">
                      Step {currentStep.stepNumber} / {steps.length} · Line{" "}
                      {currentStep.lineNumbers.join(", ")}
                    </Badge>
                    <span className="text-xs font-semibold text-white">
                      {currentStep.title}
                    </span>
                  </div>
                  {currentStep.stageData && (
                    <Badge variant="muted">
                      {currentStep.stageData.stats.inputCount} →{" "}
                      {currentStep.stageData.stats.outputCount} rows
                    </Badge>
                  )}
                </div>
                <RichSqlText
                  text={currentStep.explanation}
                  className="text-xs text-[#CBD5E1]"
                />
              </div>

              {/* Intermediate Stage Rows or Final Output */}
              {currentStep.stageData ? (
                currentStep.stageData.groups &&
                currentStep.stageData.groups.length > 0 ? (
                  <div className="max-h-[220px] overflow-y-auto space-y-2 pr-1">
                    {currentStep.stageData.groups.map((grp, gIdx) => (
                      <div
                        key={`${grp.groupKey}-${gIdx}`}
                        className="rounded-lg border border-[#8B5CF6]/30 bg-[#0D1117] p-2.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-semibold text-[#C4B5FD]">
                            Bucket: {grp.groupKey}
                          </span>
                          <Badge variant="muted">{grp.members.length} rows</Badge>
                        </div>
                        <div className="flex flex-wrap gap-3 font-mono text-[11px] text-[#4ADE80]">
                          {Object.entries(grp.aggregateRow).map(([k, v], kIdx) => (
                            <span key={`${k}-${kIdx}`}>
                              <span className="text-[#9AA4B8]">{k}: </span>
                              {v === null ? "NULL" : String(v)}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="min-h-[150px] max-h-[420px] overflow-auto rounded-xl border border-white/[0.08] bg-[#0D1117]">
                    <table className="w-full border-collapse text-left font-mono text-[11px]">
                      <thead className="sticky top-0 bg-[#151A24] border-b border-white/[0.08]">
                        <tr>
                          <th className="px-2.5 py-1.5 text-[#687389] w-16">State</th>
                          {currentStep.stageData.columns.map((col, cIdx) => (
                            <th
                              key={`${col}-${cIdx}`}
                              className="px-2.5 py-1.5 text-[#CBD5E1] whitespace-nowrap"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.05]">
                        {currentStep.stageData.rows.slice(0, 20).map((row, rIdx) => {
                          const filteredOut = row.status === "filtered";
                          const matched = row.status === "matched";
                          const unmatched = row.status === "unmatched";
                          return (
                            <tr
                              key={rIdx}
                              className={
                                filteredOut
                                  ? "bg-[#EF4444]/10 text-[#F87171]/75 line-through"
                                  : matched
                                  ? "bg-[#22C55E]/10"
                                  : unmatched
                                  ? "bg-[#F59E0B]/10"
                                  : "hover:bg-white/[0.03]"
                              }
                            >
                              <td className="px-2.5 py-1.5">
                                {filteredOut ? (
                                  <span className="inline-flex items-center gap-1 text-[10px] text-[#F87171]">
                                    <XCircle className="h-3 w-3" /> Drop
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[10px] text-[#4ADE80]">
                                    <CheckCircle2 className="h-3 w-3" />
                                    {unmatched ? "Outer" : "Keep"}
                                  </span>
                                )}
                              </td>
                              {currentStep.stageData!.columns.map((col, cIdx) => {
                                const val = row.data[col];
                                return (
                                  <td
                                    key={`${col}-${cIdx}`}
                                    className="px-2.5 py-1.5 whitespace-nowrap"
                                  >
                                    {val === null || val === undefined ? (
                                      <span className="text-[#687389] italic">NULL</span>
                                    ) : (
                                      String(val)
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )
              ) : (
                <div className="min-h-[150px] max-h-[420px] overflow-auto rounded-xl border border-white/[0.08]">
                  <ResultTable result={walkthrough.finalResult} />
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
