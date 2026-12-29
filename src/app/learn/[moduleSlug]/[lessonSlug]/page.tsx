import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import {
  LessonWorkspace,
  type LessonWorkspaceData,
} from "@/components/learn/LessonWorkspace";
import { getRichLessonExplanation } from "@/data/curriculum";

export const dynamic = "force-dynamic";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ moduleSlug: string; lessonSlug: string }>;
}) {
  const { moduleSlug, lessonSlug } = await params;
  const session = await auth();

  const mod = await db.sQLModule.findUnique({
    where: { slug: moduleSlug },
    include: {
      lessons: {
        where: { isPublished: true },
        orderBy: { orderIndex: "asc" },
        include: { dataset: { select: { slug: true } } },
      },
    },
  });

  if (!mod) notFound();
  const idx = mod.lessons.findIndex((l) => l.slug === lessonSlug);
  if (idx === -1) notFound();

  const lesson = mod.lessons[idx];
  const prevLesson = idx > 0 ? mod.lessons[idx - 1] : null;
  const nextLesson = idx < mod.lessons.length - 1 ? mod.lessons[idx + 1] : null;

  let initialCompleted = false;
  let initialNotes = "";
  if (session?.user?.id) {
    const prog = await db.lessonProgress.findUnique({
      where: {
        userId_lessonId: { userId: session.user.id, lessonId: lesson.id },
      },
    });
    initialCompleted = Boolean(prog?.completed);
    initialNotes = prog?.notes ?? "";
  }

  const payload: LessonWorkspaceData = {
    id: lesson.id,
    slug: lesson.slug,
    orderIndex: lesson.orderIndex,
    title: lesson.title,
    summary: lesson.summary,
    explanationMd: getRichLessonExplanation(lesson.slug, lesson.explanationMd),
    datasetSlug: lesson.dataset.slug,
    supportedEngines: lesson.supportedEngines,
    interactiveSqlPg: lesson.interactiveSqlPg,
    interactiveSqlMysql: lesson.interactiveSqlMysql,
    syntaxExamples: (lesson.syntaxExamplesJson as LessonWorkspaceData["syntaxExamples"]) ?? [],
    guidedExercises: (lesson.guidedExercisesJson as LessonWorkspaceData["guidedExercises"]) ?? [],
    assessmentQuestions:
      (lesson.assessmentQuestionsJson as LessonWorkspaceData["assessmentQuestions"]) ?? [],
    xpReward: lesson.xpReward,
    module: {
      slug: mod.slug,
      title: mod.title,
      orderIndex: mod.orderIndex,
    },
    prevLesson: prevLesson ? { slug: prevLesson.slug, title: prevLesson.title } : null,
    nextLesson: nextLesson ? { slug: nextLesson.slug, title: nextLesson.title } : null,
    initialCompleted,
    initialNotes,
  };

  return (
    <AppShell>
      <LessonWorkspace lesson={payload} />
    </AppShell>
  );
}
