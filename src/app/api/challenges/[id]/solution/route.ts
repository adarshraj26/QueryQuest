import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { buildChallengeTutorial } from "@/lib/challenge-tutorial";
import type { AlternativeApproach } from "@/data/challenges/types";

export async function POST(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;

    const challenge = await db.challenge.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        dataset: { select: { name: true } },
      },
    });

    if (!challenge) {
      return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
    }

    const expectedChoiceIndex =
      (challenge.expectedAnswerJson as { choiceIndex?: number } | null)
        ?.choiceIndex ?? null;

    const tutorial = buildChallengeTutorial({
      title: challenge.title,
      description: challenge.description,
      questionType: challenge.questionType,
      supportedEngines: challenge.supportedEngines,
      topicTags: challenge.topicTags,
      datasetName: challenge.dataset.name,
      expectedColumns: (challenge.expectedColumnsJson as string[] | null) ?? null,
      explanationMd: challenge.explanationMd,
      hints: (challenge.hintsJson as string[]) ?? [],
      brokenSqlPg: challenge.brokenSqlPg,
      brokenSqlMysql: challenge.brokenSqlMysql,
      predictPromptSql: challenge.predictPromptSql,
      choices: (challenge.choicesJson as string[] | null) ?? null,
      expectedChoiceIndex,
      solutionSqlPg: challenge.solutionSqlPg,
      solutionSqlMysql: challenge.solutionSqlMysql,
      alternativeApproaches:
        (challenge.alternativeApproachesJson as AlternativeApproach[] | null) ??
        null,
    });

    return NextResponse.json({
      tutorial,
      explanationMd: challenge.explanationMd,
      solutionSqlPg: challenge.solutionSqlPg,
      solutionSqlMysql: challenge.solutionSqlMysql,
      alternativeApproaches: challenge.alternativeApproachesJson,
    });
  } catch (err) {
    console.error("Challenge solution fetch error:", err);
    return NextResponse.json(
      { error: "Unable to load tutorial and solutions right now." },
      { status: 500 }
    );
  }
}
