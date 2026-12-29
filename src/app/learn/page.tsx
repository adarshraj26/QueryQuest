import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, BookOpen, CheckCircle2, Clock, GitCompare } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { getCachedModules } from "@/lib/cached-content";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/primitives";
import { getMinimalAccent } from "@/lib/minimal-accents";
import {
  MotionItem,
  MotionReveal,
  MotionStaggerGrid,
} from "@/components/ui/MotionPrimitives";
import { QuestRoadmapStrip } from "@/components/learn/QuestRoadmapStrip";
import { LearningLoopBar } from "@/components/layout/LearningLoopBar";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Learn SQL Curriculum",
};

export default async function LearnIndexPage() {
  const [session, modules] = await Promise.all([
    auth(),
    getCachedModules(),
  ]);

  const completedIds = new Set<string>();
  let streakDays = 0;
  if (session?.user?.id) {
    const [prog, streak] = await Promise.all([
      db.lessonProgress.findMany({
        where: { userId: session.user.id, completed: true },
        select: { lessonId: true },
      }),
      db.userStreak.findUnique({
        where: { userId: session.user.id },
        select: { currentStreak: true },
      }),
    ]);
    for (const p of prog) completedIds.add(p.lessonId);
    streakDays = streak?.currentStreak ?? 0;
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <LearningLoopBar activeLabel="Learn" />
        <MotionReveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <Badge>Structured SQL Curriculum</Badge>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">
                Master SQL Step by Step
              </h1>
              <p className="text-sm text-[#9AA4B8] max-w-2xl">
                9 structured modules covering fundamentals through performance tuning and PostgreSQL vs MySQL dialect differences—with interactive queries and guided drills in every lesson.
              </p>
            </div>
            {!session?.user && (
              <Badge variant="cyan">Free preview lessons unlocked · Sign in to track completion</Badge>
            )}
          </div>
        </MotionReveal>

        <QuestRoadmapStrip
          streakDays={streakDays}
          modules={modules.map((mod) => ({
            slug: mod.slug,
            title: mod.title,
            orderIndex: mod.orderIndex,
            completedLessons: mod.lessons.filter((l) => completedIds.has(l.id)).length,
            totalLessons: mod.lessons.length,
          }))}
        />

        <MotionStaggerGrid className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((mod) => {
            const total = mod.lessons.length;
            const done = mod.lessons.filter((l) => completedIds.has(l.id)).length;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            const firstLesson = mod.lessons[0];
            const accent = getMinimalAccent(mod.orderIndex - 1);

            return (
              <MotionItem key={mod.id} className="h-full">
                <Card
                  className="relative flex h-full flex-col justify-between overflow-hidden transition-all"
                  style={{
                    borderColor: mod.isDialectComparison ? accent.borderTint : undefined,
                    borderTopWidth: "2px",
                    borderTopColor: accent.hex,
                  }}
                >
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium"
                      style={{
                        backgroundColor: accent.softBg,
                        borderColor: accent.borderTint,
                        color: accent.textTint,
                      }}
                    >
                      {mod.isDialectComparison ? (
                        <span className="inline-flex items-center gap-1">
                          <GitCompare className="h-3 w-3" /> Dual Dialect
                        </span>
                      ) : (
                        `Module ${mod.orderIndex}`
                      )}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-[#9AA4B8]">
                      <Clock className="h-3.5 w-3.5" style={{ color: accent.hex }} />
                      {mod.estimatedMinutes}m
                    </span>
                  </div>
                  <CardTitle className="text-lg pt-1">{mod.title}</CardTitle>
                  <CardDescription>{mod.description}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-[#9AA4B8]">
                      <span>{total} lessons</span>
                      <span className="font-mono text-white">
                        {done}/{total} ({pct}%)
                      </span>
                    </div>
                    <Progress value={pct} />
                  </div>

                  <div className="space-y-1">
                    {mod.lessons.slice(0, 3).map((les) => (
                      <Link
                        key={les.id}
                        href={`/learn/${mod.slug}/${les.slug}`}
                        className="flex items-center justify-between rounded-lg px-2 py-1 text-xs text-[#CBD5E1] hover:bg-white/[0.05]"
                      >
                        <span className="truncate flex items-center gap-1.5">
                          {completedIds.has(les.id) ? (
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E] shrink-0" />
                          ) : (
                            <BookOpen className="h-3.5 w-3.5 shrink-0" style={{ color: accent.hex }} />
                          )}
                          <span className="truncate">{les.title}</span>
                        </span>
                      </Link>
                    ))}
                  </div>

                  <Link
                    href={firstLesson ? `/learn/${mod.slug}` : "/learn"}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#0D1117] py-2 text-xs font-medium text-white hover:opacity-90 transition-all"
                    style={{ borderColor: accent.borderTint }}
                  >
                    Open Module
                    <ArrowRight className="h-3.5 w-3.5" style={{ color: accent.hex }} />
                  </Link>
                </CardContent>
                </Card>
              </MotionItem>
            );
          })}
        </MotionStaggerGrid>
      </div>
    </AppShell>
  );
}
