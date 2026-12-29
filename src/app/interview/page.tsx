import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Building2, CheckCircle2, Clock, Sparkles, Timer } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { InterviewSimulator } from "@/components/interview/InterviewSimulator";
import { CompanyInterviewBank } from "@/components/interview/CompanyInterviewBank";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Interview Practice",
};

const INTERVIEW_CATEGORIES = [
  "SQL Fundamentals",
  "JOIN Questions",
  "GROUP BY and HAVING",
  "Subqueries",
  "CTEs",
  "Window Functions",
  "Query Optimization",
  "Real-world SQL Problems",
];

export default async function InterviewPrepPage({
  searchParams,
}: {
  searchParams: Promise<{ cat?: string; diff?: string }>;
}) {
  const sp = await searchParams;
  const session = await auth();

  const challenges = await db.challenge.findMany({
    where: {
      isPublished: true,
      OR: [{ isInterview: true }, { interviewCategory: { not: null } }],
    },
    include: { dataset: { select: { name: true } } },
    orderBy: { popularity: "desc" },
  });

  const solvedIds = new Set<string>();
  if (session?.user?.id) {
    const solved = await db.challengeAttempt.findMany({
      where: { userId: session.user.id, isCorrect: true },
      select: { challengeId: true },
    });
    for (const s of solved) solvedIds.add(s.challengeId);
  }

  const activeCat = sp.cat || "ALL";
  const activeDiff = sp.diff || "ALL";
  const filtered = challenges.filter((c) => {
    if (activeCat !== "ALL" && c.interviewCategory !== activeCat) return false;
    if (activeDiff !== "ALL" && c.difficulty !== activeDiff) return false;
    return true;
  });

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-[#8B5CF6]/30 bg-[#151A24] p-6">
          <div className="space-y-1.5">
            <Badge>Technical Interview Mode</Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-[#C4B5FD]" />
              SQL Interview Preparation
            </h1>
            <p className="text-sm text-[#9AA4B8] max-w-2xl">
              Practice classic company-style problems across Nth-highest salaries, gaps-and-islands streaks, MoM growth, anti-joins, and query optimization—complete with timer and post-solve alternative SQL approaches.
            </p>
          </div>
          <Button asChild size="lg" className="shrink-0">
            <Link href="/assessments">
              <Timer className="h-4 w-4" />
              Launch Timed Round
            </Link>
          </Button>
        </div>

        {/* Company-Wise SQL Interview Question Bank (DataLemur-style) */}
        <CompanyInterviewBank />

        {/* Live Timed Interview Simulator */}
        <InterviewSimulator />

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-2">
          <Link
            href="/interview"
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
              activeCat === "ALL"
                ? "border-[#8B5CF6] bg-[#8B5CF6]/15 text-white"
                : "border-white/[0.08] bg-[#151A24] text-[#9AA4B8] hover:text-white"
            }`}
          >
            All Categories ({challenges.length})
          </Link>
          {INTERVIEW_CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={`/interview?cat=${encodeURIComponent(cat)}`}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition-colors ${
                activeCat === cat
                  ? "border-[#8B5CF6] bg-[#8B5CF6]/15 text-white"
                  : "border-white/[0.08] bg-[#151A24] text-[#9AA4B8] hover:text-white"
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((ch) => {
            const solved = solvedIds.has(ch.id);
            return (
              <Card
                key={ch.id}
                className="flex flex-col justify-between hover:border-[#8B5CF6]/50 transition-colors"
              >
                <CardHeader className="pb-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="muted">{ch.difficulty}</Badge>
                      {ch.companyTag && (
                        <Badge variant="default">
                          <Building2 className="h-3 w-3" /> {ch.companyTag}
                        </Badge>
                      )}
                    </div>
                    {solved && (
                      <Badge variant="success">
                        <CheckCircle2 className="h-3 w-3" /> Solved
                      </Badge>
                    )}
                  </div>
                  <CardTitle className="text-base pt-2">{ch.title}</CardTitle>
                  <CardDescription className="line-clamp-2">
                    {ch.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between pt-2">
                  <span className="inline-flex items-center gap-1 text-xs text-[#9AA4B8]">
                    <Clock className="h-3.5 w-3.5" /> {ch.estimatedMinutes}m · {ch.questionType.replace("_", " ")}
                  </span>
                  <Button asChild size="sm" variant="secondary">
                    <Link href={`/challenges/${ch.slug}?timed=1`}>
                      Start Timed
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
