import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { awardXpOnce, recordUserActivityTick } from "@/lib/gamification";

const bodySchema = z.object({
  lessonId: z.string().min(1),
  completed: z.boolean().optional(),
  quizPassed: z.boolean().optional(),
  exerciseScore: z.number().int().min(0).max(100).optional(),
  notes: z.string().max(10000).optional(),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Sign in to save lesson progress." },
      { status: 401 }
    );
  }

  const json = await req.json();
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const lesson = await db.sQLLesson.findUnique({
    where: { id: parsed.data.lessonId },
  });
  if (!lesson) {
    return NextResponse.json({ error: "Lesson not found" }, { status: 404 });
  }

  const existing = await db.lessonProgress.findUnique({
    where: {
      userId_lessonId: { userId: session.user.id, lessonId: lesson.id },
    },
  });

  const isCompleting = Boolean(parsed.data.completed) || Boolean(existing?.completed);

  const progress = await db.lessonProgress.upsert({
    where: {
      userId_lessonId: { userId: session.user.id, lessonId: lesson.id },
    },
    create: {
      userId: session.user.id,
      lessonId: lesson.id,
      completed: Boolean(parsed.data.completed),
      quizPassed: Boolean(parsed.data.quizPassed),
      exerciseScore: parsed.data.exerciseScore ?? 0,
      notes: parsed.data.notes ?? null,
      completedAt: parsed.data.completed ? new Date() : null,
      lastVisitedAt: new Date(),
    },
    update: {
      completed: isCompleting,
      quizPassed: parsed.data.quizPassed ?? existing?.quizPassed ?? false,
      exerciseScore: Math.max(
        parsed.data.exerciseScore ?? 0,
        existing?.exerciseScore ?? 0
      ),
      ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
      completedAt:
        parsed.data.completed && !existing?.completed
          ? new Date()
          : existing?.completedAt,
      lastVisitedAt: new Date(),
    },
  });

  await db.userProfile.updateMany({
    where: { userId: session.user.id },
    data: { lastLessonId: lesson.id },
  });

  let xpResult = { awarded: false, amount: 0, unlockedAchievements: [] as string[] };
  if (parsed.data.completed) {
    xpResult = await awardXpOnce({
      userId: session.user.id,
      amount: lesson.xpReward,
      sourceType: "LESSON",
      sourceId: lesson.id,
      description: `Completed lesson: ${lesson.title}`,
      practiceMinutes: lesson.estimatedMinutes,
    });
  } else {
    await recordUserActivityTick(session.user.id, 1);
  }

  return NextResponse.json({ progress, xpResult });
}
