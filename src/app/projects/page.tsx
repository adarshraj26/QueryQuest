import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Briefcase, CheckCircle2, Clock } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/primitives";
import { getMinimalAccent } from "@/lib/minimal-accents";
import {
  MotionItem,
  MotionReveal,
  MotionStaggerGrid,
} from "@/components/ui/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Real-World SQL Lab",
};

export default async function ProjectsIndexPage() {
  const session = await auth();
  const projects = await db.project.findMany({
    where: { isPublished: true },
    orderBy: { orderIndex: "asc" },
    include: {
      dataset: { select: { name: true } },
      tasks: { select: { id: true } },
    },
  });

  const progMap = new Map<string, { completedCount: number; completedAt: Date | null }>();
  if (session?.user?.id) {
    const progs = await db.projectProgress.findMany({
      where: { userId: session.user.id },
    });
    for (const p of progs) {
      progMap.set(p.projectId, {
        completedCount: p.completedTaskIds.length,
        completedAt: p.completedAt,
      });
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <MotionReveal className="space-y-1.5">
          <Badge variant="success">REAL-WORLD SQL LAB</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
            <Briefcase className="h-6 w-6 text-[#22C55E]" />
            Real-World Analytics Projects
          </h1>
          <p className="text-sm text-[#9AA4B8] max-w-2xl">
            Complete multi-task analytical assignments mirroring real data analyst and backend engineering tickets across E-Commerce, Banking, Food Delivery, HR, Social Media, and OTT Streaming.
          </p>
        </MotionReveal>

        <MotionStaggerGrid className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p, idx) => {
            const total = p.tasks.length;
            const prog = progMap.get(p.id);
            const done = prog?.completedCount ?? 0;
            const pct = total > 0 ? Math.round((done / total) * 100) : 0;
            const accent = getMinimalAccent(idx);

            return (
              <MotionItem key={p.id} className="h-full">
                <Card
                  className={`flex h-full flex-col justify-between overflow-hidden transition-all ${
                    prog?.completedAt ? "border-[#22C55E]/40" : ""
                  }`}
                  style={{
                    borderTopWidth: "2px",
                    borderTopColor: accent.hex,
                  }}
                >
                <CardHeader className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span
                      className="inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium"
                      style={{
                        backgroundColor: accent.softBg,
                        borderColor: accent.borderTint,
                        color: accent.textTint,
                      }}
                    >
                      {p.domain}
                    </span>
                    <Badge variant="cyan">+{p.xpReward} XP</Badge>
                  </div>
                  <CardTitle className="text-lg pt-1">{p.title}</CardTitle>
                  <CardDescription>{p.description}</CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-xs text-[#9AA4B8]">
                    <span>{total} tasks · {p.dataset.name}</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> ~{p.estimatedMinutes}m
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-[#9AA4B8]">Completion</span>
                      <span className="font-mono text-white">
                        {done}/{total} ({pct}%)
                      </span>
                    </div>
                    <Progress value={pct} />
                  </div>

                  <Link
                    href={`/projects/${p.slug}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.1] bg-[#0D1117] py-2 text-xs font-medium text-white hover:border-[#22C55E]/50 transition-colors"
                  >
                    {prog?.completedAt ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#22C55E]" />
                        Lab Completed
                      </>
                    ) : (
                      <>
                        Launch Project Lab
                        <ArrowRight className="h-3.5 w-3.5" />
                      </>
                    )}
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
