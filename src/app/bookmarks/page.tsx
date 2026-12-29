import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Bookmark } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Bookmarks",
};

export default async function BookmarksPage() {
  const session = await auth();
  if (!session?.user?.id) {
    return (
      <AppShell>
        <Card className="p-8 max-w-xl space-y-4">
          <CardTitle>Sign in to view bookmarks</CardTitle>
          <CardDescription>Save challenges, lessons, and projects for quick review.</CardDescription>
          <Button asChild>
            <Link href="/auth/signin">Sign In</Link>
          </Button>
        </Card>
      </AppShell>
    );
  }

  const bookmarks = await db.bookmark.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  const challengeIds = bookmarks
    .filter((b) => b.targetType === "CHALLENGE")
    .map((b) => b.targetId);
  const challenges = challengeIds.length
    ? await db.challenge.findMany({ where: { id: { in: challengeIds } } })
    : [];
  const challengeMap = new Map(challenges.map((c) => [c.id, c]));

  return (
    <AppShell>
      <div className="space-y-6 max-w-4xl">
        <div className="space-y-1">
          <Badge>Personal Library</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
            <Bookmark className="h-6 w-6 text-[#FBBF24]" />
            Bookmarked Challenges
          </h1>
        </div>

        {bookmarks.length === 0 ? (
          <Card className="p-8 text-center space-y-3">
            <p className="text-sm text-[#9AA4B8]">You have no bookmarked items yet.</p>
            <Button asChild size="sm" variant="outline">
              <Link href="/challenges">Browse Challenges</Link>
            </Button>
          </Card>
        ) : (
          <div className="space-y-2.5">
            {bookmarks.map((b) => {
              const ch = challengeMap.get(b.targetId);
              if (!ch) return null;
              return (
                <Link
                  key={b.id}
                  href={`/challenges/${ch.slug}`}
                  className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-[#151A24] px-4 py-3.5 hover:border-[#8B5CF6]/50 transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{ch.title}</p>
                    <p className="text-xs text-[#9AA4B8]">
                      {ch.difficulty} · {ch.topicTags.join(", ")}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#9AA4B8]" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
