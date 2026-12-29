"use client";

import * as React from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Database,
  GitMerge,
  Layers,
  Pause,
  Play,
  SearchCode,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import {
  InteractiveConstellationBg,
  MorphingLiquidBlob,
} from "@/components/vfx/AmbientCinemaVfx";

interface SqlScene {
  id: string;
  tabLabel: string;
  badge: string;
  dbLabel: string;
  caption: string;
  sqlLines: string[];
  activeLine: number;
  icon: "join" | "window" | "detective";
  columns: string[];
  rows: Array<{
    id: string;
    cells: string[];
    status: string;
    tone: "accent" | "success" | "warning" | "muted";
  }>;
}

const SQL_SCENES: SqlScene[] = [
  {
    id: "join",
    tabLabel: "INNER JOIN",
    badge: "Matched Keys",
    dbLabel: "PostgreSQL 19",
    caption: "Watch relational rows dock together live on customer_id = id.",
    sqlLines: [
      "SELECT c.name, o.total, o.status",
      "FROM customers c",
      "INNER JOIN orders o ON o.customer_id = c.id",
      "WHERE o.status = 'completed'",
      "ORDER BY o.total DESC;",
    ],
    activeLine: 2,
    icon: "join",
    columns: ["CUSTOMER", "TOTAL", "STATUS"],
    rows: [
      { id: "j1", cells: ["Aria Chen", "$1,480", "matched"], status: "FK = 104", tone: "success" },
      { id: "j2", cells: ["Liam Brooks", "$920", "matched"], status: "FK = 112", tone: "accent" },
      { id: "j3", cells: ["Maya Patel", "$640", "matched"], status: "FK = 108", tone: "accent" },
    ],
  },
  {
    id: "window",
    tabLabel: "WINDOW",
    badge: "Partition Rank",
    dbLabel: "MySQL 8.0",
    caption: "Compute department rankings without collapsing individual rows.",
    sqlLines: [
      "SELECT name, dept, salary,",
      "  RANK() OVER (",
      "    PARTITION BY dept ORDER BY salary DESC",
      "  ) AS dept_rank",
      "FROM employees;",
    ],
    activeLine: 2,
    icon: "window",
    columns: ["ENGINEER", "DEPT", "SALARY"],
    rows: [
      { id: "w1", cells: ["Noah Kim", "Platform", "$168k"], status: "RANK #1", tone: "success" },
      { id: "w2", cells: ["Elena Rossi", "Platform", "$152k"], status: "RANK #2", tone: "accent" },
      { id: "w3", cells: ["Samir Rao", "Data", "$161k"], status: "RANK #1", tone: "success" },
    ],
  },
  {
    id: "detective",
    tabLabel: "MYSTERY",
    badge: "Case #001",
    dbLabel: "SQL Detective",
    caption: "Filter millions of ledger entries to expose after-hours anomalies.",
    sqlLines: [
      "SELECT account_id, amount, tx_hour",
      "FROM wire_transfers",
      "WHERE amount > 50000",
      "  AND tx_hour BETWEEN 0 AND 4",
      "ORDER BY amount DESC;",
    ],
    activeLine: 2,
    icon: "detective",
    columns: ["ACCOUNT", "AMOUNT", "TIME"],
    rows: [
      { id: "d1", cells: ["ACCT-9042", "$142,500", "02:14 AM"], status: "SUSPECT", tone: "warning" },
      { id: "d2", cells: ["ACCT-3318", "$89,000", "03:41 AM"], status: "FLAGGED", tone: "warning" },
      { id: "d3", cells: ["ACCT-1120", "$64,200", "01:09 AM"], status: "REVIEW", tone: "muted" },
    ],
  },
];

