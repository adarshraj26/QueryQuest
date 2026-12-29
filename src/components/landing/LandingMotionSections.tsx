"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Code2,
  FileSearch,
  Flame,
  Layers,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/primitives";
import { ScrollProgressRibbon } from "@/components/vfx/AmbientCinemaVfx";
import { MagneticButton } from "@/components/vfx/GameFeelVfx";

function useSurfaceTokens() {
  const { theme } = useTheme();
  const isLight = theme.mode === "light";
  return {
    isLight,
    cardBg: isLight
      ? "rgba(255, 255, 255, 0.88)"
      : "color-mix(in srgb, var(--bg-card) 88%, transparent)",
    innerBg: isLight
      ? "rgba(15, 23, 42, 0.04)"
      : "color-mix(in srgb, var(--bg-editor) 90%, transparent)",
    border: isLight
      ? "rgba(15, 23, 42, 0.1)"
      : "color-mix(in srgb, var(--text-primary) 10%, transparent)",
    accentGlow: isLight ? "0.1" : "0.18",
  };
}

/**
 * Reusable card with subtle cursor-tracking spotlight glow & hover lift.
 */
function SpotlightMotionCard({
  children,
  className = "",
  active = false,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  active?: boolean;
  delay?: number;
}) {
  const t = useSurfaceTokens();
  const [spot, setSpot] = React.useState({ x: 50, y: 50, hover: false });

  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -5, transition: { type: "spring", stiffness: 360, damping: 24 } }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        setSpot({
          x: ((e.clientX - r.left) / r.width) * 100,
          y: ((e.clientY - r.top) / r.height) * 100,
          hover: true,
        });
      }}
      onPointerLeave={() => setSpot((s) => ({ ...s, hover: false }))}
      className={`relative rounded-2xl overflow-hidden backdrop-blur-md transition-colors ${className}`}
      style={{
        backgroundColor: t.cardBg,
        border: active
          ? "1px solid color-mix(in srgb, var(--accent-primary) 55%, transparent)"
          : `1px solid ${t.border}`,
        boxShadow: active
          ? "0 18px 46px -18px color-mix(in srgb, var(--accent-primary) 42%, transparent)"
          : t.isLight
            ? "0 10px 28px -18px rgba(15, 23, 42, 0.16)"
            : "0 14px 36px -22px rgba(0, 0, 0, 0.7)",
      }}
    >
      {/* Mouse spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: spot.hover ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, color-mix(in srgb, var(--accent-primary) ${t.isLight ? "12%" : "18%"}, transparent), transparent 62%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}

/**
 * Top scroll progress bar for the public landing page.
 */
export function LandingScrollRibbon() {
  return <ScrollProgressRibbon />;
}

/**
 * 1. How QueryQuest Works — Connected 4-Stage Pipeline with Traveling Signal Beam
 */
const WORKFLOW_STEPS = [
  {
    icon: BookOpen,
    step: "01",
    title: "1. Master Concepts",
    desc: "Work through 9 modules from SELECT fundamentals to window functions and PostgreSQL vs MySQL differences.",
    tag: "Learn",
  },
  {
    icon: Play,
    step: "02",
    title: "2. Visualize Execution",
    desc: "Watch FROM, JOIN, WHERE, GROUP BY, HAVING, and ORDER BY transform real rows step by step.",
    tag: "Animate",
  },
  {
    icon: Code2,
    step: "03",
    title: "3. Solve & Compare",
    desc: "Pass hidden test datasets, analyze your mistake patterns, and compare alternative SQL solutions.",
    tag: "Practice",
  },
  {
    icon: Briefcase,
    step: "04",
    title: "4. Crack Cases & Labs",
    desc: "Investigate SQL Detective mysteries and complete end-to-end analytics labs.",
    tag: "Ship",
  },
];

export function AnimatedWorkflowStrip() {
  const [activeIdx, setActiveIdx] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  React.useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setActiveIdx((i) => (i + 1) % WORKFLOW_STEPS.length);
    }, 2600);
    return () => window.clearInterval(id);
  }, [paused]);

  return (
    <div className="relative">
      {/* Flowing horizontal pipeline rail behind cards (desktop) */}
      <div
        aria-hidden="true"
        className="hidden lg:block pointer-events-none absolute top-[52px] left-[8%] right-[8%] h-[2px] z-0 overflow-hidden rounded-full"
        style={{
          backgroundColor: "color-mix(in srgb, var(--text-primary) 10%, transparent)",
        }}
      >
        <motion.div
          className="h-full w-1/3 rounded-full"
          style={{
            background:
              "linear-gradient(90deg, transparent, var(--accent-primary), var(--accent-secondary), transparent)",
          }}
          animate={{ x: ["-100%", "400%"] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "linear" }}
        />
      </div>

      <div
        className="relative z-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {WORKFLOW_STEPS.map((item, idx) => {
          const Icon = item.icon;
          const active = idx === activeIdx;
          return (
            <div
              key={item.title}
              onMouseEnter={() => setActiveIdx(idx)}
              className="h-full"
            >
              <SpotlightMotionCard
                active={active}
                delay={idx * 0.08}
                className="h-full p-5"
              >
                {/* Animated top sweep bar when active */}
                {active && (
                  <motion.div
                    layoutId="workflow-active-bar"
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute top-0 left-0 right-0 h-[2.5px]"
                    style={{
                      background:
                        "linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))",
                    }}
                  />
                )}

                <div className="flex items-start justify-between mb-4">
                  <motion.div
                    animate={
                      active
                        ? { scale: [1, 1.08, 1], rotate: [0, -3, 3, 0] }
                        : { scale: 1, rotate: 0 }
                    }
                    transition={{ duration: 1.4, repeat: active ? Infinity : 0, repeatDelay: 0.8 }}
                    className="relative flex h-11 w-11 items-center justify-center rounded-xl"
                    style={{
                      backgroundColor: active
                        ? "color-mix(in srgb, var(--accent-primary) 24%, transparent)"
                        : "color-mix(in srgb, var(--accent-primary) 12%, transparent)",
                      border: "1px solid color-mix(in srgb, var(--accent-primary) 35%, transparent)",
                      color: active ? "var(--accent-secondary)" : "var(--accent-primary)",
                    }}
                  >
                    {active && (
                      <motion.span
                        aria-hidden="true"
                        className="absolute inset-0 rounded-xl"
                        style={{ border: "1.5px solid var(--accent-primary)" }}
                        initial={{ scale: 1, opacity: 0.7 }}
                        animate={{ scale: 1.45, opacity: 0 }}
                        transition={{ duration: 1.4, repeat: Infinity }}
                      />
                    )}
                    <Icon className="h-5 w-5" />
                  </motion.div>

                  <span
                    className="font-mono text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
                    style={{
                      color: active ? "var(--accent-primary)" : "var(--text-muted)",
                      backgroundColor: active
                        ? "color-mix(in srgb, var(--accent-primary) 14%, transparent)"
                        : "color-mix(in srgb, var(--text-primary) 5%, transparent)",
                    }}
                  >
                    {item.step} · {item.tag}
                  </span>
                </div>

                <h3
                  className="text-base font-bold mb-2"
                  style={{ color: "var(--text-primary)" }}
                >
                  {item.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {item.desc}
                </p>
              </SpotlightMotionCard>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 2. Live Interactive 6-Stage SQL Execution Preview Card
 */
interface ExecStage {
  key: string;
  label: string;
  caption: string;
  rows: Array<{
    id: string;
    label: string;
    metric: string;
    state: "kept" | "filtered" | "grouped" | "sorted";
  }>;
}

const EXEC_STAGES: ExecStage[] = [
  {
    key: "FROM",
    label: "Stage 1 of 6: FROM",
    caption: "Load all 12 rows from the employees table into memory.",
    rows: [
      { id: "e1", label: "Alice · Engineering", metric: "$128,000", state: "kept" },
      { id: "e2", label: "Noah · Product", metric: "$98,000", state: "kept" },
      { id: "e3", label: "Ben · Support", metric: "$44,200", state: "kept" },
      { id: "e4", label: "Mia · Intern", metric: "$24,000", state: "kept" },
    ],
  },
  {
    key: "WHERE",
    label: "Stage 2 of 6: WHERE",
    caption: "Filter out individual rows where salary <= $30,000.",
    rows: [
      { id: "e1", label: "Alice · Engineering", metric: "$128,000 · PASS", state: "kept" },
      { id: "e2", label: "Noah · Product", metric: "$98,000 · PASS", state: "kept" },
      { id: "e3", label: "Ben · Support", metric: "$44,200 · PASS", state: "kept" },
      { id: "e4", label: "Mia · Intern", metric: "$24,000 · DROPPED", state: "filtered" },
    ],
  },
  {
    key: "GROUP",
    label: "Stage 3 of 6: GROUP BY",
    caption: "Bucket surviving employees into department aggregates.",
    rows: [
      { id: "g1", label: "Engineering (4 employees)", metric: "AVG = $118,500", state: "grouped" },
      { id: "g2", label: "Product (3 employees)", metric: "AVG = $96,000", state: "grouped" },
      { id: "g3", label: "Support (5 employees)", metric: "AVG = $44,200", state: "grouped" },
    ],
  },
  {
    key: "HAVING",
    label: "Stage 4 of 6: HAVING",
    caption: "Laser-slice groups whose AVG(salary) is below $50,000.",
    rows: [
      { id: "g1", label: "Engineering (4 employees)", metric: "AVG = $118,500 · KEPT", state: "kept" },
      { id: "g2", label: "Product (3 employees)", metric: "AVG = $96,000 · KEPT", state: "kept" },
      { id: "g3", label: "Support (5 employees)", metric: "AVG = $44,200 · FILTERED", state: "filtered" },
    ],
  },
  {
    key: "SELECT",
    label: "Stage 5 of 6: SELECT",
    caption: "Project only the requested columns and rename aliases.",
    rows: [
      { id: "s1", label: "department: Engineering", metric: "avg_salary: $118.5k", state: "grouped" },
      { id: "s2", label: "department: Product", metric: "avg_salary: $96.0k", state: "grouped" },
    ],
  },
  {
    key: "ORDER",
    label: "Stage 6 of 6: ORDER BY",
    caption: "Return the final output sorted highest → lowest.",
    rows: [
      { id: "o1", label: "#1 Engineering", metric: "$118,500 ✓", state: "sorted" },
      { id: "o2", label: "#2 Product", metric: "$96,000 ✓", state: "sorted" },
    ],
  },
];

export function AnimatedExecutionPreview() {
  const t = useSurfaceTokens();
  const [stageIdx, setStageIdx] = React.useState(3);
  const [playing, setPlaying] = React.useState(true);

  React.useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setStageIdx((i) => (i + 1) % EXEC_STAGES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, [playing]);

  const stage = EXEC_STAGES[stageIdx];

  return (
    <motion.div
      initial={{ opacity: 0, x: 24 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative rounded-2xl overflow-hidden backdrop-blur-xl shadow-2xl"
      style={{
        backgroundColor: t.cardBg,
        border: `1px solid ${t.border}`,
      }}
    >
      {/* Top animated progress track */}
      <div className="h-[3px] w-full overflow-hidden" style={{ backgroundColor: t.border }}>
        <motion.div
          key={`${stage.key}-${playing}`}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: playing ? 1 : 0.4 }}
          transition={{ duration: playing ? 2.8 : 0.3, ease: "linear" }}
          className="h-full origin-left"
          style={{
            background:
              "linear-gradient(90deg, var(--accent-primary), var(--accent-secondary), #22C55E)",
          }}
        />
      </div>

      <div className="p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="space-y-0.5">
            <span
              className="text-[11px] font-mono font-semibold uppercase tracking-wider"
              style={{ color: "var(--accent-primary)" }}
            >
              Execution {stage.label}
            </span>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              {stage.caption}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="pg">Live Trace</Badge>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? "Pause animation" : "Play animation"}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg cursor-pointer transition-colors"
              style={{
                backgroundColor: t.innerBg,
                border: `1px solid ${t.border}`,
                color: "var(--text-primary)",
              }}
            >
              {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
            </button>
          </div>
        </div>

        {/* Interactive Stage Selector Bar */}
        <div className="grid grid-cols-6 gap-1.5 text-center font-mono text-[10.5px] sm:text-[11px]">
          {EXEC_STAGES.map((s, idx) => {
            const active = idx === stageIdx;
            const done = idx < stageIdx;
            return (
              <button
                key={s.key}
                type="button"
                onClick={() => setStageIdx(idx)}
                className="relative rounded-lg py-1.5 border cursor-pointer transition-colors overflow-hidden"
                style={{
                  borderColor: active
                    ? "var(--accent-secondary)"
                    : done
                      ? "rgba(34, 197, 94, 0.35)"
                      : t.border,
                  backgroundColor: active
                    ? "color-mix(in srgb, var(--accent-secondary) 16%, transparent)"
                    : done
                      ? "rgba(34, 197, 94, 0.1)"
                      : t.innerBg,
                  color: active
                    ? "var(--accent-secondary)"
                    : done
                      ? "#4ADE80"
                      : "var(--text-muted)",
                  fontWeight: active ? 700 : 500,
                }}
              >
                {active && (
                  <motion.span
                    layoutId="landing-exec-pill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-lg pointer-events-none"
                    style={{
                      boxShadow: "inset 0 0 12px color-mix(in srgb, var(--accent-secondary) 35%, transparent)",
                    }}
                  />
                )}
                <span className="relative z-10">{s.key}</span>
              </button>
            );
          })}
        </div>

        {/* Live Morphing Rows */}
        <div
          className="rounded-xl p-3 font-mono text-xs min-h-[168px] flex flex-col justify-center space-y-2 relative overflow-hidden"
          style={{
            backgroundColor: t.innerBg,
            border: `1px solid ${t.border}`,
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={stage.key}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.32 }}
              className="space-y-2"
            >
              {stage.rows.map((row, rIdx) => {
                const isFiltered = row.state === "filtered";
                const isGrouped = row.state === "grouped";
                const isSorted = row.state === "sorted";
                const bg = isFiltered
                  ? "rgba(239, 68, 68, 0.12)"
                  : isGrouped
                    ? "color-mix(in srgb, var(--accent-primary) 15%, transparent)"
                    : isSorted
                      ? "color-mix(in srgb, var(--accent-secondary) 14%, transparent)"
                      : "rgba(34, 197, 94, 0.12)";
                const fg = isFiltered
                  ? t.isLight ? "#DC2626" : "#F87171"
                  : isGrouped
                    ? "var(--accent-primary)"
                    : isSorted
                      ? "var(--accent-secondary)"
                      : t.isLight ? "#15803D" : "#4ADE80";

                return (
                  <motion.div
                    key={row.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: isFiltered ? 0.68 : 1, x: 0 }}
                    transition={{
                      delay: rIdx * 0.08,
                      type: "spring",
                      stiffness: 320,
                      damping: 26,
                    }}
                    className="relative flex items-center justify-between gap-2 rounded-lg px-3 py-2 overflow-hidden"
                    style={{
                      backgroundColor: bg,
                      color: fg,
                      border: `1px solid ${isFiltered ? "rgba(239,68,68,0.28)" : "rgba(255,255,255,0.06)"}`,
                    }}
                  >
                    {/* Animated laser slice across rejected rows */}
                    {isFiltered && (
                      <motion.span
                        aria-hidden="true"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ delay: 0.25 + rIdx * 0.08, duration: 0.45, ease: "easeOut" }}
                        className="pointer-events-none absolute left-2 right-2 top-1/2 h-[1.5px] origin-left bg-rose-500/80"
                      />
                    )}
                    <span className={`truncate ${isFiltered ? "opacity-80" : "font-medium"}`}>
                      {row.label}
                    </span>
                    <span className="shrink-0 text-[11px] font-semibold">
                      {row.metric}
                    </span>
                  </motion.div>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * 3. Practice Beyond Fill-in-the-Blank — 6 Cards with Unique Mini Motion Graphics
 */
function FormatMicroVisual({ code }: { code: string }) {
  if (code === "A") {
    return (
      <div className="flex items-center gap-1 font-mono text-[10px]" style={{ color: "var(--accent-secondary)" }}>
        <span>SELECT</span>
        <motion.span
          animate={{ opacity: [1, 0, 1] }}
          transition={{ duration: 0.9, repeat: Infinity }}
          className="inline-block h-3 w-[2px] rounded-full"
          style={{ backgroundColor: "var(--accent-primary)" }}
        />
      </div>
    );
  }
  if (code === "B") {
    return (
      <div className="flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.9, 1.08, 0.9] }}
            transition={{ duration: 1.8, delay: i * 0.25, repeat: Infinity }}
            className="h-2 w-4 rounded-sm"
            style={{ backgroundColor: "var(--accent-primary)" }}
          />
        ))}
      </div>
    );
  }
  if (code === "C") {
    return (
      <motion.span
        animate={{ backgroundColor: ["rgba(239,68,68,0.22)", "rgba(34,197,94,0.24)", "rgba(239,68,68,0.22)"] }}
        transition={{ duration: 2.2, repeat: Infinity }}
        className="rounded-full px-2 py-0.5 text-[9.5px] font-mono font-semibold"
        style={{ color: "var(--text-primary)" }}
      >
        fix → ok
      </motion.span>
    );
  }
  if (code === "D") {
    return (
      <div className="flex items-center gap-1">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            animate={{
              scale: i === 1 ? [1, 1.25, 1] : 1,
              opacity: i === 1 ? [0.85, 1, 0.85] : 0.35,
            }}
            style={{
              backgroundColor:
                i === 1 ? "var(--accent-secondary)" : "var(--text-muted)",
            }}
            transition={{ duration: 1.6, repeat: Infinity }}
            className="h-2.5 w-2.5 rounded-full"
          />
        ))}
      </div>
    );
  }
  if (code === "E") {
    return (
      <motion.span
        animate={{ opacity: [0.45, 1, 0.45] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="rounded px-2 py-0.5 text-[9.5px] font-mono border border-dashed"
        style={{ borderColor: "var(--accent-primary)", color: "var(--accent-primary)" }}
      >
        [ _____ ]
      </motion.span>
    );
  }
  return (
    <div className="flex items-end gap-0.5 h-3.5">
      {[0.4, 0.75, 0.55, 1].map((h, i) => (
        <motion.span
          key={i}
          animate={{ scaleY: [0.45, h, 0.6, h] }}
          transition={{ duration: 2, delay: i * 0.16, repeat: Infinity }}
          className="w-1.5 h-full rounded-sm origin-bottom"
          style={{ backgroundColor: i === 3 ? "var(--accent-secondary)" : "var(--accent-primary)" }}
        />
      ))}
    </div>
  );
}

export function AnimatedQuestionFormatsGrid({
  formats,
}: {
  formats: Array<{ code: string; title: string; desc: string }>;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {formats.map((f, idx) => (
        <SpotlightMotionCard key={f.code} delay={idx * 0.06} className="h-full p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <motion.span
                whileHover={{ rotate: 12, scale: 1.12 }}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold font-mono"
                style={{
                  backgroundColor: "color-mix(in srgb, var(--accent-primary) 20%, transparent)",
                  border: "1px solid color-mix(in srgb, var(--accent-primary) 35%, transparent)",
                  color: "var(--accent-primary)",
                }}
              >
                {f.code}
              </motion.span>
              <h3 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
                {f.title}
              </h3>
            </div>
            <FormatMicroVisual code={f.code} />
          </div>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            {f.desc}
          </p>
        </SpotlightMotionCard>
      ))}
    </div>
  );
}

/**
 * 4. Animated SQL Detective Banner with Radar Scanline
 */
export function AnimatedMysteryBanner() {
  const t = useSurfaceTokens();
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6 }}
      className="relative rounded-2xl p-6 sm:p-8 grid gap-8 lg:grid-cols-12 items-center overflow-hidden backdrop-blur-xl"
      style={{
        backgroundColor: t.cardBg,
        border: "1px solid rgba(245, 158, 11, 0.35)",
      }}
    >
      {/* Sweeping vertical radar shimmer */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 w-40 opacity-20"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(245, 158, 11, 0.65), transparent)",
        }}
        animate={{ x: ["-200%", "900%"] }}
        transition={{ duration: 6.5, repeat: Infinity, ease: "linear" }}
      />

      <div className="relative z-10 lg:col-span-7 space-y-3">
        <Badge variant="warning">SQL Detective Mode</Badge>
        <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
          Case 001: The Missing Million
        </h2>
        <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--text-secondary)" }}>
          Query audit logs, cross-reference accounts, inspect employee logins, and record
          clues in your investigative journal to unmask suspects across six original SQL mysteries.
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <MagneticButton className="rounded-lg">
            <Button asChild>
              <Link href="/mystery">
                <FileSearch className="h-4 w-4" />
                Enter Detective Desk
              </Link>
            </Button>
          </MagneticButton>
          <Badge variant="muted" className="py-1.5 px-3">
            Ranks: Rookie Detective → SQL Master Detective
          </Badge>
        </div>
      </div>

      <div
        className="relative z-10 lg:col-span-5 rounded-xl p-4 font-mono text-xs space-y-2.5 overflow-hidden"
        style={{
          backgroundColor: t.innerBg,
          border: `1px solid ${t.border}`,
        }}
      >
        <div className="flex items-center justify-between text-amber-400">
          <span>CASE FILE #001</span>
          <span className="inline-flex items-center gap-1.5">
            <motion.span
              animate={{ opacity: [1, 0.25, 1] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              className="h-2 w-2 rounded-full bg-amber-400"
            />
            CLEARANCE: OPEN
          </span>
        </div>
        <p style={{ color: "var(--text-secondary)" }}>
          6 independent fraud, leak, and inventory investigations. Query real tables, unlock evidence clues, and submit your verdict.
        </p>
        <div
          className="pt-2 border-t flex items-center gap-1"
          style={{
            borderColor: t.border,
            color: "var(--accent-secondary)",
          }}
        >
          <span className="truncate">
            SELECT account_id, SUM(amount) FROM transfers WHERE flagged = true GROUP BY 1;
          </span>
          <motion.span
            animate={{ opacity: [1, 0, 1] }}
            transition={{ duration: 0.85, repeat: Infinity }}
            className="inline-block h-3.5 w-[2px] shrink-0 bg-amber-400"
          />
        </div>
      </div>
    </motion.div>
  );
}

