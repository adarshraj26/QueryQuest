import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, CheckCircle2, Clock, FileSearch, ShieldAlert } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { DETECTIVE_RANKS, getDetectiveRank } from "@/data/mysteries";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getMinimalAccent } from "@/lib/minimal-accents";
import {
  MotionItem,
  MotionReveal,
  MotionStaggerGrid,
} from "@/components/ui/MotionPrimitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SQL Detective — Mystery Mode",
};

export default async function MysteryIndexPage() {
  const session = await auth();
  const cases = await db.mysteryCase.findMany({
    where: { isPublished: true },
    orderBy: { caseNumber: "asc" },
    include: { dataset: { select: { name: true } } },
  });

  const progressMap = new Map<string, string>();
  let solvedCount = 0;

  if (session?.user?.id) {
    const progs = await db.mysteryProgress.findMany({
      where: { userId: session.user.id },
    });
    for (const p of progs) {
      progressMap.set(p.mysteryCaseId, p.status);
      if (p.status === "SOLVED") solvedCount++;
    }
  }

  const rank = getDetectiveRank(solvedCount);

  return (
    <AppShell>
      <div className="space-y-6">
        <MotionReveal>
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-[#F59E0B]/25 bg-[#151A24] p-6">
            <div className="space-y-1.5">
              <Badge variant="warning">SQL Detective Bureau</Badge>
              <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
                <FileSearch className="h-6 w-6 text-[#FBBF24]" />
                SQL Detective
              </h1>
              <p className="text-sm text-[#9AA4B8] max-w-2xl">
                Inspect forensic audit tables, uncover hidden financial trails, unlock evidence clues, and unmask suspects across six original SQL investigations.
              </p>
            </div>

            <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] px-4 py-3 space-y-1 shrink-0">
              <p className="text-[11px] uppercase tracking-wider text-[#9AA4B8]">
                Current Detective Rank
              </p>
              <p className="text-base font-bold text-[#FBBF24]">{rank}</p>
              <p className="text-xs text-[#687389]">
                {solvedCount}/{cases.length} cases closed
              </p>
            </div>
          </div>
        </MotionReveal>

        {/* Rank Progression Strip */}
        <div className="flex flex-wrap gap-2">
          {DETECTIVE_RANKS.map((r) => {
            const achieved = solvedCount >= r.minSolved;
            return (
              <div
                key={r.rank}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium ${
                  achieved
                    ? "border-[#F59E0B]/40 bg-[#F59E0B]/15 text-[#FDE68A]"
                    : "border-white/[0.06] bg-[#151A24] text-[#687389]"
                }`}
              >
                {r.rank} ({r.minSolved}+ solved)
              </div>
            );
          })}
        </div>

        <MotionStaggerGrid className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {cases.map((mc, idx) => {
            const status = progressMap.get(mc.id);
            const solved = status === "SOLVED";
            const accent = getMinimalAccent(idx + 3);
            return (
              <MotionItem key={mc.id} className="h-full">
                <Card
                  className={`flex h-full flex-col justify-between overflow-hidden ${
                    solved ? "border-[#22C55E]/35" : "hover:border-[#F59E0B]/40"
                  } transition-all`}
                  style={{
                    borderTopWidth: "2px",
                    borderTopColor: solved ? "#22C55E" : accent.hex,
                  }}
                >
                  <CardHeader className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant={solved ? "success" : "warning"}>
                        {solved ? (
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" /> Case Closed
                          </span>
                        ) : (
                          `CASE 00${mc.caseNumber}`
                        )}
                      </Badge>
                      <Badge variant="cyan">+{mc.xpReward} XP</Badge>
                    </div>
                    <CardTitle className="text-lg pt-1">{mc.title}</CardTitle>
                    <CardDescription>{mc.subtitle}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between text-xs text-[#9AA4B8]">
                      <span>{mc.difficulty} · {mc.dataset.name}</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {mc.estimatedMinutes}m
                      </span>
                    </div>
                    <Button asChild className="w-full" variant={solved ? "secondary" : "default"}>
                      <Link href={`/mystery/${mc.slug}`}>
                        <ShieldAlert className="h-4 w-4" />
                        {solved ? "Review Case File" : "Open Investigation"}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </Button>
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
