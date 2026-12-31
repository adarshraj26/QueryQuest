"use client";

import * as React from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  GitCompare,
  Layers,
  Play,
  Shield,
  Sparkles,
} from "lucide-react";
import { LearningLoopBar } from "@/components/layout/LearningLoopBar";
import { getMinimalAccent } from "@/lib/minimal-accents";

export interface LearnLessonNode {
  id: string;
  slug: string;
  title: string;
  isFreePreview: boolean;
  completed: boolean;
}

export interface LearnModuleNode {
  id: string;
  slug: string;
  title: string;
  description: string;
  orderIndex: number;
  estimatedMinutes: number;
  isDialectComparison: boolean;
  lessons: LearnLessonNode[];
}

interface LearnCurriculumClientProps {
  modules: LearnModuleNode[];
  streakDays: number;
  isSignedIn: boolean;
}

type FilterMode = "all" | "active" | "done" | "dialect";

function RadialRing({
  pct,
  size = 64,
  stroke = 5,
  color = "#FF5512",
  trackColor = "rgba(127,127,127,0.18)",
  children,
}: {
  pct: number;
  size?: number;
  stroke?: number;
  color?: string;
  trackColor?: string;
  children?: React.ReactNode;
}) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.max(0, Math.min(100, pct)) / 100) * circ;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={trackColor}
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">{children}</div>
    </div>
  );
}

