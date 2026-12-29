import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, ListChecks } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Topic Tests & Mastery",
};

const TOPICS = [
  "SELECT",
  "Filtering",
  "Sorting",
  "Aggregation",
  "GROUP BY",
  "JOINs",
  "Subqueries",
  "CTEs",
  "Window Functions",
  "Date Functions",
  "String Functions",
  "Database Design",
  "Query Optimization",
];

export default async function TopicsPage() {
  const session = await auth();
  const challenges = await db.challenge.findMany({
    where: { isPublished: true },
    select: { id: true, topicTags: true, difficulty: true },
  });

  const solvedIds = new Set<string>();
  if (session?.user?.id) {
    const attempts = await db.challengeAttempt.findMany({
      where: { userId: session.user.id, isCorrect: true },
      select: { challengeId: true },
    });
    for (const a of attempts) solvedIds.add(a.challengeId);
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="space-y-1">
          <Badge>Topic-Wise Assessments</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
            <ListChecks className="h-6 w-6 text-[#22D3EE]" />
            Topic Tests & Mastery
          </h1>
          <p className="text-sm text-[#9AA4B8]">
            Measure your topic-by-topic SQL strength and launch focused practice sets.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((topic) => {
            const matching = challenges.filter((c) => c.topicTags.includes(topic));
            const solved = matching.filter((c) => solvedIds.has(c.id)).length;
            const pct = matching.length > 0 ? Math.round((solved / matching.length) * 100) : 0;

            return (
              <Card key={topic} className="flex flex-col justify-between">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle>{topic}</CardTitle>
                    <Badge variant="muted">{matching.length} Qs</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-[#9AA4B8]">
                      <span>Topic Completion</span>
                      <span className="font-mono text-white">
                        {solved}/{matching.length} ({pct}%)
                      </span>
                    </div>
                    <Progress value={pct} />
                  </div>
                  <Link
                    href={`/challenges?topic=${encodeURIComponent(topic)}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/[0.1] bg-[#0D1117] py-2 text-xs font-medium text-white hover:border-[#8B5CF6]/50 transition-colors"
                  >
                    Practice {topic}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
