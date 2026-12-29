import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { db } from "@/lib/db";
import {
  SpeedrunClient,
  type SpeedrunQuestion,
} from "@/components/speedrun/SpeedrunClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "SQL Speedrun Blitz",
};

export default async function SpeedrunPage({
  searchParams,
}: {
  searchParams: Promise<{ seed?: string }>;
}) {
  const sp = await searchParams;
  const initialSeed =
    sp.seed && /^\d+$/.test(sp.seed) ? Number(sp.seed) : undefined;
  const rows = await db.challenge.findMany({
    where: {
      isPublished: true,
      questionType: { in: ["MULTIPLE_CHOICE", "PREDICT_OUTPUT"] },
    },
    select: {
      id: true,
      title: true,
      questionType: true,
      difficulty: true,
      description: true,
      predictPromptSql: true,
      choicesJson: true,
      expectedAnswerJson: true,
      explanationMd: true,
    },
    take: 60,
  });

  const questions: SpeedrunQuestion[] = rows
    .map((r): SpeedrunQuestion | null => {
      const choices = Array.isArray(r.choicesJson) ? (r.choicesJson as string[]) : [];
      const ansObj = r.expectedAnswerJson as
        | { choiceIndex?: number; correctIndex?: number; answerIndex?: number }
        | number
        | null;
      const correctIndex =
        typeof ansObj === "number"
          ? ansObj
          : typeof ansObj?.choiceIndex === "number"
          ? ansObj.choiceIndex
          : typeof ansObj?.correctIndex === "number"
          ? ansObj.correctIndex
          : typeof ansObj?.answerIndex === "number"
          ? ansObj.answerIndex
          : -1;
      if (choices.length < 2 || correctIndex < 0 || correctIndex >= choices.length) {
        return null;
      }
      return {
        id: r.id,
        title: r.title,
        questionType: r.questionType,
        difficulty: r.difficulty,
        description: r.description,
        promptSql: r.predictPromptSql,
        choices,
        correctIndex,
        explanation: r.explanationMd,
      };
    })
    .filter((q): q is SpeedrunQuestion => q !== null);

  return (
    <AppShell>
      <SpeedrunClient questions={questions} initialSeed={initialSeed} />
    </AppShell>
  );
}
