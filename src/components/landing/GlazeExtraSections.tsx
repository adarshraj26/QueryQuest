"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Check,
  Code2,
  ListOrdered,
  Play,
  ShieldCheck,
  Sparkles,
  Terminal,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================================
 * #1 — Interactive Playground Split-Preview
 * ========================================================================== */
interface PresetQuery {
  id: string;
  label: string;
  engine: string;
  sql: string;
  ms: number;
  columns: string[];
  rows: Array<Array<string | number>>;
  chartBars: Array<{ label: string; value: number; pct: number }>;
}

const PRESETS: PresetQuery[] = [
  {
    id: "top-earners",
    label: "Top Earners",
    engine: "PostgreSQL",
    sql: `SELECT name, dept, salary
FROM employees
WHERE active = true
ORDER BY salary DESC
LIMIT 4;`,
    ms: 4.2,
    columns: ["name", "dept", "salary"],
    rows: [
      ["Maya Chen", "Engineering", "$168,000"],
      ["Devon Patel", "Product", "$152,000"],
      ["Elena Rossi", "Engineering", "$146,500"],
      ["Noah Kim", "Data Science", "$139,000"],
    ],
    chartBars: [
      { label: "Maya", value: 168, pct: 100 },
      { label: "Devon", value: 152, pct: 90 },
      { label: "Elena", value: 146, pct: 87 },
      { label: "Noah", value: 139, pct: 82 },
    ],
  },
  {
    id: "join-rev",
    label: "JOIN Revenue",
    engine: "MySQL 8.0",
    sql: `SELECT c.segment,
  COUNT(o.id) AS orders,
  SUM(o.total) AS revenue
FROM customers c
INNER JOIN orders o
  ON o.customer_id = c.id
GROUP BY c.segment
ORDER BY revenue DESC;`,
    ms: 6.8,
    columns: ["segment", "orders", "revenue"],
    rows: [
      ["Enterprise", 42, "$94,200"],
      ["Mid-Market", 68, "$51,480"],
      ["Startup", 119, "$28,940"],
    ],
    chartBars: [
      { label: "Enterprise", value: 94, pct: 100 },
      { label: "Mid-Market", value: 51, pct: 55 },
      { label: "Startup", value: 29, pct: 31 },
    ],
  },
  {
    id: "window-rank",
    label: "RANK()",
    engine: "PostgreSQL",
    sql: `SELECT dept, name, salary,
  DENSE_RANK() OVER (
    PARTITION BY dept
    ORDER BY salary DESC
  ) AS rnk
FROM employees;`,
    ms: 5.1,
    columns: ["dept", "name", "salary", "rnk"],
    rows: [
      ["Engineering", "Maya Chen", "$168,000", 1],
      ["Engineering", "Elena Rossi", "$146,500", 2],
      ["Product", "Devon Patel", "$152,000", 1],
      ["Data Science", "Noah Kim", "$139,000", 1],
    ],
    chartBars: [
      { label: "Eng #1", value: 168, pct: 100 },
      { label: "Eng #2", value: 146, pct: 87 },
      { label: "Prod #1", value: 152, pct: 90 },
      { label: "Data #1", value: 139, pct: 82 },
    ],
  },
];

