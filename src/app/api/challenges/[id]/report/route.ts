import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const schema = z.object({
  reason: z.string().trim().min(2).max(80),
  details: z.string().trim().min(5).max(1500),
});

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in to report a question." }, { status: 401 });
  }
  const { id } = await context.params;
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid report" },
      { status: 400 }
    );
  }

  const challenge = await db.challenge.findFirst({
    where: { OR: [{ id }, { slug: id }] },
  });
  if (!challenge) {
    return NextResponse.json({ error: "Challenge not found" }, { status: 404 });
  }

  const report = await db.questionReport.create({
    data: {
      userId: session.user.id,
      challengeId: challenge.id,
      reason: parsed.data.reason,
      details: parsed.data.details,
    },
  });

  return NextResponse.json({ report }, { status: 201 });
}
