"use client";

import * as React from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertTriangle,
  ArrowUp,
  CheckCircle2,
  Code2,
  Cpu,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
} from "lucide-react";
import {
  parseExplainTextFallback,
  parsePostgresExplainJson,
  type ExplainPlanNode,
  type ParsedExplainResult,
} from "@/lib/sql-engine/explain-parser";
import type { SqlEngine } from "@/lib/sql-engine/types";
import { getClientProvider } from "@/lib/sql-engine/useSqlEngine";
import {
  GsapDataScanline,
  GsapTiltSpotlight,
  ScrambleBadgeText,
} from "@/components/visual-studio/FlowVfxEffects";
import { playRowWhoosh, playStepClick } from "@/lib/sound-fx";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const SEVERITY_STYLE = {
  optimal: {
    border: "rgba(34, 197, 94, 0.55)",
    bg: "rgba(34, 197, 94, 0.12)",
    bar: "#22C55E",
    text: "#4ADE80",
    label: "Optimal",
  },
  neutral: {
    border: "rgba(34, 211, 238, 0.45)",
    bg: "rgba(34, 211, 238, 0.09)",
    bar: "#22D3EE",
    text: "#67E8F9",
    label: "Normal",
  },
  warn: {
    border: "rgba(245, 158, 11, 0.55)",
    bg: "rgba(245, 158, 11, 0.12)",
    bar: "#F59E0B",
    text: "#FBBF24",
    label: "Watch",
  },
  bottleneck: {
    border: "rgba(244, 63, 94, 0.65)",
    bg: "rgba(244, 63, 94, 0.14)",
    bar: "#F43F5E",
    text: "#FDA4AF",
    label: "Bottleneck",
  },
};

/** Flattens a Postgres EXPLAIN tree in real bottom-up execution order (leaves execute first!). */
function flattenBottomUp(root: ExplainPlanNode): Array<{ node: ExplainPlanNode; depth: number }> {
  const ordered: Array<{ node: ExplainPlanNode; depth: number }> = [];
  const walk = (n: ExplainPlanNode, depth: number) => {
    for (const child of n.children) {
      walk(child, depth + 1);
    }
    ordered.push({ node: n, depth });
  };
  walk(root, 0);
  return ordered;
}

interface AnimatedPlanNodeProps {
  node: ExplainPlanNode;
  depth: number;
  execOrderIndex: number;
  activeExecIndex: number;
  playing: boolean;
  onSelect: () => void;
  totalNodes: number;
}

