import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Circle, Clock } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/primitives";
import { getMinimalAccent } from "@/lib/minimal-accents";
import {
  MotionItem,
  MotionReveal,
  MotionStaggerGrid,
} from "@/components/ui/MotionPrimitives";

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

  const pct =
    mod.lessons.length > 0
      ? Math.round((completedIds.size / mod.lessons.length) * 100)
      : 0;
  const modAccent = getMinimalAccent(mod.orderIndex - 1);

  return (
    <AppShell>
      <div className="space-y-6 max-w-4xl">
        <Link
          href="/learn"
          className="inline-flex items-center gap-1.5 text-xs text-[#9AA4B8] hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Curriculum
        </Link>

        <MotionReveal>
          <Card
            className="overflow-hidden"
            style={{
              borderTopWidth: "3px",
              borderTopColor: modAccent.hex,
              backgroundImage: `radial-gradient(ellipse 80% 60% at 100% 0%, ${modAccent.softBg}, transparent)`,
            }}
          >
            <CardHeader className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium"
                  style={{
                    backgroundColor: modAccent.softBg,
                    borderColor: modAccent.borderTint,
                    color: modAccent.textTint,
                  }}
                >
                  Module {mod.orderIndex}
                </span>
                <Badge variant="cyan">{mod.lessons.length} Lessons</Badge>
                <span className="inline-flex items-center gap-1 text-xs text-[#9AA4B8]">
                  <Clock className="h-3.5 w-3.5" style={{ color: modAccent.hex }} /> ~{mod.estimatedMinutes} min
                </span>
              </div>
              <CardTitle className="text-2xl">{mod.title}</CardTitle>
              <p className="text-sm text-[#9AA4B8]">{mod.description}</p>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex justify-between text-xs text-[#9AA4B8]">
                <span>Module Progress</span>
                <span className="font-mono text-white">{pct}%</span>
              </div>
              <Progress value={pct} />
            </CardContent>
          </Card>
        </MotionReveal>

        <MotionStaggerGrid className="space-y-2.5" stagger={0.04}>
          {mod.lessons.map((lesson, idx) => {
            const done = completedIds.has(lesson.id);
            const accent = getMinimalAccent(idx);
            return (
              <MotionItem key={lesson.id}>
                <Link
                  href={`/learn/${mod.slug}/${lesson.slug}`}
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-[#151A24] p-4 transition-all hover:border-[#8B5CF6]/45"
                  style={{ borderLeftWidth: "3px", borderLeftColor: done ? "#22C55E" : accent.hex }}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 text-[#22C55E] shrink-0 mt-0.5" />
                    ) : (
                      <Circle
                        className="h-5 w-5 shrink-0 mt-0.5 transition-colors"
                        style={{ color: accent.hex }}
                      />
                    )}
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold"
                          style={{
                            backgroundColor: accent.softBg,
                            color: accent.textTint,
                          }}
                        >
                          {mod.orderIndex}.{lesson.orderIndex}
                        </span>
                        <h3 className="text-sm font-semibold text-white">
                          {lesson.title}
                        </h3>
                        {lesson.isFreePreview && (
                          <Badge variant="cyan" className="text-[10px]">
                            Free Preview
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-[#9AA4B8]">{lesson.summary}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <Badge variant="default">+{lesson.xpReward} XP</Badge>
                    <ArrowRight className="h-4 w-4 text-[#9AA4B8] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              </MotionItem>
            );
          })}
        </MotionStaggerGrid>
      </div>
    </AppShell>
  );
}
