import Link from "next/link";
import type { Metadata } from "next";
import { Activity, CheckCircle2, XCircle } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Activity History",
};

export default async function HistoryPage() {
  const session = await auth();
  if (!session?.user?.id) {
    return (
      <AppShell>
        <Card className="p-8 max-w-xl space-y-4">
          <CardTitle>Sign in to review attempt history</CardTitle>
          <CardDescription>Inspect every SQL query you submitted along with execution timings and feedback.</CardDescription>
          <Button asChild>
            <Link href="/auth/signin">Sign In</Link>
          </Button>
        </Card>
      </AppShell>
    );
  }

  const attempts = await db.challengeAttempt.findMany({
    where: { userId: session.user.id },
    include: {
      challenge: { select: { slug: true, title: true, difficulty: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <AppShell>
      <div className="space-y-6 max-w-5xl">
        <div className="space-y-1">
          <Badge>Audit Log</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
            <Activity className="h-6 w-6 text-[#22D3EE]" />
            Submission & Activity History
          </h1>
        </div>

        {attempts.length === 0 ? (
          <Card className="p-8 text-center space-y-3">
            <p className="text-sm text-[#9AA4B8]">No challenge submissions recorded yet.</p>
            <Button asChild size="sm">
              <Link href="/challenges">Solve Your First Challenge</Link>
            </Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {attempts.map((a) => (
              <Card key={a.id} className="p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link
                    href={`/challenges/${a.challenge.slug}`}
                    className="flex items-center gap-2 text-sm font-semibold text-white hover:text-[#C4B5FD]"
                  >
                    {a.isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                    ) : (
                      <XCircle className="h-4 w-4 text-[#F87171]" />
                    )}
                    {a.challenge.title}
                  </Link>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <Badge variant={a.engine === "MYSQL" ? "mysql" : "pg"}>
                      {a.engine === "MYSQL" ? "MySQL 8.0" : "PostgreSQL"}
                    </Badge>
                    {a.executionTimeMs && (
                      <Badge variant="muted">{a.executionTimeMs} ms</Badge>
                    )}
                    {a.mistakeCategory && (
                      <Badge variant="destructive">{a.mistakeCategory}</Badge>
                    )}
                    <span className="text-[#687389] font-mono">
                      {a.createdAt.toISOString().slice(0, 16).replace("T", " ")}
                    </span>
                  </div>
                </div>
                {a.submittedSql && (
                  <pre className="rounded-xl border border-white/[0.06] bg-[#0D1117] p-3 font-mono text-xs text-[#CBD5E1] overflow-x-auto">
                    {a.submittedSql}
                  </pre>
                )}
                {a.feedbackMsg && (
                  <p className="text-xs text-[#9AA4B8]">{a.feedbackMsg}</p>
                )}
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