/**
 * 5. 6 Production-Style Analytical Datasets — Animated Schema Cards & Sparklines
 */
const SPARK_PATHS = [
  "M0,22 L12,18 L24,20 L36,11 L48,14 L60,6 L72,4",
  "M0,20 L12,12 L24,16 L36,8 L48,18 L60,7 L72,10",
  "M0,24 L12,19 L24,13 L36,15 L48,9 L60,11 L72,5",
  "M0,18 L12,16 L24,14 L36,11 L48,10 L60,8 L72,6",
  "M0,22 L12,14 L24,17 L36,9 L48,12 L60,5 L72,7",
  "M0,23 L12,20 L24,15 L36,12 L48,8 L60,9 L72,3",
];

export function AnimatedDatasetsGrid({
  datasets,
}: {
  datasets: Array<{ name: string; tables: string; focus: string }>;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {datasets.map((d, idx) => {
        const tableList = d.tables.split(",").map((s) => s.trim());
        return (
          <SpotlightMotionCard key={d.name} delay={idx * 0.06} className="h-full p-5 flex flex-col justify-between gap-3">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <motion.span
                      animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.15, 0.9] }}
                      transition={{ duration: 2.2, delay: idx * 0.25, repeat: Infinity }}
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: "var(--accent-secondary)" }}
                    />
                    <h3 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
                      {d.name}
                    </h3>
                  </div>
                </div>
                <Layers className="h-4 w-4 shrink-0" style={{ color: "var(--accent-secondary)" }} />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {tableList.map((tbl) => (
                  <span
                    key={tbl}
                    className="rounded-md px-2 py-0.5 font-mono text-[10.5px]"
                    style={{
                      backgroundColor: "color-mix(in srgb, var(--accent-primary) 12%, transparent)",
                      border: "1px solid color-mix(in srgb, var(--accent-primary) 24%, transparent)",
                      color: "var(--accent-primary)",
                    }}
                  >
                    {tbl}
                  </span>
                ))}
              </div>

              <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                {d.focus}
              </p>
            </div>

            {/* Animated SVG mini trend line */}
            <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: "color-mix(in srgb, var(--text-primary) 8%, transparent)" }}>
              <span className="font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
                {tableList.length} relational tables
              </span>
              <svg width="72" height="26" viewBox="0 0 72 26" className="overflow-visible">
                <motion.path
                  d={SPARK_PATHS[idx % SPARK_PATHS.length]}
                  fill="none"
                  stroke="var(--accent-secondary)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0.4 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.4, delay: idx * 0.1, ease: "easeInOut" }}
                />
              </svg>
            </div>
          </SpotlightMotionCard>
        );
      })}
    </div>
  );
}

