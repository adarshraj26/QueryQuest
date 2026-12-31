import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  Database,
  GitCompare,
  Play,
  Sparkles,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { MotionItem, MotionReveal, MotionStaggerGrid } from "@/components/ui/MotionPrimitives";

export const dynamic = "force-dynamic";

export default async function ModuleDetailPage({
  params,
}: {
  params: Promise<{ moduleSlug: string }>;
}) {
  const { moduleSlug } = await params;
  const session = await auth();

  const mod = await db.sQLModule.findUnique({
    where: { slug: moduleSlug },
    include: {
      lessons: {
        where: { isPublished: true },
        orderBy: { orderIndex: "asc" },
        include: { dataset: { select: { name: true } } },
      },
    },
  });

  if (!mod) notFound();

  const completedIds = new Set<string>();
  if (session?.user?.id) {
    const prog = await db.lessonProgress.findMany({
      where: {
        userId: session.user.id,
        completed: true,
        lessonId: { in: mod.lessons.map((l) => l.id) },
      },
    });
    for (const p of prog) completedIds.add(p.lessonId);
  }

  const totalLessons = mod.lessons.length;
  const doneCount = completedIds.size;
  const pct = totalLessons > 0 ? Math.round((doneCount / totalLessons) * 100) : 0;
  const totalXp = mod.lessons.reduce((sum, l) => sum + l.xpReward, 0);
  const nextLesson = mod.lessons.find((l) => !completedIds.has(l.id)) ?? mod.lessons[0];
  const chapterNum = String(mod.orderIndex).padStart(2, "0");

  // SVG progress ring values
  const ringSize = 84;
  const ringStroke = 6;
  const ringR = (ringSize - ringStroke) / 2;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc - (pct / 100) * ringCirc;

  return (
    <AppShell>
      <div className="space-y-6 max-w-5xl pb-8">
        <Link
          href="/learn"
          className="qq-glaze-pill-control inline-flex items-center gap-1.5 !rounded-full px-3.5 py-1.5 text-xs font-medium"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Curriculum
        </Link>

        {/* Glaze Dark Editorial Hero Console */}
        <MotionReveal>
          <div className="qq-glaze-dark-panel relative overflow-hidden p-6 sm:p-9 space-y-6">
            <span
              aria-hidden="true"
              className="pointer-events-none select-none absolute -top-6 right-6 font-mono text-[130px] sm:text-[170px] font-bold leading-none text-white/[0.04]"
            >
              {chapterNum}
            </span>
            <div
              className="pointer-events-none absolute -right-20 -bottom-24 h-72 w-72 rounded-full opacity-20 blur-3xl"
              style={{ background: "radial-gradient(circle, #ff5512 0%, #2b59ff 65%, transparent 100%)" }}
            />

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-medium text-white">
                    {mod.isDialectComparison ? (
                      <>
                        <GitCompare className="h-3.5 w-3.5 text-[#ff5512]" /> Dual Dialect
                      </>
                    ) : (
                      `Chapter ${mod.orderIndex}`
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs text-slate-300 font-mono tabular-nums">
                    {totalLessons} lessons
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/5 border border-white/10 px-3 py-1 text-xs text-slate-300 font-mono tabular-nums">
                    <Clock className="h-3 w-3" /> ~{mod.estimatedMinutes}m
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#ff5512]/20 border border-[#ff5512]/35 px-3 py-1 text-xs font-semibold text-[#ffb18a] font-mono tabular-nums">
                    <Sparkles className="h-3 w-3" /> {totalXp} XP
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.035em] leading-[1.04] text-white">
                  {mod.title}
                </h1>

                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {mod.description}
                </p>

                {nextLesson && (
                  <div className="pt-2">
                    <Link
                      href={`/learn/${mod.slug}/${nextLesson.slug}`}
                      className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#ff5512] px-5 text-sm font-semibold text-white hover:bg-[#ff6a2f] transition-colors keep-white shadow-sm shadow-[#ff5512]/25"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {doneCount > 0 && doneCount < totalLessons
                        ? `Resume ${mod.orderIndex}.${nextLesson.orderIndex}`
                        : doneCount === totalLessons
                        ? "Review Chapter"
                        : "Start First Lesson"}
                    </Link>
                  </div>
                )}
              </div>

              {/* Radial Completion Ring */}
              <div className="flex flex-col items-center justify-center shrink-0 gap-2 rounded-2xl bg-white/[0.04] border border-white/10 px-6 py-5">
                <div className="relative inline-flex items-center justify-center" style={{ width: ringSize, height: ringSize }}>
                  <svg width={ringSize} height={ringSize} viewBox={`0 0 ${ringSize} ${ringSize}`} className="-rotate-90">
                    <circle
                      cx={ringSize / 2}
                      cy={ringSize / 2}
                      r={ringR}
                      fill="none"
                      stroke="rgba(255,255,255,0.1)"
                      strokeWidth={ringStroke}
                    />
                    <circle
                      cx={ringSize / 2}
                      cy={ringSize / 2}
                      r={ringR}
                      fill="none"
                      stroke={pct === 100 ? "#22C55E" : "#FF5512"}
                      strokeWidth={ringStroke}
                      strokeLinecap="round"
                      strokeDasharray={ringCirc}
                      strokeDashoffset={ringOffset}
                    />
                  </svg>
                  <span className="absolute font-mono text-lg font-bold text-white tabular-nums">
                    {pct}%
                  </span>
                </div>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {doneCount} / {totalLessons} done
                </span>
              </div>
            </div>

            {/* Minimal Timeline Progress Track with Playhead */}
            <div className="relative z-10 pt-1">
              <div className="relative h-2 w-full rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#2b59ff] to-[#ff5512]"
                  style={{ width: `${pct}%` }}
                />
                <span
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-1 rounded-full bg-[#ff5512] shadow-[0_0_10px_rgba(255,85,18,0.8)]"
                  style={{ left: `${pct}%` }}
                  aria-hidden="true"
                />
              </div>
            </div>
          </div>
        </MotionReveal>

        {/* Clean Neutral Lesson Track (No colored side borders) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-lg font-medium tracking-tight" style={{ color: "var(--text-primary)" }}>
              Chapter Syllabus
            </h2>
            <span className="font-mono text-xs tabular-nums" style={{ color: "var(--text-muted)" }}>
              {totalLessons} interactive lessons
            </span>
          </div>

          <MotionStaggerGrid className="space-y-2.5" stagger={0.035}>
            {mod.lessons.map((lesson) => {
              const done = completedIds.has(lesson.id);
              const lessonCode = `${mod.orderIndex}.${lesson.orderIndex}`;
              return (
                <MotionItem key={lesson.id}>
                  <Link
                    href={`/learn/${mod.slug}/${lesson.slug}`}
                    className="qq-glaze-card group flex items-center justify-between gap-4 rounded-[20px] border border-white/[0.08] bg-[#151A24] px-5 py-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.2]"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {/* Numbered / Check Squircle Track Node */}
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-mono text-xs font-bold tabular-nums border transition-colors"
                        style={
                          done
                            ? {
                                backgroundColor: "rgba(34,197,94,0.16)",
                                borderColor: "rgba(34,197,94,0.35)",
                                color: "#22C55E",
                              }
                            : {
                                backgroundColor: "rgba(127,127,127,0.08)",
                                borderColor: "var(--border-subtle)",
                                color: "var(--text-secondary)",
                              }
                        }
                      >
                        {done ? <Check className="h-4.5 w-4.5" /> : lessonCode}
                      </div>

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3
                            className="text-base font-medium tracking-tight truncate group-hover:text-[#ff5512] transition-colors"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {lesson.title}
                          </h3>
                          {lesson.isFreePreview && !session?.user && (
                            <span className="rounded-full bg-sky-500/12 border border-sky-500/25 px-2 py-0.5 text-[10px] font-semibold text-sky-400">
                              Free
                            </span>
                          )}
                          {done && (
                            <span className="rounded-full bg-emerald-500/12 border border-emerald-500/25 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                              Completed
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs" style={{ color: "var(--text-secondary)" }}>
                          <span className="line-clamp-1">{lesson.summary}</span>
                          {lesson.dataset?.name && (
                            <span className="inline-flex items-center gap-1 font-mono text-[10.5px] opacity-75 shrink-0">
                              <Database className="h-3 w-3" />
                              {lesson.dataset.name}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className="rounded-full px-3 py-1 font-mono text-[11px] font-semibold tabular-nums"
                        style={{
                          backgroundColor: "rgba(255,85,18,0.12)",
                          color: "#ff5512",
                          border: "1px solid rgba(255,85,18,0.24)",
                        }}
                      >
                        +{lesson.xpReward} XP
                      </span>
                      <span
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border transition-all group-hover:bg-[#ff5512] group-hover:border-[#ff5512] group-hover:text-white"
                        style={{
                          borderColor: "var(--border-subtle)",
                          color: "var(--text-muted)",
                        }}
                      >
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </MotionItem>
              );
            })}
          </MotionStaggerGrid>
        </div>
      </div>
    </AppShell>
  );
}