const FLOATING_TOKENS = [
  { text: "SELECT *", top: "14%", left: "6%", delay: 0, dur: 11 },
  { text: "INNER JOIN", top: "24%", left: "44%", delay: 1.2, dur: 13 },
  { text: "GROUP BY", top: "74%", left: "8%", delay: 0.7, dur: 12 },
  { text: "OVER ()", top: "82%", left: "41%", delay: 2.1, dur: 14 },
  { text: "WITH cte AS", top: "10%", left: "78%", delay: 1.5, dur: 15 },
  { text: "HAVING", top: "88%", left: "82%", delay: 0.4, dur: 12.5 },
  { text: "EXPLAIN", top: "48%", left: "4%", delay: 2.6, dur: 16 },
  { text: "RANK()", top: "54%", left: "92%", delay: 1.9, dur: 13.5 },
];

const SCENE_DURATION_MS = 4600;

function SceneIcon({ icon }: { icon: SqlScene["icon"] }) {
  if (icon === "join") return <GitMerge className="h-3.5 w-3.5" />;
  if (icon === "window") return <Layers className="h-3.5 w-3.5" />;
  return <SearchCode className="h-3.5 w-3.5" />;
}

interface AuthShowcaseShellProps {
  mode: "signin" | "signup" | "forgot";
  children: React.ReactNode;
}