/**
 * 6. Daily Missions / XP Levels / Mistake Coaching Trio with Live Micro-Animations
 */
export function AnimatedFeatureTrio() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Streak Card */}
      <SpotlightMotionCard delay={0} className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <motion.div
            animate={{ scale: [1, 1.16, 1.04, 1], rotate: [0, -5, 5, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400"
          >
            <Flame className="h-5 w-5" />
          </motion.div>
          <div className="flex items-center gap-1">
            {[0, 1, 2, 3, 4, 5, 6].map((d) => (
              <motion.span
                key={d}
                animate={{ opacity: [0.35, 1, 0.35], scale: [0.9, 1.12, 0.9] }}
                transition={{ duration: 1.8, delay: d * 0.18, repeat: Infinity }}
                className="h-3 w-3 rounded-[3px] bg-amber-400/80"
              />
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            Daily Missions &amp; Streaks
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Timezone-aware daily SQL missions, streak multipliers, and activity heatmaps keep your habit consistent.
          </p>
        </div>
      </SpotlightMotionCard>

      {/* XP Levels Card */}
      <SpotlightMotionCard delay={0.1} className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <motion.div
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0"
            style={{
              backgroundColor: "color-mix(in srgb, var(--accent-primary) 18%, transparent)",
              border: "1px solid color-mix(in srgb, var(--accent-primary) 35%, transparent)",
              color: "var(--accent-primary)",
            }}
          >
            <Award className="h-5 w-5" />
          </motion.div>
          <div className="flex-1 space-y-1">
            <div className="flex justify-between font-mono text-[10px]" style={{ color: "var(--text-muted)" }}>
              <span>LVL 5</span>
              <span style={{ color: "var(--accent-primary)" }}>+125 XP</span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: "color-mix(in srgb, var(--text-primary) 10%, transparent)" }}>
              <motion.div
                animate={{ scaleX: [0.22, 0.88, 0.22] }}
                transition={{ duration: 3.8, repeat: Infinity, ease: "easeInOut" }}
                className="h-full origin-left rounded-full"
                style={{
                  background: "linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))",
                }}
              />
            </div>
          </div>
        </div>
        <div className="space-y-1.5">
          <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            XP Levels &amp; Badges
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Advance from SQL Beginner to SQL Master with transaction-verified XP across PostgreSQL and MySQL tracks.
          </p>
        </div>
      </SpotlightMotionCard>

      {/* Mistake Coaching Card */}
      <SpotlightMotionCard delay={0.2} className="p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400"
          >
            <ShieldCheck className="h-5 w-5" />
          </motion.div>
          <div className="flex items-center gap-1.5 font-mono text-[10px]">
            {["JOIN", "NULL", "GROUP"].map((chip, i) => (
              <motion.span
                key={chip}
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 2.1, delay: i * 0.65, repeat: Infinity }}
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 bg-emerald-500/12 border border-emerald-500/30 text-emerald-400"
              >
                <CheckCircle2 className="h-2.5 w-2.5" />
                {chip}
              </motion.span>
            ))}
          </div>
        </div>
        <div className="space-y-1.5">
          <h3 className="text-lg font-bold" style={{ color: "var(--text-primary)" }}>
            Mistake-Driven Coaching
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            Automatic error classification detects recurring JOIN, GROUP BY, or NULL mistakes and recommends targeted drills.
          </p>
        </div>
      </SpotlightMotionCard>
    </div>
  );
}

