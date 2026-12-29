import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import {
  MockAssessmentClient,
  type AssessmentItem,
} from "@/components/assessments/MockAssessmentClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mock Assessments",
};

export default async function AssessmentsPage() {
  const all = await db.challenge.findMany({
    where: { isPublished: true, supportedEngines: { in: ["BOTH", "POSTGRESQL"] } },
    include: { dataset: { select: { slug: true } } },
    orderBy: { popularity: "desc" },
  });

  const mapItem = (c: (typeof all)[number]): AssessmentItem => ({
    id: c.id,
    slug: c.slug,
    title: c.title,
    description: c.description,
    difficulty: c.difficulty,
    questionType: c.questionType,
    datasetSlug: c.dataset.slug,
    starterSqlPg: c.starterSqlPg,
    predictPromptSql: c.predictPromptSql,
    choices: (c.choicesJson as string[] | null) ?? null,
  });

  const tracks = [
    {
      id: "easy-screen",
      title: "Junior Data Analyst Screen",
      difficultyLabel: "Easy Round",
      durationMinutes: 15,
      items: all.filter((c) => c.difficulty === "EASY").slice(0, 5).map(mapItem),
    },
    {
      id: "medium-screen",
      title: "Analytics Engineer Technical Round",
      difficultyLabel: "Medium Round",
      durationMinutes: 25,
      items: all.filter((c) => c.difficulty === "MEDIUM").slice(0, 5).map(mapItem),
    },
    {
      id: "hard-screen",
      title: "Senior SQL Architecture & Windows",
      difficultyLabel: "Hard Round",
      durationMinutes: 35,
      items: all
        .filter((c) => c.difficulty === "HARD" || c.difficulty === "EXPERT")
        .slice(0, 5)
        .map(mapItem),
    },
  ];

  return (
    <AppShell>
      <MockAssessmentClient tracks={tracks} />
    </AppShell>
  );
}