export function AuthShowcaseShell({ mode, children }: AuthShowcaseShellProps) {
  const { theme } = useTheme();
  const isLight = theme.mode === "light";

  const [sceneIdx, setSceneIdx] = React.useState(0);
  const [isPlaying, setIsPlaying] = React.useState(true);
  const [spotlight, setSpotlight] = React.useState({ x: 50, y: 30, active: false });

  React.useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % SQL_SCENES.length);
    }, SCENE_DURATION_MS);
    return () => window.clearInterval(id);
  }, [isPlaying]);

  const activeScene = SQL_SCENES[sceneIdx];

  const headline =
    mode === "signup"
      ? { top: "Go from", accent: "SELECT *", bottom: "to SQL Architect." }
      : mode === "forgot"
        ? { top: "Restore your", accent: "workspace", bottom: "in seconds." }
        : { top: "Master SQL by", accent: "watching it", bottom: "come alive." };

  const subcopy =
    mode === "signup"
      ? "Write real PostgreSQL & MySQL queries, solve detective mysteries, and earn XP on every breakthrough."
      : mode === "forgot"
        ? "Generate a secure 1-hour recovery link to jump straight back into your saved queries and streaks."
        : "Interactive flow animations, dual PostgreSQL & MySQL sandboxes, company interviews, and gamified mastery.";

  const cardSurface = isLight
    ? "rgba(255, 255, 255, 0.84)"
    : "color-mix(in srgb, var(--bg-card) 82%, transparent)";

  const innerSurface = isLight
    ? "rgba(15, 23, 42, 0.04)"
    : "color-mix(in srgb, var(--bg-editor) 86%, transparent)";

  const hairline = isLight
    ? "rgba(15, 23, 42, 0.1)"
    : "color-mix(in srgb, var(--text-primary) 10%, transparent)";

  const rowBadgeColors = (tone: SqlScene["rows"][number]["tone"]) => {
    if (tone === "success") {
      return isLight
        ? "bg-emerald-500/12 text-emerald-700 border-emerald-500/25"
        : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    }
    if (tone === "warning") {
      return isLight
        ? "bg-amber-500/14 text-amber-800 border-amber-500/30"
        : "bg-amber-500/15 text-amber-300 border-amber-500/30";
    }
    if (tone === "accent") {
      return "border-[color:var(--accent-primary)]/35 bg-[color:var(--accent-primary)]/15 text-[color:var(--accent-primary)]";
    }
    return isLight
      ? "bg-slate-500/10 text-slate-600 border-slate-500/20"
      : "bg-white/[0.06] text-[color:var(--text-secondary)] border-white/[0.12]";
  };

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden flex flex-col"
      style={{
        backgroundColor: "var(--bg-main)",
        color: "var(--text-primary)",
      }}
    >
      {/* Interactive particle constellation background */}
      <InteractiveConstellationBg />

      {/* Subtle drafting grid with vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 qq-drafting-grid opacity-50"
        style={{
          maskImage:
            "radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 85% 75% at 50% 45%, black 35%, transparent 100%)",
        }}
      />

      {/* Organic breathing gradient blobs */}
      <MorphingLiquidBlob className="-top-24 -left-28 w-[640px] h-[340px]" />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-32 right-[-6%] h-[420px] w-[420px] rounded-full blur-[120px] z-0"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--accent-secondary) 28%, transparent), transparent 70%)",
        }}
        animate={{ scale: [1, 1.18, 1], x: [0, -24, 0], y: [0, -18, 0] }}
        transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed top-[20%] left-[22%] h-[320px] w-[320px] rounded-full blur-[110px] z-0"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--accent-primary) 22%, transparent), transparent 72%)",
        }}
        animate={{ scale: [1.08, 0.94, 1.08], opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Floating ambient SQL tokens */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden hidden sm:block">
        {FLOATING_TOKENS.map((tok) => (
          <motion.span
            key={tok.text}
            className="absolute font-mono text-[11px] font-semibold tracking-wider select-none"
            style={{
              top: tok.top,
              left: tok.left,
              color: isLight ? "rgba(15, 23, 42, 0.14)" : "rgba(255, 255, 255, 0.1)",
            }}
            animate={{
              y: [0, -14, 0],
              x: [0, 6, 0],
              opacity: isLight ? [0.22, 0.45, 0.22] : [0.16, 0.36, 0.16],
            }}
            transition={{
              duration: tok.dur,
              delay: tok.delay,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            {tok.text}
          </motion.span>
        ))}
      </div>

      {/* Top Navigation Bar */}
      <header className="relative z-20 flex items-center justify-between px-5 sm:px-8 pt-5 pb-2 max-w-7xl w-full mx-auto">
        <Link href="/" className="group flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center">
            <motion.span
              aria-hidden="true"
              className="absolute inset-0 rounded-xl opacity-75"
              style={{
                border: "1.5px solid color-mix(in srgb, var(--accent-primary) 55%, transparent)",
                background:
                  "linear-gradient(135deg, color-mix(in srgb, var(--accent-primary) 24%, transparent), color-mix(in srgb, var(--accent-secondary) 14%, transparent))",
              }}
              animate={{ rotate: [0, 6, 0, -6, 0], scale: [1, 1.04, 1] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            />
            <Database
              className="relative h-5 w-5 transition-transform duration-300 group-hover:scale-110"
              style={{ color: "var(--accent-primary)" }}
            />
          </div>
          <div className="leading-none">
            <span className="text-lg font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
              Query
              <span style={{ color: "var(--accent-primary)" }}>Quest</span>
            </span>
            <p className="text-[10px] font-mono uppercase tracking-[0.18em] mt-0.5" style={{ color: "var(--text-muted)" }}>
              SQL Studio
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              color: "var(--text-secondary)",
              border: `1px solid ${hairline}`,
              backgroundColor: cardSurface,
            }}
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Home
          </Link>
          <ThemeSwitcher compact />
        </div>
      </header>

      {/* Main Split Stage */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-8 py-6 sm:py-10">
        <div className="w-full max-w-6xl grid gap-8 lg:grid-cols-12 items-center">
          {/* LEFT STAGE: Animated SQL Execution Theater (Desktop) */}
          <motion.section
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="hidden lg:flex lg:col-span-7 flex-col gap-6 pr-4"
          >
            {/* Status chip */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.45 }}
              className="inline-flex w-fit items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-medium backdrop-blur-md"
              style={{
                border: "1px solid color-mix(in srgb, var(--accent-primary) 30%, transparent)",
                backgroundColor: "color-mix(in srgb, var(--accent-primary) 10%, transparent)",
                color: "var(--accent-primary)",
              }}
            >
              <span className="relative flex h-2 w-2">
                <span
                  className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75"
                  style={{ backgroundColor: "var(--accent-primary)" }}
                />
                <span
                  className="relative inline-flex rounded-full h-2 w-2"
                  style={{ backgroundColor: "var(--accent-primary)" }}
                />
              </span>
              Live Dual-Engine Sandbox · PostgreSQL & MySQL 8.0
            </motion.div>

            {/* Kinetic Display Headline */}
            <div className="space-y-3">
              <h1
                className="text-4xl xl:text-[52px] font-extrabold tracking-tight leading-[1.06]"
                style={{ color: "var(--text-primary)" }}
              >
                {headline.top}{" "}
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(120deg, var(--accent-primary), var(--accent-secondary))",
                  }}
                >
                  {headline.accent}
                </span>
                <br />
                {headline.bottom}
              </h1>
              <p
                className="max-w-xl text-[15px] leading-relaxed"
                style={{ color: "var(--text-secondary)" }}
              >
                {subcopy}
              </p>
            </div>

            {/* Interactive Live SQL Execution Theater Card */}
            <div
              className="relative rounded-2xl overflow-hidden backdrop-blur-xl shadow-2xl"
              style={{
                backgroundColor: cardSurface,
                border: `1px solid ${hairline}`,
                boxShadow: isLight
                  ? "0 24px 60px -20px rgba(15, 23, 42, 0.14)"
                  : "0 28px 80px -24px rgba(0, 0, 0, 0.72)",
              }}
            >
              {/* Animated timeline progress bar */}
              <div className="h-[2.5px] w-full overflow-hidden" style={{ backgroundColor: hairline }}>
                <motion.div
                  key={`${activeScene.id}-${isPlaying ? "play" : "pause"}`}
                  className="h-full origin-left"
                  style={{
                    background:
                      "linear-gradient(90deg, var(--accent-primary), var(--accent-secondary))",
                  }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: isPlaying ? 1 : 0.35 }}
                  transition={{
                    duration: isPlaying ? SCENE_DURATION_MS / 1000 : 0.3,
                    ease: "linear",
                  }}
                />
              </div>

              {/* Card toolbar */}
              <div
                className="flex items-center justify-between px-4 py-2.5"
                style={{ borderBottom: `1px solid ${hairline}` }}
              >
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 mr-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
                  </div>
                  <div className="flex items-center gap-1 rounded-lg p-0.5" style={{ backgroundColor: innerSurface }}>
                    {SQL_SCENES.map((scene, idx) => {
                      const active = idx === sceneIdx;
                      return (
                        <button
                          key={scene.id}
                          type="button"
                          onClick={() => setSceneIdx(idx)}
                          className="relative px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer flex items-center gap-1.5"
                          style={{
                            color: active ? "var(--text-primary)" : "var(--text-muted)",
                          }}
                        >
                          {active && (
                            <motion.span
                              layoutId="auth-scene-pill"
                              transition={{ type: "spring", stiffness: 380, damping: 30 }}
                              className="absolute inset-0 rounded-md"
                              style={{
                                backgroundColor: "color-mix(in srgb, var(--accent-primary) 22%, transparent)",
                                border: "1px solid color-mix(in srgb, var(--accent-primary) 38%, transparent)",
                              }}
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-1">
                            <SceneIcon icon={scene.icon} />
                            {scene.tabLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  title={isPlaying ? "Pause preview" : "Resume preview"}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md transition-colors cursor-pointer"
                  style={{
                    color: "var(--text-secondary)",
                    backgroundColor: innerSurface,
                    border: `1px solid ${hairline}`,
                  }}
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
                </button>
              </div>

              {/* Animated Scene Body */}
              <div className="p-4">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeScene.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                    className="grid grid-cols-12 gap-3.5 items-stretch"
                  >
                    {/* SQL Terminal */}
                    <div
                      className="col-span-6 rounded-xl p-3 font-mono text-[11.5px] leading-6 relative overflow-hidden"
                      style={{
                        backgroundColor: innerSurface,
                        border: `1px solid ${hairline}`,
                      }}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span
                          className="text-[10px] uppercase tracking-widest font-semibold"
                          style={{ color: "var(--accent-secondary)" }}
                        >
                          {activeScene.dbLabel}
                        </span>
                        <span
                          className="rounded px-1.5 py-0.5 text-[9.5px] font-semibold"
                          style={{
                            backgroundColor: "color-mix(in srgb, var(--accent-primary) 16%, transparent)",
                            color: "var(--accent-primary)",
                          }}
                        >
                          {activeScene.badge}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        {activeScene.sqlLines.map((line, i) => {
                          const highlighted = i === activeScene.activeLine;
                          return (
                            <motion.div
                              key={line}
                              initial={{ opacity: 0, x: -6 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.055, duration: 0.28 }}
                              className="flex items-center gap-2 rounded px-1.5 -mx-1.5"
                              style={{
                                backgroundColor: highlighted
                                  ? "color-mix(in srgb, var(--accent-primary) 16%, transparent)"
                                  : "transparent",
                                borderLeft: highlighted
                                  ? "2px solid var(--accent-primary)"
                                  : "2px solid transparent",
                              }}
                            >
                              <span
                                className="w-3 text-right text-[10px] select-none opacity-45"
                                style={{ color: "var(--text-muted)" }}
                              >
                                {i + 1}
                              </span>
                              <span
                                className="whitespace-pre truncate"
                                style={{
                                  color: highlighted ? "var(--text-primary)" : "var(--text-secondary)",
                                  fontWeight: highlighted ? 600 : 400,
                                }}
                              >
                                {line}
                              </span>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Live Animated Result Rows */}
                    <div
                      className="col-span-6 rounded-xl p-3 flex flex-col justify-between relative overflow-hidden"
                      style={{
                        backgroundColor: innerSurface,
                        border: `1px solid ${hairline}`,
                      }}
                    >
                      <div>
                        <div
                          className="grid grid-cols-3 text-[9.5px] font-mono uppercase tracking-wider pb-1.5 mb-2"
                          style={{
                            color: "var(--text-muted)",
                            borderBottom: `1px solid ${hairline}`,
                          }}
                        >
                          {activeScene.columns.map((col) => (
                            <span key={col}>{col}</span>
                          ))}
                        </div>
                        <div className="space-y-1.5">
                          {activeScene.rows.map((row, rIdx) => (
                            <motion.div
                              key={row.id}
                              initial={{ opacity: 0, x: 14, scale: 0.96 }}
                              animate={{ opacity: 1, x: 0, scale: 1 }}
                              transition={{
                                delay: 0.14 + rIdx * 0.09,
                                type: "spring",
                                stiffness: 320,
                                damping: 24,
                              }}
                              className="flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-[11px]"
                              style={{
                                backgroundColor: isLight
                                  ? "rgba(255,255,255,0.75)"
                                  : "rgba(255,255,255,0.03)",
                                border: `1px solid ${hairline}`,
                              }}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className="font-medium truncate"
                                  style={{ color: "var(--text-primary)" }}
                                >
                                  {row.cells[0]}
                                </span>
                                <span
                                  className="font-mono text-[10.5px] shrink-0"
                                  style={{ color: "var(--text-secondary)" }}
                                >
                                  {row.cells[1]}
                                </span>
                              </div>
                              <span
                                className={`shrink-0 rounded-full border px-1.5 py-0.5 text-[9px] font-mono font-semibold ${rowBadgeColors(row.tone)}`}
                              >
                                {row.status}
                              </span>
                            </motion.div>
                          ))}
                        </div>
                      </div>

                      <p className="mt-2.5 text-[11px] leading-snug" style={{ color: "var(--text-muted)" }}>
                        {activeScene.caption}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            {/* Bento Capability Micro-Strip */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Sparkles, label: "Flow Canvas VFX", desc: "Step-by-step animation" },
                { icon: Trophy, label: "Company Rounds", desc: "17+ interview tracks" },
                { icon: ShieldCheck, label: "Private Sync", desc: "Cloud XP & saved SQL" },
              ].map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.25 + i * 0.08, duration: 0.45 }}
                  whileHover={{ y: -3 }}
                  className="rounded-xl p-3 backdrop-blur-md transition-shadow"
                  style={{
                    backgroundColor: cardSurface,
                    border: `1px solid ${hairline}`,
                  }}
                >
                  <item.icon
                    className="h-4 w-4 mb-1.5"
                    style={{ color: i === 1 ? "var(--accent-secondary)" : "var(--accent-primary)" }}
                  />
                  <p className="text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                    {item.label}
                  </p>
                  <p className="text-[11px] mt-0.5" style={{ color: "var(--text-muted)" }}>
                    {item.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </motion.section>

          {/* RIGHT STAGE: Interactive Spotlight Auth Card */}
          <motion.section
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 w-full max-w-md mx-auto"
          >
            {/* Mobile compact title above card */}
            <div className="lg:hidden text-center mb-5 space-y-1.5">
              <h1 className="text-2xl font-extrabold tracking-tight" style={{ color: "var(--text-primary)" }}>
                {headline.top}{" "}
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(120deg, var(--accent-primary), var(--accent-secondary))",
                  }}
                >
                  {headline.accent}
                </span>{" "}
                {headline.bottom}
              </h1>
            </div>

            {/* Animated Gradient Border Frame */}
            <div
              className="relative rounded-[22px] p-[1.5px] overflow-hidden shadow-2xl"
              style={{
                boxShadow: isLight
                  ? "0 24px 60px -18px rgba(15, 23, 42, 0.16)"
                  : "0 30px 90px -24px rgba(0, 0, 0, 0.8)",
              }}
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                setSpotlight({
                  x: ((e.clientX - r.left) / r.width) * 100,
                  y: ((e.clientY - r.top) / r.height) * 100,
                  active: true,
                });
              }}
              onPointerLeave={() => setSpotlight((s) => ({ ...s, active: false }))}
            >
              {/* Slow rotating conic sheen */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[60%]"
                style={{
                  background:
                    "conic-gradient(from 0deg, transparent 0deg, transparent 220deg, var(--accent-primary) 280deg, var(--accent-secondary) 330deg, transparent 360deg)",
                  opacity: isLight ? 0.45 : 0.72,
                }}
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              />

              {/* Subtle static perimeter backing */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[22px]"
                style={{ border: `1px solid ${hairline}` }}
              />

              {/* Inner Glass Card */}
              <div
                className="relative rounded-[20.5px] p-6 sm:p-7 backdrop-blur-2xl overflow-hidden"
                style={{ backgroundColor: cardSurface }}
              >
                {/* Mouse-tracking spotlight overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  style={{
                    opacity: spotlight.active ? 1 : 0,
                    background: `radial-gradient(360px circle at ${spotlight.x}% ${spotlight.y}%, color-mix(in srgb, var(--accent-primary) ${isLight ? "10%" : "14%"}, transparent), transparent 60%)`,
                  }}
                />

                <div className="relative z-10 space-y-5">
                  {/* Animated Mode Switcher Pill (Sign In <-> Sign Up) */}
                  {mode !== "forgot" && (
                    <div
                      className="grid grid-cols-2 rounded-xl p-1"
                      style={{
                        backgroundColor: innerSurface,
                        border: `1px solid ${hairline}`,
                      }}
                    >
                      {[
                        { id: "signin", label: "Sign In", href: "/auth/signin" },
                        { id: "signup", label: "Create Account", href: "/auth/signup" },
                      ].map((tab) => {
                        const active = mode === tab.id;
                        return (
                          <Link
                            key={tab.id}
                            href={tab.href}
                            className="relative rounded-lg py-2 text-center text-xs font-semibold transition-colors"
                            style={{
                              color: active ? "var(--text-primary)" : "var(--text-muted)",
                            }}
                          >
                            {active && (
                              <motion.span
                                layoutId="auth-mode-pill"
                                transition={{ type: "spring", stiffness: 360, damping: 30 }}
                                className="absolute inset-0 rounded-lg shadow-sm"
                                style={{
                                  backgroundColor: isLight
                                    ? "#FFFFFF"
                                    : "color-mix(in srgb, var(--bg-card-hover) 95%, transparent)",
                                  border: `1px solid ${hairline}`,
                                }}
                              />
                            )}
                            <span className="relative z-10">{tab.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}

                  {children}
                </div>
              </div>
            </div>
          </motion.section>
        </div>
      </main>
    </div>
  );
}