export function InteractivePlaygroundPreview() {
  const [activeId, setActiveId] = React.useState<string>(PRESETS[0].id);
  const preset = PRESETS.find((p) => p.id === activeId) ?? PRESETS[0];
  const [typedLen, setTypedLen] = React.useState<number>(preset.sql.length);

  React.useEffect(() => {
    const reduced = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    if (reduced) {
      const raf = requestAnimationFrame(() => setTypedLen(preset.sql.length));
      return () => cancelAnimationFrame(raf);
    }
    let idx = 0;
    const step = () => {
      idx = Math.min(preset.sql.length, idx + 4);
      setTypedLen(idx);
      if (idx < preset.sql.length) {
        timer = window.setTimeout(step, 16);
      }
    };
    let timer = window.setTimeout(step, 20);
    return () => window.clearTimeout(timer);
  }, [preset.id, preset.sql.length]);

  const shownSql = preset.sql.slice(0, typedLen);

  return (
    <section className="gz-section-band space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2.5 max-w-xl">
          <span className="gz-eyebrow">
            <Terminal className="h-3.5 w-3.5 text-[#ff5512]" />
            Live Split Preview
          </span>
          <h2
            className="text-3xl sm:text-4xl font-medium tracking-[-0.025em]"
            style={{ color: "var(--gz-ink)" }}
          >
            Run real SQL ideas before you sign up
          </h2>
        </div>

        <Link
          href="/playground"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#ff5512] px-5 text-sm font-medium text-white hover:bg-[#ff6a2f] transition-transform hover:scale-[1.03]"
        >
          Open Full Playground
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div
        data-dark-panel="true"
        className="rounded-[32px] overflow-hidden border border-white/10"
        style={{
          background: "var(--gz-panel)",
          color: "#f4f7fb",
          boxShadow: "var(--gz-panel-shadow)",
        }}
      >
        {/* Console Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 sm:px-6 py-3.5 bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5512]" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
            <span className="ml-2 font-mono text-[11px] text-slate-400">
              sandbox.sql · {preset.engine}
            </span>
          </div>

          <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-white/10 bg-black/30 p-1">
            {PRESETS.map((p) => {
              const active = p.id === activeId;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActiveId(p.id)}
                  className="relative rounded-full px-3 py-1 text-xs font-medium cursor-pointer transition-colors"
                  style={{ color: active ? "#ffffff" : "#94a3b8" }}
                >
                  {active && (
                    <motion.span
                      layoutId="landing-pg-preset"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-[#ff5512]"
                    />
                  )}
                  <span className="relative z-10">{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Split Editor + Live Results & Mini Chart */}
        <div className="grid lg:grid-cols-12">
          {/* SQL Editor Side */}
          <div className="lg:col-span-5 p-5 sm:p-7 border-b lg:border-b-0 lg:border-r border-white/10 flex flex-col justify-between gap-4 bg-[#0b0e14]">
            <pre className="font-mono text-xs sm:text-[13px] leading-relaxed text-sky-200 overflow-x-auto min-h-[156px]">
              <code>
                {shownSql}
                <span className="inline-block w-2 h-4 ml-0.5 align-middle bg-[#ff5512] animate-pulse" />
              </code>
            </pre>

            <div className="flex items-center justify-between pt-2 border-t border-white/[0.07] font-mono text-[11px] text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-emerald-400">
                <Check className="h-3.5 w-3.5" />
                {preset.rows.length} rows · {preset.ms}ms
              </span>
              <span className="inline-flex items-center gap-1 text-slate-300">
                <Play className="h-3 w-3 text-[#ff5512] fill-[#ff5512]" />
                {preset.engine}
              </span>
            </div>
          </div>

          {/* Results Table + Mini Bar Chart Side */}
          <div className="lg:col-span-7 p-5 sm:p-7 space-y-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={preset.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                <div className="overflow-x-auto rounded-2xl border border-white/10 bg-black/25">
                  <table className="w-full text-left text-xs font-mono">
                    <thead className="border-b border-white/10 text-[10.5px] uppercase tracking-wider text-slate-400">
                      <tr>
                        {preset.columns.map((c) => (
                          <th key={c} className="px-3.5 py-2.5 font-semibold">
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-slate-200">
                      {preset.rows.map((r, rIdx) => (
                        <tr key={rIdx} className="hover:bg-white/[0.03]">
                          {r.map((cell, cIdx) => (
                            <td key={cIdx} className="px-3.5 py-2.5 whitespace-nowrap">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Minimal Visual Bar Spark Chart */}
                <div className="space-y-2">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    Auto-Generated Chart Preview
                  </p>
                  <div className="space-y-2">
                    {preset.chartBars.map((bar, i) => (
                      <div key={bar.label} className="flex items-center gap-3 text-xs">
                        <span className="w-20 shrink-0 font-mono text-[11px] text-slate-300 truncate">
                          {bar.label}
                        </span>
                        <div className="flex-1 h-2.5 rounded-full bg-white/10 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${bar.pct}%` }}
                            transition={{ duration: 0.55, delay: i * 0.06, ease: "easeOut" }}
                            className="h-full rounded-full"
                            style={{
                              background:
                                i === 0
                                  ? "linear-gradient(90deg, #ff5512 0%, #ff8b42 100%)"
                                  : "#2b59ff",
                            }}
                          />
                        </div>
                        <span className="w-12 text-right font-mono text-[11px] text-slate-400 tabular-nums">
                          {bar.value}k
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * #3 — Horizontal Scroll-Driven "SQL Metro Line" Peek
 * ========================================================================== */
const METRO_STATIONS = [
  { num: "01", title: "Fundamentals", tag: "SELECT · WHERE" },
  { num: "02", title: "Aggregation", tag: "GROUP BY" },
  { num: "03", title: "Joins", tag: "INNER · LEFT" },
  { num: "04", title: "CTEs", tag: "WITH RECURSIVE" },
  { num: "05", title: "Windows", tag: "OVER() · LAG" },
  { num: "06", title: "Functions", tag: "DATES · JSON" },
  { num: "07", title: "DDL / DML", tag: "CREATE · ALTER" },
  { num: "08", title: "Tuning", tag: "EXPLAIN" },
  { num: "09", title: "Dialects", tag: "PG vs MySQL" },
];

const STAGE_CARDS = [
  {
    range: "01 — 03",
    title: "Foundations & Relations",
    desc: "Go from zero to writing confident multi-table JOINs, filters, and grouped KPI summaries.",
  },
  {
    range: "04 — 06",
    title: "Analytical Fluency",
    desc: "Master CTE pipelines, window frames, LAG/LEAD trends, date math, and JSON operations.",
  },
  {
    range: "07 — 09",
    title: "Production & Dialects",
    desc: "Design schemas, read EXPLAIN plans, and navigate PostgreSQL vs MySQL 8.0 idioms effortlessly.",
  },
];

export function SqlMetroPeek() {
  const wrapRef = React.useRef<HTMLElement>(null);
  const railFillRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = wrapRef.current;
    const fill = railFillRef.current;
    if (!el || !fill) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      fill.style.width = "100%";
      return;
    }

    const tween = gsap.fromTo(
      fill,
      { width: "10%" },
      {
        width: "100%",
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top 80%",
          end: "bottom 55%",
          scrub: 0.6,
        },
      }
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return (
    <section ref={wrapRef} className="gz-section-band space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2.5 max-w-xl">
          <span className="gz-eyebrow">Structured Path · 01 → 09</span>
          <h2
            className="text-3xl sm:text-4xl font-medium tracking-[-0.025em]"
            style={{ color: "var(--gz-ink)" }}
          >
            Nine stations from rookie to engineer
          </h2>
        </div>
        <Link href="/learn" className="gz-hero-cta-secondary h-11 px-5 text-sm">
          Explore Full Roadmap
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div
        data-dark-panel="true"
        className="rounded-[32px] p-6 sm:p-8 space-y-7 border border-white/10"
        style={{
          background: "var(--gz-panel)",
          color: "#f4f7fb",
          boxShadow: "var(--gz-panel-shadow)",
        }}
      >
        {/* Scroll-scrubbed rail */}
        <div className="overflow-x-auto pb-2">
          <div className="relative flex items-start justify-between min-w-[760px] px-2">
            <div className="absolute top-[22px] left-6 right-6 h-[3px] rounded-full bg-white/10" />
            <div
              ref={railFillRef}
              className="absolute top-[22px] left-6 h-[3px] rounded-full bg-gradient-to-r from-[#2b59ff] via-[#ff5512] to-[#ff8b42]"
              style={{ width: "30%" }}
            />
            {METRO_STATIONS.map((st, idx) => (
              <Link
                key={st.num}
                href="/learn"
                className="relative z-10 flex flex-col items-center gap-2 w-[78px] text-center group"
              >
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-2xl border font-mono text-xs font-bold transition-transform group-hover:-translate-y-1"
                  style={{
                    backgroundColor: idx === 0 ? "#ff5512" : "#151a24",
                    borderColor: idx === 0 ? "#ff5512" : "rgba(255,255,255,0.18)",
                    color: idx === 0 ? "#ffffff" : "#cbd5e1",
                  }}
                >
                  {st.num}
                </span>
                <span className="text-[11px] font-medium text-white">{st.title}</span>
                <span className="font-mono text-[9px] text-slate-400">{st.tag}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* 3 Signature Learning Phases */}
        <div className="grid gap-4 md:grid-cols-3 pt-2">
          {STAGE_CARDS.map((card) => (
            <div
              key={card.range}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 space-y-2"
            >
              <span className="font-mono text-[11px] font-bold text-[#ff5512]">
                STATIONS {card.range}
              </span>
              <h3 className="text-lg font-medium tracking-tight text-white">
                {card.title}
              </h3>
              <p className="text-xs leading-relaxed text-slate-300">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * #6 — Top SQL 100 Command Deck (Interactive Squircle Bento)
 * ========================================================================== */
const TOP100_TILES = [
  { cmd: "JOIN", count: 26, desc: "INNER, LEFT, SELF & multi-table", bg: "linear-gradient(135deg, #2b59ff 0%, #0d2288 100%)", fg: "#ffffff", span: "sm:col-span-2" },
  { cmd: "OVER()", count: 14, desc: "RANK, LAG, rolling sums", bg: "linear-gradient(135deg, #ff6c2b 0%, #d93800 100%)", fg: "#ffffff", span: "" },
  { cmd: "GROUP BY", count: 12, desc: "Rollups & HAVING filters", bg: "linear-gradient(135deg, #12151b 0%, #242b38 100%)", fg: "#ffffff", span: "" },
  { cmd: "DATE / STR", count: 11, desc: "Cohorts & text parsing", bg: "linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)", fg: "#0f172a", span: "" },
  { cmd: "CASE LAB", count: 10, desc: "Pivots & conditional KPIs", bg: "linear-gradient(135deg, #fde68a 0%, #f59e0b 100%)", fg: "#111418", span: "" },
  { cmd: "SELECT", count: 8, desc: "Distinct & projections", bg: "linear-gradient(135deg, #eef3f9 0%, #d8e3f0 100%)", fg: "#111418", span: "" },
  { cmd: "WHERE", count: 8, desc: "NULLs, IN & BETWEEN", bg: "linear-gradient(135deg, #1e1b4b 0%, #4338ca 100%)", fg: "#ffffff", span: "" },
  { cmd: "WITH CTE", count: 4, desc: "Readable pipelines", bg: "linear-gradient(135deg, #064e3b 0%, #10b981 100%)", fg: "#ffffff", span: "" },
  { cmd: "ORDER BY", count: 4, desc: "Top-N pagination", bg: "linear-gradient(135deg, #ffedd5 0%, #fdba74 100%)", fg: "#111418", span: "" },
  { cmd: "EXISTS", count: 3, desc: "Correlated checks", bg: "linear-gradient(135deg, #312e81 0%, #6366f1 100%)", fg: "#ffffff", span: "" },
];

export function Top100CommandBento() {
  return (
    <section className="gz-section-band space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2.5 max-w-xl">
          <span className="gz-eyebrow">
            <ListOrdered className="h-3.5 w-3.5 text-[#ff5512]" />
            Top SQL 100 Study Plan
          </span>
          <h2
            className="text-3xl sm:text-4xl font-medium tracking-[-0.025em]"
            style={{ color: "var(--gz-ink)" }}
          >
            100 interview essentials, sorted by command
          </h2>
        </div>

        <Link href="/top-100" className="gz-hero-cta-secondary h-11 px-5 text-sm">
          Open Top SQL 100
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3.5">
        {TOP100_TILES.map((t) => (
          <Link
            key={t.cmd}
            href="/top-100"
            className={`group relative overflow-hidden rounded-[26px] p-5 flex flex-col justify-between min-h-[144px] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-xl ${t.span}`}
            style={{ background: t.bg, color: t.fg }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold tracking-wider opacity-85">
                {t.cmd}
              </span>
              <ArrowRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-1" />
            </div>
            <div>
              <p className="text-4xl font-semibold leading-none tracking-[-0.04em] tabular-nums">
                {t.count}
              </p>
              <p className="text-[11px] mt-1.5 opacity-80 leading-snug">{t.desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ============================================================================
 * #4 — Shareable Credential Showcase (3-Card Collectible Fan)
 * ========================================================================== */
const FAN_CARDS = [
  {
    id: "sky",
    edition: "GLAZE SKY",
    name: "Maya Chen",
    level: "Level 4 · SQL Specialist",
    xp: "1,840 XP",
    pg: "92%",
    my: "84%",
    bg: "linear-gradient(135deg, #ffffff 0%, #eaf0f8 100%)",
    fg: "#111418",
    muted: "#4b5565",
    border: "rgba(17,20,24,0.12)",
    baseRotate: -8,
    hoverRotate: -13,
    baseX: -22,
    hoverX: -48,
    z: 1,
  },
  {
    id: "obsidian",
    edition: "OBSIDIAN",
    name: "Adarsh Raj",
    level: "Level 5 · SQL Architect",
    xp: "3,420 XP",
    pg: "96%",
    my: "91%",
    bg: "linear-gradient(135deg, #10131b 0%, #171c28 100%)",
    fg: "#f4f7fb",
    muted: "#94a3b8",
    border: "rgba(255,255,255,0.16)",
    baseRotate: 0,
    hoverRotate: 0,
    baseX: 0,
    hoverX: 0,
    z: 3,
  },
  {
    id: "holo",
    edition: "HOLO FOIL",
    name: "Devon Patel",
    level: "Level 6 · SQL Master",
    xp: "4,910 XP",
    pg: "100%",
    my: "98%",
    bg: "linear-gradient(135deg, #1e1b4b 0%, #831843 52%, #9a3412 100%)",
    fg: "#ffffff",
    muted: "#e2e8f0",
    border: "rgba(244,114,182,0.45)",
    baseRotate: 8,
    hoverRotate: 13,
    baseX: 22,
    hoverX: 48,
    z: 2,
  },
];

export function CredentialFanShowcase() {
  const [fanned, setFanned] = React.useState(false);

  return (
    <section className="gz-section-band">
      <div className="gz-surface-card p-7 sm:p-12 overflow-hidden">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5 space-y-5">
            <span className="gz-eyebrow">
              <ShieldCheck className="h-3.5 w-3.5 text-[#ff5512]" />
              Shareable Credentials
            </span>
            <h2
              className="text-3xl sm:text-4xl font-medium tracking-[-0.03em] leading-[1.06]"
              style={{ color: "var(--gz-ink)" }}
            >
              Turn solved queries into LinkedIn-ready proof.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--gz-ink-2)" }}>
              Every learner unlocks a verified SQL credential pass in three collectible editions
              — <strong>Obsidian</strong>, <strong>Glaze Sky</strong>, and <strong>Holo Foil</strong> —
              exportable at crisp 2400×1260 Retina resolution.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/progress"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#ff5512] px-5 text-sm font-medium text-white hover:bg-[#ff6a2f] transition-transform hover:scale-[1.03]"
              >
                Preview Your Pass
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/auth/signup" className="gz-hero-cta-secondary h-11 px-5 text-sm">
                Start Earning XP
              </Link>
            </div>
          </div>

          {/* 3-Card Collectible Fan */}
          <div
            className="lg:col-span-7 relative h-[280px] sm:h-[310px] flex items-center justify-center"
            onMouseEnter={() => setFanned(true)}
            onMouseLeave={() => setFanned(false)}
          >
            {FAN_CARDS.map((card) => (
              <div
                key={card.id}
                className="absolute w-[240px] sm:w-[290px] rounded-[24px] p-5 border shadow-2xl transition-transform duration-500 ease-out select-none"
                style={{
                  background: card.bg,
                  color: card.fg,
                  borderColor: card.border,
                  zIndex: card.z,
                  transform: `translateX(${fanned ? card.hoverX : card.baseX}%) rotate(${
                    fanned ? card.hoverRotate : card.baseRotate
                  }deg) scale(${card.id === "obsidian" ? (fanned ? 1.04 : 1) : 0.94})`,
                }}
              >
                <div className="flex items-center justify-between text-[10px] font-mono font-bold tracking-wider">
                  <span style={{ color: "#ff5512" }}>{card.edition}</span>
                  <span style={{ color: card.muted }}>VERIFIED</span>
                </div>
                <p className="mt-5 text-xl sm:text-2xl font-semibold tracking-tight">
                  {card.name}
                </p>
                <p className="text-xs mt-1" style={{ color: card.muted }}>
                  {card.level} · {card.xp}
                </p>
                <div className="mt-6 space-y-2 text-[10px] font-mono">
                  <div className="flex justify-between">
                    <span style={{ color: card.muted }}>POSTGRESQL</span>
                    <span>{card.pg}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-current/10 overflow-hidden">
                    <div className="h-full rounded-full bg-[#2b59ff]" style={{ width: card.pg }} />
                  </div>
                  <div className="flex justify-between pt-1">
                    <span style={{ color: card.muted }}>MYSQL 8.0</span>
                    <span>{card.my}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-current/10 overflow-hidden">
                    <div className="h-full rounded-full bg-[#ff5512]" style={{ width: card.my }} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * #9 — Monumental Floating Final CTA Banner
 * ========================================================================== */
const FLOATING_CHIPS = [
  { text: "SELECT", bg: "#2b59ff", fg: "#ffffff", pos: "left-6 top-8 sm:left-12 sm:top-10", rot: -9 },
  { text: "JOIN", bg: "#ff5512", fg: "#ffffff", pos: "right-8 top-10 sm:right-14 sm:top-12", rot: 10 },
  { text: "OVER()", bg: "#f4f7fb", fg: "#111418", pos: "left-10 bottom-8 sm:left-20 sm:bottom-10", rot: 6 },
  { text: "WITH CTE", bg: "#10b981", fg: "#ffffff", pos: "right-10 bottom-8 sm:right-20 sm:bottom-12", rot: -7 },
];

export function GlazeClosingCta() {
  const sectionRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.to(".gz-float-chip", {
        y: -22,
        ease: "none",
        stagger: 0.12,
        scrollTrigger: {
          trigger: el,
          start: "top bottom",
          end: "bottom top",
          scrub: 0.8,
        },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="gz-section-band pt-4 pb-12">
      <div
        data-dark-panel="true"
        className="relative overflow-hidden rounded-[40px] px-6 py-20 sm:py-28 text-center border border-white/10"
        style={{
          background: "var(--gz-panel)",
          color: "#f4f7fb",
          boxShadow: "var(--gz-panel-shadow)",
        }}
      >
        <div
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 -top-24 h-80 w-[520px] rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #ff5512 0%, #2b59ff 58%, transparent 100%)" }}
        />

        {/* Floating drift-on-scroll SQL squircle badges */}
        {FLOATING_CHIPS.map((c) => (
          <span
            key={c.text}
            aria-hidden="true"
            className={`gz-float-chip hidden sm:inline-flex items-center rounded-2xl px-4 py-2 font-mono text-xs font-bold shadow-xl absolute ${c.pos}`}
            style={{
              backgroundColor: c.bg,
              color: c.fg,
              transform: `rotate(${c.rot}deg)`,
            }}
          >
            {c.text}
          </span>
        ))}

        <div className="relative z-10 max-w-3xl mx-auto space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3.5 py-1 text-xs font-medium text-orange-300">
            <Sparkles className="h-3.5 w-3.5" />
            Ready to write real SQL?
          </span>

          <h2 className="text-4xl sm:text-6xl md:text-7xl font-medium tracking-[-0.035em] leading-[0.98] text-white">
            Stop reading SQL.
            <br />
            Start shipping it.
          </h2>

          <p className="text-sm sm:text-base text-slate-300 max-w-xl mx-auto leading-relaxed">
            Practice on live PostgreSQL &amp; MySQL 8.0 engines, visualize every execution step,
            and earn verifiable credentials you can share anywhere.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/auth/signup"
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-[#ff5512] px-7 text-sm font-semibold text-white hover:bg-[#ff6a2f] transition-transform hover:scale-105 shadow-lg shadow-[#ff5512]/30"
            >
              Start Free
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/top-100"
              className="inline-flex h-12 items-center gap-2 rounded-2xl border border-white/15 bg-white/5 px-6 text-sm font-medium text-white hover:bg-white/10 transition-colors"
            >
              <Code2 className="h-4 w-4" />
              Explore Top SQL 100
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