export function LearnCurriculumClient({
  modules,
  streakDays,
  isSignedIn,
}: LearnCurriculumClientProps) {
  const totalLessons = React.useMemo(
    () => modules.reduce((acc, m) => acc + m.lessons.length, 0),
    [modules]
  );
  const completedLessons = React.useMemo(
    () => modules.reduce((acc, m) => acc + m.lessons.filter((l) => l.completed).length, 0),
    [modules]
  );
  const totalMinutes = React.useMemo(
    () => modules.reduce((acc, m) => acc + m.estimatedMinutes, 0),
    [modules]
  );
  const overallPct = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  const freezeTokens = Math.max(0, Math.floor(streakDays / 7));

  // First unfinished module/lesson for smart Resume CTA & initial spotlight
  let resumeInfo: { module: LearnModuleNode; lesson: LearnLessonNode } | null = null;
  for (const m of modules) {
    const next = m.lessons.find((l) => !l.completed);
    if (next) {
      resumeInfo = { module: m, lesson: next };
      break;
    }
  }
  if (!resumeInfo && modules[0]?.lessons[0]) {
    resumeInfo = { module: modules[0], lesson: modules[0].lessons[0] };
  }

  const [selectedSlug, setSelectedSlug] = React.useState<string>(
    resumeInfo?.module.slug ?? modules[0]?.slug ?? ""
  );
  const [filter, setFilter] = React.useState<FilterMode>("all");

  const activeModule = React.useMemo(
    () => modules.find((m) => m.slug === selectedSlug) ?? modules[0],
    [modules, selectedSlug]
  );

  const filteredModules = React.useMemo(() => {
    if (filter === "all") return modules;
    if (filter === "dialect") return modules.filter((m) => m.isDialectComparison);
    if (filter === "done") {
      return modules.filter(
        (m) => m.lessons.length > 0 && m.lessons.every((l) => l.completed)
      );
    }
    return modules.filter(
      (m) => m.lessons.some((l) => !l.completed)
    );
  }, [modules, filter]);

  const activeIndex = activeModule
    ? modules.findIndex((m) => m.slug === activeModule.slug)
    : 0;
  const activeDone = activeModule
    ? activeModule.lessons.filter((l) => l.completed).length
    : 0;
  const activeTotal = activeModule?.lessons.length ?? 0;
  const activePct = activeTotal > 0 ? Math.round((activeDone / activeTotal) * 100) : 0;
  const activeAccent = getMinimalAccent(Math.max(0, activeIndex));
  const activeNextLesson = activeModule?.lessons.find((l) => !l.completed) ?? activeModule?.lessons[0];

  return (
    <div className="space-y-6 pb-8">
      <LearningLoopBar activeLabel="Learn" />

      {/* 1. Editorial Hero Spread with Global Course Progress Ring */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pt-1">
        <div className="space-y-3 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FF5512]/12 border border-[#FF5512]/30 px-3 py-1 text-xs font-semibold text-[#FF5512]">
              <Layers className="h-3.5 w-3.5" />
              Structured SQL Curriculum
            </span>
            {!isSignedIn && (
              <span className="qq-glaze-pill-control inline-flex items-center gap-1.5 !rounded-full px-3 py-1 text-xs font-medium">
                Free previews unlocked
              </span>
            )}
          </div>

          <h1
            className="text-4xl sm:text-5xl font-medium tracking-[-0.035em] leading-[1.02]"
            style={{ color: "var(--text-primary)" }}
          >
            Master SQL{" "}
            <span
              className="italic font-normal"
              style={{ fontFamily: "var(--font-serif-editorial), Georgia, serif" }}
            >
              station by station.
            </span>
          </h1>

          <p className="text-sm sm:text-base leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            9 interactive modules · {totalLessons} hands-on lessons · ~{Math.round(totalMinutes / 60)} hrs total across
            PostgreSQL and MySQL 8.0. Select any station on the track below to inspect its full syllabus.
          </p>
        </div>

        {/* Right Hero Stat Pill + Resume Button */}
        <div className="qq-glaze-card rounded-[24px] border border-white/[0.08] bg-[#151A24] p-4 flex items-center gap-4 shrink-0">
          <RadialRing pct={overallPct} size={64} stroke={5.5} color="#FF5512">
            <span className="font-mono text-xs font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>
              {overallPct}%
            </span>
          </RadialRing>
          <div className="space-y-1 pr-1">
            <p className="text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
              Overall Mastery
            </p>
            <p className="text-lg font-semibold tabular-nums leading-none" style={{ color: "var(--text-primary)" }}>
              {completedLessons} <span className="text-xs font-normal opacity-60">/ {totalLessons} lessons</span>
            </p>
            {resumeInfo && (
              <Link
                href={`/learn/${resumeInfo.module.slug}/${resumeInfo.lesson.slug}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF5512] hover:underline pt-1"
              >
                <Play className="h-3 w-3 fill-current" />
                {completedLessons > 0 ? "Resume Next" : "Start Lesson 1"}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* 2. Dark Glaze Interactive SQL Metro Track Console */}
      <div className="qq-glaze-dark-panel p-5 sm:p-7 space-y-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#FF5512]/20 text-[#FF5512]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-semibold text-white tracking-tight">
                Interactive SQL Track · 01 → 09
              </h2>
              <p className="text-[11px] text-slate-400">
                Click any station to preview its full lesson playlist below
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-sky-300">
              <Shield className="h-3.5 w-3.5" />
              Streak Freezes: {freezeTokens}
            </div>
          </div>
        </div>

        {/* Horizontal Metro Line Stations */}
        <div className="relative overflow-x-auto pb-3 pt-2">
          <div className="relative flex items-start justify-between min-w-[780px] px-4">
            {/* Background Connecting Track Rail */}
            <div
              className="absolute top-[26px] left-10 right-10 h-[3px] rounded-full bg-white/10"
              aria-hidden="true"
            />
            {/* Dynamic Progress Rail up to active station */}
            <div
              className="absolute top-[26px] left-10 h-[3px] rounded-full bg-gradient-to-r from-[#2b59ff] via-[#ff5512] to-[#ff8b42] transition-all duration-500"
              style={{
                width:
                  modules.length > 1
                    ? `calc(${(activeIndex / (modules.length - 1)) * 100}% - 40px)`
                    : "0%",
              }}
              aria-hidden="true"
            />

            {modules.map((m, idx) => {
              const done = m.lessons.filter((l) => l.completed).length;
              const total = m.lessons.length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const isDone = total > 0 && done === total;
              const isSelected = activeModule?.slug === m.slug;
              const num = String(m.orderIndex).padStart(2, "0");

              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedSlug(m.slug)}
                  className="relative z-10 flex flex-col items-center gap-2.5 w-[84px] text-center group cursor-pointer"
                >
                  <div className="relative">
                    {isSelected && (
                      <motion.span
                        layoutId="metro-active-halo"
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className="absolute -inset-2 rounded-2xl bg-[#FF5512]/25 border border-[#FF5512]/50"
                      />
                    )}
                    <div
                      className="relative flex h-[52px] w-[52px] items-center justify-center rounded-2xl border-2 font-mono text-sm font-bold transition-transform group-hover:-translate-y-0.5"
                      style={{
                        borderColor: isSelected
                          ? "#FF5512"
                          : isDone
                          ? "#22C55E"
                          : idx < activeIndex
                          ? "#3B6BFF"
                          : "rgba(255,255,255,0.16)",
                        backgroundColor: isSelected
                          ? "#FF5512"
                          : isDone
                          ? "rgba(34,197,94,0.22)"
                          : "#151a24",
                        color: isSelected
                          ? "#FFFFFF"
                          : isDone
                          ? "#4ADE80"
                          : "#CBD5E1",
                      }}
                    >
                      {isDone ? <Check className="h-5 w-5" /> : num}
                    </div>
                  </div>
                  <div className="space-y-0.5">
                    <p
                      className={`text-[11px] font-medium leading-tight line-clamp-2 transition-colors ${
                        isSelected ? "text-white" : "text-slate-400 group-hover:text-slate-200"
                      }`}
                    >
                      {m.title}
                    </p>
                    <p className="font-mono text-[9.5px] tabular-nums text-slate-500">
                      {done}/{total} · {pct}%
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Live Spotlight Module Theater (Inside the Dark Console!) */}
        {activeModule && (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeModule.slug}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="rounded-[24px] border border-white/10 bg-white/[0.035] p-5 sm:p-7 grid gap-7 lg:grid-cols-12"
            >
              {/* Left Spotlight Overview */}
              <div className="lg:col-span-5 relative flex flex-col justify-between gap-6">
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute -top-4 right-0 font-mono text-[92px] sm:text-[116px] font-bold leading-none text-white/[0.04]"
                >
                  {String(activeModule.orderIndex).padStart(2, "0")}
                </span>

                <div className="relative z-10 space-y-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold"
                      style={{
                        backgroundColor: `${activeAccent.hex}24`,
                        color: activeAccent.hex,
                        border: `1px solid ${activeAccent.hex}44`,
                      }}
                    >
                      {activeModule.isDialectComparison ? (
                        <>
                          <GitCompare className="h-3 w-3" /> Dual Dialect
                        </>
                      ) : (
                        `Station ${String(activeModule.orderIndex).padStart(2, "0")}`
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400 font-mono tabular-nums">
                      <Clock className="h-3.5 w-3.5" />
                      {activeModule.estimatedMinutes}m
                    </span>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-medium tracking-[-0.025em] text-white">
                    {activeModule.title}
                  </h3>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {activeModule.description}
                  </p>
                </div>

                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-4">
                    <RadialRing
                      pct={activePct}
                      size={52}
                      stroke={4.5}
                      color={activePct === 100 ? "#22C55E" : "#FF5512"}
                      trackColor="rgba(255,255,255,0.1)"
                    >
                      <span className="font-mono text-[10.5px] font-bold text-white tabular-nums">
                        {activePct}%
                      </span>
                    </RadialRing>
                    <div className="text-xs space-y-0.5">
                      <p className="text-white font-semibold tabular-nums">
                        {activeDone} of {activeTotal} lessons completed
                      </p>
                      <p className="text-slate-400">
                        {activeTotal - activeDone === 0
                          ? "Module mastered!"
                          : `${activeTotal - activeDone} remaining in this chapter`}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5">
                    {activeNextLesson && (
                      <Link
                        href={`/learn/${activeModule.slug}/${activeNextLesson.slug}`}
                        className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#FF5512] px-5 text-xs font-semibold text-white hover:bg-[#FF6A2F] transition-colors keep-white"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        {activeDone > 0 && activeDone < activeTotal ? "Continue Station" : "Start Station"}
                      </Link>
                    )}
                    <Link
                      href={`/learn/${activeModule.slug}`}
                      className="inline-flex h-10 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 text-xs font-medium text-white hover:bg-white/10 transition-colors"
                    >
                      Open Module Page
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Right Full Lesson Playlist */}
              <div className="lg:col-span-7 flex flex-col gap-2.5">
                <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-wider text-slate-400 px-1">
                  <span>Full Syllabus ({activeTotal} Lessons)</span>
                  <span>Click any row to launch</span>
                </div>

                <div className="grid sm:grid-cols-2 gap-2 max-h-[296px] overflow-y-auto pr-1">
                  {activeModule.lessons.map((les, i) => (
                    <Link
                      key={les.id}
                      href={`/learn/${activeModule.slug}/${les.slug}`}
                      className="group flex items-center gap-3 rounded-xl border border-white/[0.08] bg-[#0e1118]/90 px-3.5 py-2.5 transition-all hover:border-[#FF5512]/50 hover:bg-[#171b24]"
                    >
                      <span
                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[10.5px] font-bold tabular-nums"
                        style={{
                          backgroundColor: les.completed
                            ? "rgba(34,197,94,0.2)"
                            : "rgba(255,255,255,0.06)",
                          color: les.completed ? "#4ADE80" : "#94A3B8",
                        }}
                      >
                        {les.completed ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          String(i + 1).padStart(2, "0")
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-medium text-slate-200 group-hover:text-white">
                          {les.title}
                        </p>
                        {les.isFreePreview && !isSignedIn && (
                          <span className="text-[9.5px] font-mono text-sky-400">FREE PREVIEW</span>
                        )}
                      </div>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-600 group-hover:text-[#FF5512] transition-colors" />
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* 4. All Chapters Editorial Ticket Deck */}
      <div className="space-y-5 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-medium tracking-[-0.02em]" style={{ color: "var(--text-primary)" }}>
              All Curriculum Chapters
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: "var(--text-secondary)" }}>
              Browse by chapter, jump to a lesson, or inspect any card on the live track above.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: `All (${modules.length})` },
                { id: "active", label: "In Progress" },
                { id: "done", label: "Completed" },
                { id: "dialect", label: "Dual Dialect" },
              ] as Array<{ id: FilterMode; label: string }>
            ).map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={
                    active
                      ? "rounded-full bg-[#FF5512] px-3.5 py-1.5 text-xs font-semibold text-white cursor-pointer keep-white"
                      : "qq-glaze-pill-control !rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer"
                  }
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {filteredModules.length === 0 ? (
          <div className="qq-glaze-card rounded-[24px] border border-white/[0.08] bg-[#151A24] p-10 text-center text-sm" style={{ color: "var(--text-secondary)" }}>
            No modules match this filter yet — keep exploring SQL!
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredModules.map((mod) => {
              const done = mod.lessons.filter((l) => l.completed).length;
              const total = mod.lessons.length;
              const pct = total > 0 ? Math.round((done / total) * 100) : 0;
              const accent = getMinimalAccent(mod.orderIndex - 1);
              const isSelected = activeModule?.slug === mod.slug;

              return (
                <div
                  key={mod.id}
                  className="qq-glaze-card group relative overflow-hidden rounded-[24px] border bg-[#151A24] p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1"
                  style={{
                    borderColor: isSelected
                      ? "var(--border-strong)"
                      : "var(--border-subtle)",
                  }}
                >
                  {/* Giant subtle watermark index numeral */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute -top-2 right-3 font-mono text-[68px] font-bold leading-none opacity-[0.055]"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {String(mod.orderIndex).padStart(2, "0")}
                  </span>

                  <div className="space-y-2.5 relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold"
                        style={{
                          backgroundColor: accent.softBg,
                          color: accent.textTint,
                          border: `1px solid ${accent.borderTint}`,
                        }}
                      >
                        {mod.isDialectComparison ? (
                          <>
                            <GitCompare className="h-3 w-3" /> Dual Dialect
                          </>
                        ) : (
                          `Chapter ${mod.orderIndex}`
                        )}
                      </span>
                      <span className="font-mono text-[11px] tabular-nums inline-flex items-center gap-1" style={{ color: "var(--text-muted)" }}>
                        <Clock className="h-3 w-3" style={{ color: accent.hex }} />
                        {mod.estimatedMinutes}m
                      </span>
                    </div>

                    <h3 className="text-lg font-medium tracking-tight" style={{ color: "var(--text-primary)" }}>
                      {mod.title}
                    </h3>

                    <p className="text-xs leading-relaxed line-clamp-2" style={{ color: "var(--text-secondary)" }}>
                      {mod.description}
                    </p>
                  </div>

                  {/* Quick mini lesson jumps */}
                  <div className="space-y-1 relative z-10">
                    {mod.lessons.slice(0, 3).map((les) => (
                      <Link
                        key={les.id}
                        href={`/learn/${mod.slug}/${les.slug}`}
                        className="flex items-center gap-2 rounded-lg px-2 py-1 text-xs transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.05]"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        {les.completed ? (
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                        ) : (
                          <BookOpen className="h-3.5 w-3.5 shrink-0" style={{ color: accent.hex }} />
                        )}
                        <span className="truncate">{les.title}</span>
                      </Link>
                    ))}
                    {total > 3 && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSlug(mod.slug);
                          window.scrollTo({ top: 180, behavior: "smooth" });
                        }}
                        className="px-2 pt-0.5 text-[11px] font-medium text-[#FF5512] hover:underline cursor-pointer"
                      >
                        + {total - 3} more lessons on track
                      </button>
                    )}
                  </div>

                  {/* Footer Progress & Action */}
                  <div className="pt-1 space-y-2.5 relative z-10">
                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums" style={{ color: "var(--text-muted)" }}>
                      <span>{done}/{total} done</span>
                      <span style={{ color: "var(--text-primary)" }}>{pct}%</span>
                    </div>
                    <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: "rgba(127,127,127,0.16)" }}>
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${pct}%`, background: accent.hex }}
                      />
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        href={`/learn/${mod.slug}`}
                        className="qq-glaze-pill-control inline-flex flex-1 items-center justify-center gap-1.5 !rounded-xl py-2 text-xs font-semibold"
                      >
                        Open Chapter
                        <ArrowRight className="h-3.5 w-3.5" style={{ color: accent.hex }} />
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSlug(mod.slug);
                          window.scrollTo({ top: 180, behavior: "smooth" });
                        }}
                        className="qq-glaze-pill-control inline-flex h-8 w-8 items-center justify-center !rounded-xl text-xs cursor-pointer"
                        title="Preview full syllabus on track"
                        aria-label={`Preview ${mod.title} syllabus`}
                      >
                        <Play className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