function PlanNodeCard({
  node,
  depth,
  execOrderIndex,
  activeExecIndex,
  playing,
  onSelect,
  totalNodes,
}: AnimatedPlanNodeProps) {
  const st = SEVERITY_STYLE[node.severity];
  const isActive = execOrderIndex === activeExecIndex;
  const isDone = execOrderIndex < activeExecIndex;
  const isBottleneck = node.severity === "bottleneck";
  const rowsMoved = node.actualRows ?? node.planRows;

  return (
    <motion.div
      initial={{ opacity: 0, x: -16, scale: 0.97 }}
      animate={{
        opacity: isActive ? 1 : isDone ? 0.88 : 0.52,
        x: 0,
        scale: isActive ? 1.012 : 1,
      }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      onClick={onSelect}
      className="relative cursor-pointer"
      style={{ marginLeft: `${Math.min(depth, 4) * 26}px` }}
    >
      {/* Animated Upward Row-Flow Conduit linking this node up to its parent */}
      {depth > 0 && (
        <div
          aria-hidden="true"
          className="absolute -top-5 left-5 flex flex-col items-center pointer-events-none z-10"
        >
          <div
            className="relative h-5 w-[2px] rounded-full overflow-hidden"
            style={{
              backgroundColor: isDone || isActive ? st.bar : "rgba(148,163,184,0.22)",
            }}
          >
            {(isActive || isDone) && (
              <motion.span
                className="absolute inset-x-0 h-2.5 rounded-full bg-white"
                style={{ boxShadow: `0 0 8px ${st.bar}` }}
                initial={{ y: 18, opacity: 0 }}
                animate={{ y: -8, opacity: [0, 1, 0] }}
                transition={{
                  duration: playing ? 0.85 : 1.5,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
              />
            )}
          </div>
          <span
            className="absolute left-2.5 -top-0.5 inline-flex items-center gap-0.5 rounded-full px-1.5 py-[1px] font-mono text-[9px] font-bold whitespace-nowrap"
            style={{
              backgroundColor: isActive ? st.bar : "var(--bg-editor)",
              color: isActive ? "#0B0D12" : st.text,
              border: `1px solid ${st.border}`,
            }}
          >
            <ArrowUp className="h-2.5 w-2.5" />
            {rowsMoved} rows
          </span>
        </div>
      )}

      {/* Subtle breathing crimson halo on active bottleneck */}
      {isActive && isBottleneck && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-2xl blur-md"
          style={{ backgroundColor: "rgba(244, 63, 94, 0.25)" }}
          animate={{ opacity: [0.35, 0.85, 0.35] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      )}

      <GsapTiltSpotlight
        accentColor={st.bar}
        enabled
        className="rounded-xl border-2 p-3.5 space-y-2 overflow-hidden transition-shadow"
        style={{
          borderColor: isActive ? st.bar : st.border,
          backgroundColor: isActive ? st.bg : "rgba(13, 17, 23, 0.72)",
          boxShadow: isActive ? `0 0 24px ${st.bar}33, 3px 3px 0 ${st.bar}44` : undefined,
        }}
      >
        {isActive && (
          <GsapDataScanline
            triggerKey={`${node.id}-${activeExecIndex}`}
            color={st.bar}
            enabled
          />
        )}

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <motion.span
              animate={isActive && playing ? { scale: [1, 1.18, 1] } : { scale: 1 }}
              transition={{ duration: 0.9, repeat: Infinity }}
              className="inline-flex h-6 w-6 items-center justify-center rounded-lg shrink-0"
              style={{
                backgroundColor: isActive ? st.bar : `${st.bar}22`,
                color: isActive ? "#0B0D12" : st.text,
              }}
            >
              <Cpu className="h-3.5 w-3.5" />
            </motion.span>
            <div className="min-w-0">
              <div className="font-mono text-xs font-bold text-white truncate">
                {node.nodeType}
                {node.relationName ? ` on ${node.relationName}` : ""}
                {node.indexName ? ` (${node.indexName})` : ""}
              </div>
              <div className="font-mono text-[10px] text-[#9AA4B8]">
                Exec Step {execOrderIndex + 1} of {totalNodes}
                {isActive && (
                  <span className="ml-2 font-bold" style={{ color: st.text }}>
                    · <ScrambleBadgeText text="EXECUTING NOW" />
                  </span>
                )}
                {isDone && (
                  <span className="ml-2 text-[#4ADE80]">· Complete ✓</span>
                )}
              </div>
            </div>
          </div>

          <span
            className="rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold"
            style={{
              color: st.text,
              border: `1px solid ${st.border}`,
              backgroundColor: `${st.bar}16`,
            }}
          >
            {isActive ? (
              <ScrambleBadgeText text={`${st.label} · ${node.costSharePct}% cost`} />
            ) : (
              `${st.label} · ${node.costSharePct}% self cost`
            )}
          </span>
        </div>

        <div className="relative z-10 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px] text-[#CBD5E1]">
          <span>
            Est. Cost: {node.startupCost.toFixed(2)}..{node.totalCost.toFixed(2)}
          </span>
          <span>Plan Rows: {node.planRows}</span>
          {node.actualRows !== undefined && (
            <span className="text-white font-semibold">Actual Rows: {node.actualRows}</span>
          )}
          {node.actualTimeMs !== undefined && (
            <span>Time: {node.actualTimeMs.toFixed(3)} ms</span>
          )}
        </div>

        {node.filter && (
          <div className="relative z-10 rounded-lg bg-[#0D1117]/90 px-2.5 py-1 font-mono text-[10.5px] text-[#C4B5FD] border border-white/[0.06]">
            Filter: {node.filter}
          </div>
        )}
        {node.sortKey && node.sortKey.length > 0 && (
          <div className="relative z-10 rounded-lg bg-[#0D1117]/90 px-2.5 py-1 font-mono text-[10.5px] text-[#67E8F9] border border-white/[0.06]">
            Sort Key: {node.sortKey.join(", ")}
          </div>
        )}

        {/* Animated Cost Share Meter */}
        <div className="relative z-10 h-2 w-full rounded-full bg-black/30 overflow-hidden">
          <motion.div
            key={`${node.id}-bar-${isActive}`}
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(4, node.costSharePct)}%` }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="relative h-full rounded-full"
            style={{ backgroundColor: st.bar }}
          >
            {isActive && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                animate={{ x: ["-100%", "140%"] }}
                transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
          </motion.div>
        </div>

        {node.hint && (
          <p className="relative z-10 text-[11px] text-[#CBD5E1] flex items-start gap-1.5">
            {node.severity === "optimal" ? (
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[#4ADE80]" />
            ) : (
              <AlertTriangle
                className="h-3.5 w-3.5 shrink-0 mt-0.5"
                style={{ color: st.text }}
              />
            )}
            <span>{node.hint}</span>
          </p>
        )}
      </GsapTiltSpotlight>
    </motion.div>
  );
}

interface QueryPlanVisualizerProps {
  engine: SqlEngine;
  ready: boolean;
  initialSql?: string;
}

export function QueryPlanVisualizer({
  engine,
  ready,
  initialSql = `SELECT department_id, COUNT(*), ROUND(AVG(salary))\nFROM employees\nWHERE salary > 90000\nGROUP BY department_id\nORDER BY 3 DESC;`,
}: QueryPlanVisualizerProps) {
  const [sql, setSql] = React.useState(initialSql);
  const [plan, setPlan] = React.useState<ParsedExplainResult | null>(null);
  const [showRaw, setShowRaw] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [activeExecIndex, setActiveExecIndex] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [speedMs, setSpeedMs] = React.useState(2600); // Default 0.5x!

  const bottomUpOrder = React.useMemo(
    () => (plan?.root ? flattenBottomUp(plan.root) : []),
    [plan]
  );

  const execIndexById = React.useMemo(() => {
    const map = new Map<string, number>();
    bottomUpOrder.forEach((item, idx) => map.set(item.node.id, idx));
    return map;
  }, [bottomUpOrder]);

  const runExplain = React.useCallback(async () => {
    if (!ready || !sql.trim()) return;
    setLoading(true);
    setPlaying(false);
    try {
      const provider = getClientProvider(engine);
      const clean = sql.trim().replace(/;+\s*$/, "");
      if (engine === "postgresql") {
        const res = await provider.executeQuery(
          `EXPLAIN (ANALYZE, FORMAT JSON) ${clean};`
        );
        if (!res.ok) {
          setPlan({
            ok: false,
            engine,
            rawText: res.error?.message ?? "EXPLAIN failed.",
            warnings: [],
            error: res.error?.message ?? "Fix SQL syntax error to inspect plan.",
          });
          return;
        }
        const firstVal = Object.values(res.rows[0] ?? {})[0];
        const rawStr =
          typeof firstVal === "string" ? firstVal : JSON.stringify(firstVal, null, 2);
        const parsed = parsePostgresExplainJson(firstVal, rawStr);
        setPlan(parsed);
        setActiveExecIndex(0);
        if (parsed.ok) {
          setPlaying(true);
          playRowWhoosh();
        }
      } else {
        const res = await provider.executeQuery(`EXPLAIN ${clean};`);
        if (!res.ok) {
          setPlan({
            ok: false,
            engine,
            rawText: res.error?.message ?? "EXPLAIN failed.",
            warnings: [],
            error: res.error?.message ?? "Fix SQL syntax error to inspect plan.",
          });
          return;
        }
        const rawStr = res.rows
          .map((r) =>
            Object.entries(r)
              .map(([k, v]) => `${k}=${v ?? "NULL"}`)
              .join(" | ")
          )
          .join("\n");
        const parsed = parseExplainTextFallback(rawStr, "mysql");
        setPlan(parsed);
        setActiveExecIndex(0);
        if (parsed.ok) setPlaying(true);
      }
    } finally {
      setLoading(false);
    }
  }, [ready, engine, sql]);

  React.useEffect(() => {
    if (!ready || plan) return;
    const id = requestAnimationFrame(() => {
      void runExplain();
    });
    return () => cancelAnimationFrame(id);
  }, [ready, plan, runExplain]);

  React.useEffect(() => {
    if (!playing || bottomUpOrder.length <= 1) return;
    const timer = setInterval(() => {
      setActiveExecIndex((prev) => {
        if (prev >= bottomUpOrder.length - 1) {
          setPlaying(false);
          return prev;
        }
        playStepClick();
        return prev + 1;
      });
    }, speedMs);
    return () => clearInterval(timer);
  }, [playing, bottomUpOrder.length, speedMs]);

  const renderTree = (node: ExplainPlanNode, depth = 0): React.ReactNode => {
    const execIdx = execIndexById.get(node.id) ?? 0;
    return (
      <div key={node.id} className="space-y-5">
        <PlanNodeCard
          node={node}
          depth={depth}
          execOrderIndex={execIdx}
          activeExecIndex={activeExecIndex}
          playing={playing}
          totalNodes={bottomUpOrder.length}
          onSelect={() => {
            setPlaying(false);
            setActiveExecIndex(execIdx);
            playStepClick();
          }}
        />
        {node.children.map((child) => renderTree(child, depth + 1))}
      </div>
    );
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[400px_1fr]">
      <Card className="p-4 space-y-3 bg-[#151A24]">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
            <Activity className="h-4 w-4 text-[#22D3EE]" />
            EXPLAIN Query Plan
          </h3>
          <Badge variant={engine === "postgresql" ? "pg" : "mysql"}>
            {engine === "postgresql" ? "PG JSON Plan" : "MySQL EXPLAIN"}
          </Badge>
        </div>
        <p className="text-xs text-[#9AA4B8]">
          Watch PostgreSQL execute your plan **bottom-up** — leaves scan rows first and stream them upward into aggregates and sorts.
        </p>
        <textarea
          value={sql}
          onChange={(e) => setSql(e.target.value)}
          rows={9}
          spellCheck={false}
          className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 font-mono text-xs text-[#E2E8F0] focus:outline-none focus:ring-1 focus:ring-[#22D3EE]"
        />
        <Button onClick={runExplain} disabled={!ready || loading} className="w-full">
          <Play className="h-3.5 w-3.5" />
          {loading ? "Analyzing Plan..." : "Run & Animate EXPLAIN"}
        </Button>

        {plan?.warnings && plan.warnings.length > 0 && (
          <div className="rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-3 space-y-1.5">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#FBBF24] flex items-center gap-1.5">
              <Zap className="h-3.5 w-3.5" /> Optimizer Tips ({plan.warnings.length})
            </div>
            {plan.warnings.map((w, i) => (
              <p key={i} className="text-[11px] text-[#FDE68A] leading-relaxed">
                • {w}
              </p>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-4 space-y-3 bg-[#10131B] min-h-[450px]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-white flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
              Animated Execution Tree
            </span>
            {plan?.planningTimeMs !== undefined && (
              <Badge variant="muted">Plan: {plan.planningTimeMs.toFixed(2)} ms</Badge>
            )}
            {plan?.executionTimeMs !== undefined && (
              <Badge variant="success">Exec: {plan.executionTimeMs.toFixed(2)} ms</Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {bottomUpOrder.length > 1 && !showRaw && (
              <>
                <Button
                  size="sm"
                  className="h-7 px-2.5 text-[11px]"
                  onClick={() => {
                    if (activeExecIndex >= bottomUpOrder.length - 1) setActiveExecIndex(0);
                    setPlaying((p) => !p);
                  }}
                >
                  {playing ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                  {playing ? "Pause" : "Animate"}
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  onClick={() => {
                    setActiveExecIndex(0);
                    setPlaying(true);
                  }}
                  title="Replay bottom-up execution"
                >
                  <RotateCcw className="h-3 w-3" />
                </Button>
                <div className="flex items-center gap-0.5 text-[10.5px] font-mono border-l border-white/[0.08] pl-1.5">
                  {[
                    { label: "0.5x", ms: 2600 },
                    { label: "1x", ms: 1600 },
                    { label: "2x", ms: 800 },
                  ].map((s) => (
                    <button
                      key={s.label}
                      type="button"
                      onClick={() => setSpeedMs(s.ms)}
                      className={`rounded px-1.5 py-0.5 cursor-pointer ${
                        speedMs === s.ms
                          ? "bg-[#8B5CF6]/25 text-[#C4B5FD]"
                          : "text-[#9AA4B8] hover:text-white"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setShowRaw((r) => !r)}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#151A24] px-2.5 py-1 text-[11px] font-medium text-[#CBD5E1] hover:text-white cursor-pointer"
            >
              <Code2 className="h-3 w-3" />
              {showRaw ? "Tree View" : "Raw Plan"}
            </button>
          </div>
        </div>

        {/* Bottom-Up Execution Order Stepper Pills */}
        {!showRaw && bottomUpOrder.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-mono">
            <span className="text-[#687389] mr-1">Execution Order:</span>
            {bottomUpOrder.map((item, idx) => {
              const active = idx === activeExecIndex;
              const st = SEVERITY_STYLE[item.node.severity];
              return (
                <React.Fragment key={item.node.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setActiveExecIndex(idx);
                    }}
                    className="rounded-lg border px-2 py-0.5 transition-all cursor-pointer"
                    style={{
                      borderColor: active ? st.bar : "var(--border-subtle)",
                      backgroundColor: active ? st.bg : "var(--bg-editor)",
                      color: active ? st.text : "var(--text-secondary)",
                      fontWeight: active ? 700 : 500,
                    }}
                  >
                    {idx + 1}. {item.node.nodeType}
                  </button>
                  {idx < bottomUpOrder.length - 1 && (
                    <ArrowUp className="h-3 w-3 rotate-90 text-[#687389]" />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {!plan ? (
          <div className="py-16 text-center text-xs text-[#9AA4B8]">
            Initializing engine to inspect query plan...
          </div>
        ) : !plan.ok ? (
          <div className="rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 p-4 text-xs text-[#FCA5A5]">
            {plan.error}
          </div>
        ) : showRaw ? (
          <pre className="overflow-auto rounded-xl bg-[#0D1117] p-3 font-mono text-[11px] text-[#CBD5E1] max-h-[500px]">
            {plan.rawText}
          </pre>
        ) : plan.root ? (
          <div className="overflow-y-auto max-h-[520px] pr-2 pt-3 pb-2">
            {renderTree(plan.root, 0)}
          </div>
        ) : null}
      </Card>
    </div>
  );
}