/**
 * 7. Animated FAQ Card Wrapper
 */
export function AnimatedFaqSection({
  faqs,
}: {
  faqs: Array<{ q: string; a: string }>;
}) {
  const t = useSurfaceTokens();
  return (
    <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.5 }}
        className="text-center space-y-2"
      >
        <motion.div
          animate={{ rotate: [0, 12, -12, 0], scale: [1, 1.15, 1] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          className="inline-flex"
        >
          <Sparkles className="h-5 w-5" style={{ color: "var(--accent-primary)" }} />
        </motion.div>
        <h2 className="text-2xl sm:text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
          Frequently Asked Questions
        </h2>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.55 }}
        className="relative rounded-2xl p-[1.5px] overflow-hidden"
      >
        {/* Subtle orbiting shimmer border */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-[80%] opacity-45"
          style={{
            background:
              "conic-gradient(from 0deg, transparent 0deg, transparent 250deg, var(--accent-primary) 300deg, var(--accent-secondary) 340deg, transparent 360deg)",
          }}
          animate={{ rotate: 360 }}
          transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
        />
        <div
          className="relative rounded-[14.5px] px-6 backdrop-blur-xl"
          style={{
            backgroundColor: t.cardBg,
            border: `1px solid ${t.border}`,
          }}
        >
          <Accordion type="single" collapsible>
            {faqs.map((item, i) => (
              <AccordionItem key={item.q} value={`faq-${i}`}>
                <AccordionTrigger>{item.q}</AccordionTrigger>
                <AccordionContent>{item.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </motion.div>

      {/* Subtle bottom CTA */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="flex justify-center pt-4"
      >
        <MagneticButton className="rounded-xl">
          <Button asChild size="lg">
            <Link href="/auth/signup">
              Start Learning Free
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </MagneticButton>
      </motion.div>
    </section>
  );
}
