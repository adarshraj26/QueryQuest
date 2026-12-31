"use client";

import * as React from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Database,
  Flame,
  Lock,
  Play,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Skeleton } from "@/components/ui/primitives";
import { AnimatedCounter } from "@/components/ui/MotionPrimitives";
import { useTheme } from "@/components/theme/ThemeProvider";
import { formatDuration } from "@/lib/utils";
import "./glaze-dashboard.css";

interface DashboardPayload {
  authenticated: boolean;
  user?: { name?: string | null; email?: string | null };
  stats?: {
    totalXp: number;
    level: {
      level: number;
      title: string;
      minXp: number;
      nextLevelXp: number | null;
      nextTitle: string | null;
      progressPct: number;
    };
    currentStreak: number;
    longestStreak: number;
    questionsSolved: number;
    totalChallenges: number;
    accuracyPct: number;
    totalPracticeSeconds: number;
    lessonsCompleted: number;
    totalLessons: number;
    pgMasteryPct: number;
    mysqlMasteryPct: number;
    overallMasteryPct: number;
    pgSolvedCount: number;
    mysqlSolvedCount: number;
  };
  continueLesson?: {
    title: string;
    slug: string;
    moduleSlug: string;
    moduleTitle: string;
  } | null;
  dailyChallenge?: {
    dateKey: string;
    bonusXp: number;
    solved?: boolean;
    challenge: {
      slug: string;
      title: string;
      difficulty: string;
      xpReward: number;
    };
  } | null;
  recommended?: Array<{
    id: string;
    slug: string;
    title: string;
    difficulty: string;
    topicTags: string[];
    xpReward: number;
  }>;
  weakAreas?: Array<{
    mistakeCategory: string;
    topicTag: string;
    occurrences: number;
  }>;
  weeklyChart?: Array<{ date: string; xp: number; solved: number; minutes: number }>;
  recentAttempts?: Array<{
    id: string;
    isCorrect: boolean;
    engine: string;
    createdAt: string;
    challenge: { slug: string; title: string; difficulty: string };
  }>;
  achievements?: Array<{
    id: string;
    name: string;
    description: string;
    unlocked: boolean;
    xpBonus: number;
  }>;
}

