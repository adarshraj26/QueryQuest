import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { awardXpOnce } from "@/lib/gamification";

const schema = z.object({
  assessmentId: z.string().min(1),
  title: z.string().min(1),
  scorePct: z.number().int().min(0).max(100),
  durationSeconds: z.number().int().min(1),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ ok: true, xpAwarded: 0 });
  }
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid assessment payload" }, { status: 400 });
  }

  let xpAwarded = 0;
  let unlockedAchievements: string[] = [];

  if (parsed.data.scorePct >= 80) {
    const res = await awardXpOnce({
      userId: session.user.id,
      amount: parsed.data.scorePct === 100 ? 75 : 40,
      sourceType:
        parsed.data.scorePct === 100 ? "MOCK_ASSESSMENT" : "ASSESSMENT_PASS",
      sourceId: parsed.data.assessmentId,
      description: `Passed ${parsed.data.title} (${parsed.data.scorePct}%)`,
      practiceMinutes: Math.max(1, Math.round(parsed.data.durationSeconds / 60)),
    });
    xpAwarded = res.amount;
    unlockedAchievements = res.unlockedAchievements;
  }

  return NextResponse.json({ ok: true, xpAwarded, unlockedAchievements });
}
