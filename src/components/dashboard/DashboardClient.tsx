"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Database,
  Lock,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress, Skeleton } from "@/components/ui/primitives";
import {
  AnimatedCounter,
  MotionItem,
  MotionReveal,
  MotionStaggerGrid,
} from "@/components/ui/MotionPrimitives";
import { MorphingLiquidBlob } from "@/components/vfx/AmbientCinemaVfx";
import { StreakFlameVfx } from "@/components/vfx/GameFeelVfx";
import { formatDuration } from "@/lib/utils";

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
  const [data, setData] = React.useState<DashboardPayload | null>(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-72 lg:col-span-2 rounded-2xl" />
          <Skeleton className="h-72 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!data?.authenticated || !data.stats) {
    return (
      <div className="space-y-6">
        <Card className="p-6 sm:p-8 border-[#8B5CF6]/30 bg-gradient-to-br from-[#151A24] to-[#10131B]">
          <div className="max-w-2xl space-y-4">
            <Badge>Guest Workspace</Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Welcome to QueryQuest
            </h1>
            <p className="text-sm sm:text-base text-[#9AA4B8]">
              Explore interactive lessons, run PostgreSQL and MySQL queries in the Playground, or sign in to persist XP, daily streaks, achievements, and analytics across devices.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button asChild>
                <Link href="/auth/signup">Create Free Account</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/auth/signin">Sign In</Link>
              </Button>
              <Button asChild variant="cyan">
                <Link href="/playground">Open Playground</Link>
              </Button>
            </div>
          </div>
        </Card>

        {data?.dailyChallenge && (
          <Card>
            <CardHeader>
              <Badge variant="warning" className="w-fit">Today&apos;s Daily SQL Mission</Badge>
              <CardTitle className="pt-1">{data.dailyChallenge.challenge.title}</CardTitle>
              <CardDescription>
                Difficulty: {data.dailyChallenge.challenge.difficulty} · +{data.dailyChallenge.challenge.xpReward + data.dailyChallenge.bonusXp} total XP
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild size="sm">
                <Link href={`/challenges/${data.dailyChallenge.challenge.slug}`}>
                  Try Daily Challenge
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  const s = data.stats;

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Level Progress */}
      <MotionReveal>
      <div
        className="relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-[#8B5CF6]/25 bg-[#151A24] p-5 sm:p-6"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 65% 80% at 95% 0%, rgba(34, 211, 238, 0.12), transparent), radial-gradient(ellipse 55% 70% at 10% 0%, rgba(139, 92, 246, 0.12), transparent)",
        }}
      >
        <MorphingLiquidBlob className="right-0 -top-12 w-[420px] h-[220px]" />
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge>Level {s.level.level} · {s.level.title}</Badge>
            <Badge variant="cyan"><AnimatedCounter value={s.totalXp} suffix=" XP" /></Badge>
          </div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {data.user?.name || "SQL Explorer"}
          </h1>
          <p className="text-sm text-[#9AA4B8]">
            {s.level.nextLevelXp
              ? `${s.level.nextLevelXp - s.totalXp} XP to reach Level ${s.level.level + 1} (${s.level.nextTitle})`
              : "Maximum SQL Master rank achieved!"}
          </p>
        </div>

        <div className="w-full lg:w-72 space-y-2">
          <div className="flex justify-between text-xs text-[#9AA4B8]">
            <span>Level Progress</span>
            <span className="font-mono text-white">{s.level.progressPct}%</span>
          </div>
          <Progress value={s.level.progressPct} />
          <div className="flex items-center justify-between text-[11px] text-[#687389]">
            <span>Lessons: {s.lessonsCompleted}/{s.totalLessons}</span>
            <span>Solved: {s.questionsSolved}/{s.totalChallenges}</span>
          </div>
        </div>
      </div>
      </MotionReveal>

      {/* KPI Grid */}
      <MotionStaggerGrid className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MotionItem>
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#9AA4B8]">Current Streak</p>
                <p className="text-2xl font-bold text-white mt-1">
                  <AnimatedCounter value={s.currentStreak} suffix=" days" />
                </p>
                <p className="text-[11px] text-[#687389] mt-0.5">Longest: {s.longestStreak} days</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/30 flex items-center justify-center text-[#FBBF24]">
                <StreakFlameVfx days={s.currentStreak} />
              </div>
            </CardContent>
          </Card>
        </MotionItem>

        <MotionItem>
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#9AA4B8]">Questions Solved</p>
                <p className="text-2xl font-bold text-white mt-1">
                  <AnimatedCounter value={s.questionsSolved} />
                </p>
                <p className="text-[11px] text-[#687389] mt-0.5">Out of {s.totalChallenges} challenges</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 flex items-center justify-center text-[#C4B5FD]">
                <Code2 className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </MotionItem>

        <MotionItem>
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#9AA4B8]">Accuracy Rate</p>
                <p className="text-2xl font-bold text-white mt-1">
                  <AnimatedCounter value={s.accuracyPct} suffix="%" />
                </p>
                <p className="text-[11px] text-[#687389] mt-0.5">Across submitted attempts</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/30 flex items-center justify-center text-[#4ADE80]">
                <Target className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </MotionItem>

        <MotionItem>
          <Card>
            <CardContent className="p-5 flex items-center justify-between">
              <div>
                <p className="text-xs text-[#9AA4B8]">Total Practice Time</p>
                <p className="text-2xl font-bold text-white mt-1">
                  {formatDuration(s.totalPracticeSeconds)}
                </p>
                <p className="text-[11px] text-[#687389] mt-0.5">Active coding & lessons</p>
              </div>
              <div className="h-10 w-10 rounded-xl bg-[#22D3EE]/15 border border-[#22D3EE]/30 flex items-center justify-center text-[#67E8F9]">
                <Clock className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </MotionItem>
      </MotionStaggerGrid>

      {/* Continue Learning + Daily Challenge + Dual Engine Mastery */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card className="flex flex-col justify-between">
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#22D3EE]">
                Continue Learning
              </span>
              <BookOpen className="h-4 w-4 text-[#22D3EE]" />
            </div>
            <CardTitle className="pt-1">
              {data.continueLesson ? data.continueLesson.title : "All Lessons Complete!"}
            </CardTitle>
            <CardDescription>
              {data.continueLesson
                ? data.continueLesson.moduleTitle
                : "You completed the entire SQL curriculum."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" size="sm">
              <Link
                href={
                  data.continueLesson
                    ? `/learn/${data.continueLesson.moduleSlug}/${data.continueLesson.slug}`
                    : "/learn"
                }
              >
                {data.continueLesson ? "Continue Lesson" : "Review Curriculum"}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="flex flex-col justify-between border-[#F59E0B]/25">
          <CardHeader>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#FBBF24]">
                Daily SQL Challenge
              </span>
              <Zap className="h-4 w-4 text-[#FBBF24]" />
            </div>
            <CardTitle className="pt-1">
              {data.dailyChallenge?.challenge.title ?? "Daily Mission"}
            </CardTitle>
            <CardDescription>
              {data.dailyChallenge
                ? `${data.dailyChallenge.challenge.difficulty} · +${data.dailyChallenge.bonusXp} Bonus XP`
                : "Check back soon"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.dailyChallenge ? (
              <Button
                asChild
                variant={data.dailyChallenge.solved ? "success" : "default"}
                size="sm"
                className="w-full"
              >
                <Link href={`/challenges/${data.dailyChallenge.challenge.slug}`}>
                  {data.dailyChallenge.solved ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Completed Today
                    </>
                  ) : (
                    <>
                      Solve Daily Mission
                      <ArrowRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </Link>
              </Button>
            ) : null}
          </CardContent>
        </Card>

        {/* PostgreSQL vs MySQL Separate Progress */}
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm">Multi-Engine Mastery</CardTitle>
              <Database className="h-4 w-4 text-[#C4B5FD]" />
            </div>
            <CardDescription>Tracked per dialect + combined</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-[#7DD3FC] font-medium">PostgreSQL</span>
                <span className="font-mono">{s.pgMasteryPct}% ({s.pgSolvedCount} solved)</span>
              </div>
              <Progress value={s.pgMasteryPct} indicatorClassName="bg-[#38BDF8]" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-[#FDBA74] font-medium">MySQL 8.0</span>
                <span className="font-mono">{s.mysqlMasteryPct}% ({s.mysqlSolvedCount} solved)</span>
              </div>
              <Progress value={s.mysqlMasteryPct} indicatorClassName="bg-[#FB923C]" />
            </div>
            <div className="space-y-1">
              <div className="flex justify-between">
                <span className="text-white font-medium">Overall SQL</span>
                <span className="font-mono">{s.overallMasteryPct}%</span>
              </div>
              <Progress value={s.overallMasteryPct} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Activity Chart + Recommended Practice */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Weekly Practice Activity</CardTitle>
                <CardDescription>XP earned across the last 7 days</CardDescription>
              </div>
              <TrendingUp className="h-4 w-4 text-[#22D3EE]" />
            </div>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.weeklyChart ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="date" stroke="#687389" fontSize={12} />
                <YAxis stroke="#687389" fontSize={12} />
                <RechartsTooltip
                  contentStyle={{
                    backgroundColor: "#151A24",
                    border: "1px solid rgba(255,255,255,0.12)",
                    borderRadius: "10px",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="xp" name="XP Earned" fill="#8B5CF6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recommended Practice</CardTitle>
                <CardDescription>
                  {data.weakAreas && data.weakAreas.length > 0
                    ? `Targeting weak topic: ${data.weakAreas[0].topicTag}`
                    : "Next challenges matched to your level"}
                </CardDescription>
              </div>
              <Sparkles className="h-4 w-4 text-[#8B5CF6]" />
            </div>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {(data.recommended ?? []).map((ch) => (
              <Link
                key={ch.id}
                href={`/challenges/${ch.slug}`}
                className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0D1117] px-3.5 py-2.5 hover:border-[#8B5CF6]/50 transition-colors"
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate text-sm font-medium text-white">{ch.title}</p>
                  <p className="text-[11px] text-[#9AA4B8]">
                    {ch.topicTags.slice(0, 2).join(" · ")} · +{ch.xpReward} XP
                  </p>
                </div>
                <Badge variant="muted">{ch.difficulty}</Badge>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity & Achievements */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle>Recent Submissions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {(data.recentAttempts ?? []).length === 0 ? (
              <p className="text-sm text-[#687389]">No challenge attempts yet—solve your first problem to start tracking!</p>
            ) : (
              data.recentAttempts!.map((a) => (
                <Link
                  key={a.id}
                  href={`/challenges/${a.challenge.slug}`}
                  className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0D1117] px-3 py-2 text-xs hover:border-white/[0.15]"
                >
                  <span className="truncate font-medium text-[#F3F5F9]">
                    {a.challenge.title}
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant={a.engine === "MYSQL" ? "mysql" : "pg"}>
                      {a.engine === "MYSQL" ? "MySQL" : "PG"}
                    </Badge>
                    <Badge variant={a.isCorrect ? "success" : "destructive"}>
                      {a.isCorrect ? "Passed" : "Retry"}
                    </Badge>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Achievements</CardTitle>
            <Button asChild variant="ghost" size="sm">
              <Link href="/achievements">View All</Link>
            </Button>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-2.5">
            {(data.achievements ?? []).slice(0, 6).map((ach) => (
              <div
                key={ach.id}
                className={`rounded-xl border p-3 text-xs space-y-1 ${
                  ach.unlocked
                    ? "border-[#8B5CF6]/40 bg-[#8B5CF6]/10"
                    : "border-white/[0.06] bg-[#0D1117] opacity-60"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white truncate">{ach.name}</span>
                  {ach.unlocked ? (
                    <Award className="h-3.5 w-3.5 text-[#C4B5FD] shrink-0" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-[#687389] shrink-0" />
                  )}
                </div>
                <p className="text-[11px] text-[#9AA4B8] line-clamp-2">{ach.description}</p>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