export function DashboardClient() {
  const { colorMode } = useTheme();
  const [data, setData] = React.useState<DashboardPayload | null>(null);
  const [loading, setLoading] = React.useState(true);
  const containerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  // Smooth GSAP staggered entrance once data is rendered
  React.useEffect(() => {
    if (loading || !containerRef.current) return;
    const reduced = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    if (reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".gd-anim-in",
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          stagger: 0.055,
          ease: "expo.out",
          clearProps: "transform",
        }
      );
    }, containerRef);

    return () => ctx.revert();
  }, [loading, data?.authenticated]);

  const isDark = colorMode === "dark";

  if (loading) {
    return (
      <div className="gd-root space-y-6">
        <Skeleton className="h-44 w-full rounded-[30px]" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-[26px]" />
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-[26px]" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-12">
          <Skeleton className="h-72 lg:col-span-7 rounded-[26px]" />
          <Skeleton className="h-72 lg:col-span-5 rounded-[26px]" />
        </div>
      </div>
    );
  }

  if (!data?.authenticated || !data.stats) {
    return (
      <div ref={containerRef} className="gd-root space-y-6">
        <div className="gd-anim-in gd-panel relative overflow-hidden p-8 sm:p-10">
          <div
            className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full opacity-35 blur-3xl"
            style={{ background: "radial-gradient(circle, #ff5512 0%, #2244ff 65%, transparent 100%)" }}
          />
          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="gd-pill-tag bg-white/10 text-orange-300 border border-white/10">
              Guest Workspace
            </span>
            <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.03em] leading-[1.04] text-white">
              Welcome to QueryQuest
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
              Explore interactive SQL lessons, execute live PostgreSQL and MySQL 8.0 queries in
              the Playground, or sign in to save XP, daily streaks, and achievements.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/auth/signup" className="gd-btn-accent">
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/auth/signin"
                className="inline-flex h-[42px] items-center justify-center rounded-[12px] border border-white/15 bg-white/5 px-5 text-sm font-medium text-white hover:bg-white/10 transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/playground"
                className="inline-flex h-[42px] items-center justify-center gap-2 rounded-[12px] border border-white/15 bg-white/5 px-5 text-sm font-medium text-sky-300 hover:bg-white/10 transition-colors"
              >
                Open Playground
              </Link>
            </div>
          </div>
        </div>

        {data?.dailyChallenge && (
          <div className="gd-anim-in gd-card p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <span
                className="gd-pill-tag"
                style={{ background: "var(--gd-accent-soft)", color: "#ff5512" }}
              >
                Today&apos;s Daily SQL Mission
              </span>
              <h2 className="text-xl font-medium tracking-tight" style={{ color: "var(--gd-ink)" }}>
                {data.dailyChallenge.challenge.title}
              </h2>
              <p className="text-sm" style={{ color: "var(--gd-ink-2)" }}>
                {data.dailyChallenge.challenge.difficulty} · +
                {data.dailyChallenge.challenge.xpReward + data.dailyChallenge.bonusXp} total XP
              </p>
            </div>
            <Link
              href={`/challenges/${data.dailyChallenge.challenge.slug}`}
              className="gd-btn-primary shrink-0"
            >
              Try Daily Challenge
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    );
  }

  const s = data.stats;
  const clampedPct = Math.max(0, Math.min(100, s.level.progressPct));

  return (
    <div ref={containerRef} className="gd-root space-y-6 pb-8">
      {/* Section 1: Glaze Dark Timeline-Style Hero Banner */}
      <div className="gd-anim-in gd-panel relative overflow-hidden p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #2b59ff 0%, #ff5512 60%, transparent 100%)" }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-7">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="gd-pill-tag bg-white/10 text-white border border-white/10">
                Level {s.level.level} · {s.level.title}
              </span>
              <span className="gd-pill-tag bg-[#ff5512]/20 text-[#ffb18a] border border-[#ff5512]/30 gd-tabular">
                <AnimatedCounter value={s.totalXp} suffix=" XP" />
              </span>
            </div>

            <h1 className="text-3xl sm:text-[42px] font-medium tracking-[-0.03em] leading-[1.04] text-white">
              Welcome back, {data.user?.name || "SQL Explorer"}
            </h1>

            <p className="text-sm text-slate-300">
              {s.level.nextLevelXp
                ? `${s.level.nextLevelXp - s.totalXp} XP to reach Level ${s.level.level + 1} (${s.level.nextTitle})`
                : "Maximum SQL Master rank achieved."}
            </p>
          </div>

          {/* Timeline-style Level Progress Ruler with #ff5512 Playhead */}
          <div className="w-full lg:w-80 space-y-3 shrink-0 rounded-2xl bg-white/[0.04] border border-white/[0.08] p-4">
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span className="font-mono uppercase tracking-wider text-[10px] text-slate-400">
                LVL TRACK
              </span>
              <span className="gd-tabular font-semibold text-white bg-[#ff5512] px-2 py-0.5 rounded-md text-[11px]">
                {clampedPct}%
              </span>
            </div>

            <div className="gd-level-track">
              <div className="gd-level-fill" style={{ width: `${clampedPct}%` }} />
              <div className="gd-level-playhead" style={{ left: `${clampedPct}%` }} />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 gd-tabular pt-0.5">
              <span>Lessons {s.lessonsCompleted}/{s.totalLessons}</span>
              <span>Solved {s.questionsSolved}/{s.totalChallenges}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: 4 Editorial KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="gd-anim-in gd-card gd-card-hover p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: "var(--gd-ink-2)" }}>
              Current Streak
            </span>
            <span
              className="gd-squircle-icon"
              style={{ background: "var(--gd-accent-soft)", color: "#ff5512" }}
            >
              <Flame className="h-5 w-5" />
            </span>
          </div>
          <div>
            <p className="text-[36px] leading-none font-medium tracking-[-0.03em] gd-tabular" style={{ color: "var(--gd-ink)" }}>
              <AnimatedCounter value={s.currentStreak} />
              <span className="text-base font-normal ml-1.5" style={{ color: "var(--gd-ink-muted)" }}>
                days
              </span>
            </p>
            <p className="text-xs mt-2 gd-tabular" style={{ color: "var(--gd-ink-muted)" }}>
              Longest: {s.longestStreak} days
            </p>
          </div>
        </div>

        <div className="gd-anim-in gd-card gd-card-hover p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: "var(--gd-ink-2)" }}>
              Questions Solved
            </span>
            <span
              className="gd-squircle-icon"
              style={{ background: "var(--gd-cobalt-soft)", color: "var(--gd-cobalt)" }}
            >
              <Code2 className="h-5 w-5" />
            </span>
          </div>
          <div>
            <p className="text-[36px] leading-none font-medium tracking-[-0.03em] gd-tabular" style={{ color: "var(--gd-ink)" }}>
              <AnimatedCounter value={s.questionsSolved} />
              <span className="text-base font-normal ml-1.5" style={{ color: "var(--gd-ink-muted)" }}>
                / {s.totalChallenges}
              </span>
            </p>
            <p className="text-xs mt-2" style={{ color: "var(--gd-ink-muted)" }}>
              Verified across hidden tests
            </p>
          </div>
        </div>

        <div className="gd-anim-in gd-card gd-card-hover p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: "var(--gd-ink-2)" }}>
              Accuracy Rate
            </span>
            <span
              className="gd-squircle-icon"
              style={{ background: "var(--gd-emerald-soft)", color: "var(--gd-emerald)" }}
            >
              <Target className="h-5 w-5" />
            </span>
          </div>
          <div>
            <p className="text-[36px] leading-none font-medium tracking-[-0.03em] gd-tabular" style={{ color: "var(--gd-ink)" }}>
              <AnimatedCounter value={s.accuracyPct} suffix="%" />
            </p>
            <p className="text-xs mt-2" style={{ color: "var(--gd-ink-muted)" }}>
              Across submitted attempts
            </p>
          </div>
        </div>

        <div className="gd-anim-in gd-card gd-card-hover p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium" style={{ color: "var(--gd-ink-2)" }}>
              Practice Time
            </span>
            <span
              className="gd-squircle-icon"
              style={{ background: "var(--gd-sky-soft)", color: "var(--gd-sky)" }}
            >
              <Clock className="h-5 w-5" />
            </span>
          </div>
          <div>
            <p className="text-[36px] leading-none font-medium tracking-[-0.03em] gd-tabular" style={{ color: "var(--gd-ink)" }}>
              {formatDuration(s.totalPracticeSeconds)}
            </p>
            <p className="text-xs mt-2" style={{ color: "var(--gd-ink-muted)" }}>
              Active coding &amp; lessons
            </p>
          </div>
        </div>
      </div>

      {/* Section 3: Action Deck (Continue Learning + Daily Mission + Dual Engine Mastery) */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="gd-anim-in gd-card gd-card-hover p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span
                className="gd-pill-tag"
                style={{ background: "var(--gd-sky-soft)", color: "var(--gd-sky)" }}
              >
                Continue Learning
              </span>
              <BookOpen className="h-4 w-4" style={{ color: "var(--gd-ink-muted)" }} />
            </div>
            <h2 className="text-xl font-medium tracking-[-0.02em] leading-snug" style={{ color: "var(--gd-ink)" }}>
              {data.continueLesson ? data.continueLesson.title : "All Lessons Complete"}
            </h2>
            <p className="text-sm" style={{ color: "var(--gd-ink-2)" }}>
              {data.continueLesson
                ? data.continueLesson.moduleTitle
                : "You completed the entire SQL curriculum."}
            </p>
          </div>
          <Link
            href={
              data.continueLesson
                ? `/learn/${data.continueLesson.moduleSlug}/${data.continueLesson.slug}`
                : "/learn"
            }
            className="gd-btn-primary w-full"
          >
            {data.continueLesson ? "Continue Lesson" : "Review Curriculum"}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Daily SQL Mission — Glaze High-Contrast Spotlight */}
        <div className="gd-anim-in gd-panel p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="gd-pill-tag bg-[#ff5512]/20 text-[#ffb18a] border border-[#ff5512]/30">
                Daily Mission
              </span>
              <Play className="h-4 w-4 text-[#ff5512] fill-[#ff5512]" />
            </div>
            <h2 className="text-xl font-medium tracking-[-0.02em] leading-snug text-white">
              {data.dailyChallenge?.challenge.title ?? "Daily Mission"}
            </h2>
            <p className="text-sm text-slate-300 gd-tabular">
              {data.dailyChallenge
                ? `${data.dailyChallenge.challenge.difficulty} · +${data.dailyChallenge.bonusXp} Bonus XP`
                : "Check back soon"}
            </p>
          </div>
          {data.dailyChallenge ? (
            <Link
              href={`/challenges/${data.dailyChallenge.challenge.slug}`}
              className={data.dailyChallenge.solved ? "gd-btn-primary w-full !bg-emerald-500 !text-white hover:!bg-emerald-400" : "gd-btn-accent w-full"}
            >
              {data.dailyChallenge.solved ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Completed Today
                </>
              ) : (
                <>
                  Solve Daily Mission
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Link>
          ) : null}
        </div>

        {/* Multi-Engine Mastery */}
        <div className="gd-anim-in gd-card p-6 flex flex-col justify-between gap-5">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium tracking-[-0.015em]" style={{ color: "var(--gd-ink)" }}>
                Engine Mastery
              </h2>
              <Database className="h-4 w-4" style={{ color: "var(--gd-ink-muted)" }} />
            </div>
            <p className="text-xs" style={{ color: "var(--gd-ink-muted)" }}>
              PostgreSQL &amp; MySQL 8.0 tracked separately
            </p>
          </div>

          <div className="space-y-3.5 text-xs">
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="font-medium" style={{ color: "var(--gd-ink)" }}>PostgreSQL</span>
                <span className="font-mono gd-tabular" style={{ color: "var(--gd-ink-2)" }}>
                  {s.pgMasteryPct}% · {s.pgSolvedCount} solved
                </span>
              </div>
              <div className="gd-meter-track">
                <div
                  className="gd-meter-fill"
                  style={{ width: `${s.pgMasteryPct}%`, background: "#2244ff" }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="font-medium" style={{ color: "var(--gd-ink)" }}>MySQL 8.0</span>
                <span className="font-mono gd-tabular" style={{ color: "var(--gd-ink-2)" }}>
                  {s.mysqlMasteryPct}% · {s.mysqlSolvedCount} solved
                </span>
              </div>
              <div className="gd-meter-track">
                <div
                  className="gd-meter-fill"
                  style={{ width: `${s.mysqlMasteryPct}%`, background: "#ff5512" }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="font-medium" style={{ color: "var(--gd-ink)" }}>Overall SQL</span>
                <span className="font-mono gd-tabular" style={{ color: "var(--gd-ink-2)" }}>
                  {s.overallMasteryPct}%
                </span>
              </div>
              <div className="gd-meter-track">
                <div
                  className="gd-meter-fill"
                  style={{
                    width: `${s.overallMasteryPct}%`,
                    background: isDark ? "#f3f5f9" : "#111418",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: Weekly Activity Chart + Recommended Practice */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="gd-anim-in gd-card p-6 lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium tracking-[-0.015em]" style={{ color: "var(--gd-ink)" }}>
                Weekly Practice Activity
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--gd-ink-muted)" }}>
                XP earned across the last 7 days
              </p>
            </div>
            <span
              className="gd-squircle-icon !w-9 !h-9 !rounded-xl"
              style={{ background: "var(--gd-cobalt-soft)", color: "var(--gd-cobalt)" }}
            >
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.weeklyChart ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--gd-chart-grid)" />
                <XAxis
                  dataKey="date"
                  stroke="var(--gd-chart-axis)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="var(--gd-chart-axis)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  width={34}
                />
                <RechartsTooltip
                  cursor={{ fill: isDark ? "rgba(255,255,255,0.04)" : "rgba(17,20,24,0.04)" }}
                  contentStyle={{
                    backgroundColor: "var(--gd-tooltip-bg)",
                    color: "var(--gd-tooltip-fg)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "14px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="xp" name="XP Earned" fill="#ff5512" radius={[10, 10, 4, 4]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="gd-anim-in gd-card p-6 lg:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-medium tracking-[-0.015em]" style={{ color: "var(--gd-ink)" }}>
                Recommended Next
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--gd-ink-muted)" }}>
                {data.weakAreas && data.weakAreas.length > 0
                  ? `Targeting weak topic: ${data.weakAreas[0].topicTag}`
                  : "Matched to your current level"}
              </p>
            </div>
            <span
              className="gd-squircle-icon !w-9 !h-9 !rounded-xl"
              style={{ background: "var(--gd-accent-soft)", color: "#ff5512" }}
            >
              <Sparkles className="h-4 w-4" />
            </span>
          </div>

          <div className="space-y-2.5">
            {(data.recommended ?? []).map((ch) => (
              <Link
                key={ch.id}
                href={`/challenges/${ch.slug}`}
                className="gd-row-item"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium" style={{ color: "var(--gd-ink)" }}>
                    {ch.title}
                  </p>
                  <p className="text-[11px] mt-0.5" style={{ color: "var(--gd-ink-muted)" }}>
                    {ch.topicTags.slice(0, 2).join(" · ")} · +{ch.xpReward} XP
                  </p>
                </div>
                <span
                  className="gd-pill-tag shrink-0"
                  style={{
                    background: "var(--gd-surface)",
                    border: "1px solid var(--gd-border)",
                    color: "var(--gd-ink-2)",
                  }}
                >
                  {ch.difficulty}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Section 5: Recent Submissions & Achievements */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="gd-anim-in gd-card p-6 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium tracking-[-0.015em]" style={{ color: "var(--gd-ink)" }}>
              Recent Submissions
            </h2>
            <Link href="/history" className="gd-btn-ghost !h-8 !px-3 !text-xs">
              History
            </Link>
          </div>

          <div className="space-y-2.5">
            {(data.recentAttempts ?? []).length === 0 ? (
              <p className="text-sm py-4" style={{ color: "var(--gd-ink-muted)" }}>
                No challenge attempts yet — solve your first problem to start tracking!
              </p>
            ) : (
              data.recentAttempts!.map((a) => (
                <Link
                  key={a.id}
                  href={`/challenges/${a.challenge.slug}`}
                  className="gd-row-item text-xs"
                >
                  <span className="truncate font-medium text-sm" style={{ color: "var(--gd-ink)" }}>
                    {a.challenge.title}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span
                      className="gd-pill-tag !py-1 !px-2.5 !text-[10.5px]"
                      style={
                        a.engine === "MYSQL"
                          ? { background: "var(--gd-accent-soft)", color: "#ff5512" }
                          : { background: "var(--gd-cobalt-soft)", color: "var(--gd-cobalt)" }
                      }
                    >
                      {a.engine === "MYSQL" ? "MySQL" : "PG"}
                    </span>
                    <span
                      className="gd-pill-tag !py-1 !px-2.5 !text-[10.5px]"
                      style={
                        a.isCorrect
                          ? { background: "var(--gd-emerald-soft)", color: "var(--gd-emerald)" }
                          : { background: "rgba(239,68,68,0.14)", color: "#ef4444" }
                      }
                    >
                      {a.isCorrect ? "Passed" : "Retry"}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="gd-anim-in gd-card p-6 lg:col-span-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium tracking-[-0.015em]" style={{ color: "var(--gd-ink)" }}>
              Achievements
            </h2>
            <Link href="/achievements" className="gd-btn-ghost !h-8 !px-3 !text-xs">
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(data.achievements ?? []).slice(0, 6).map((ach) => (
              <div
                key={ach.id}
                className="rounded-2xl p-3.5 text-xs space-y-1.5 border transition-colors"
                style={
                  ach.unlocked
                    ? {
                        background: "var(--gd-accent-soft)",
                        borderColor: "rgba(255,85,18,0.3)",
                      }
                    : {
                        background: "var(--gd-surface-muted)",
                        borderColor: "var(--gd-border)",
                        opacity: 0.65,
                      }
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold truncate text-[13px]" style={{ color: "var(--gd-ink)" }}>
                    {ach.name}
                  </span>
                  {ach.unlocked ? (
                    <Award className="h-4 w-4 text-[#ff5512] shrink-0" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--gd-ink-muted)" }} />
                  )}
                </div>
                <p className="text-[11px] leading-relaxed line-clamp-2" style={{ color: "var(--gd-ink-2)" }}>
                  {ach.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
