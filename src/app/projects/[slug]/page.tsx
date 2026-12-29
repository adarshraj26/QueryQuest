import { notFound } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { ProjectWorkspace } from "@/components/projects/ProjectWorkspace";

export const dynamic = "force-dynamic";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const session = await auth();

  const proj = await db.project.findUnique({
    where: { slug },
    include: {
      dataset: { select: { slug: true } },
      tasks: { orderBy: { orderIndex: "asc" } },
    },
  });
  if (!proj) notFound();

  let completedIds: string[] = [];
  if (session?.user?.id) {
    const prog = await db.projectProgress.findUnique({
      where: {
        userId_projectId: { userId: session.user.id, projectId: proj.id },
      },
    });
    completedIds = prog?.completedTaskIds ?? [];
  }

  return (
    <AppShell>
      <ProjectWorkspace
        project={{
          id: proj.id,
          slug: proj.slug,
          title: proj.title,
          domain: proj.domain,
          backgroundMd: proj.backgroundMd,
          datasetSlug: proj.dataset.slug,
          xpReward: proj.xpReward,
          tasks: proj.tasks.map((t) => ({
            id: t.id,
            orderIndex: t.orderIndex,
            title: t.title,
            promptMd: t.promptMd,
            difficulty: t.difficulty,
            starterSqlPg: t.starterSqlPg,
            starterSqlMysql: t.starterSqlMysql,
            expectedColumns: (t.expectedColumnsJson as string[]) ?? [],
            hints: (t.hintsJson as string[]) ?? [],
            xpReward: t.xpReward,
            isAssessment: t.isAssessment,
          })),
          initialCompletedTaskIds: completedIds,
        }}
      />
    </AppShell>
  );
}
