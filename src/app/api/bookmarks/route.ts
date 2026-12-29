import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const schema = z.object({
  targetType: z.enum(["CHALLENGE", "LESSON", "PROJECT", "MYSTERY"]),
  targetId: z.string().min(1),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ bookmarks: [] });
  }
  const bookmarks = await db.bookmark.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ bookmarks });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in to bookmark items." }, { status: 401 });
  }
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const existing = await db.bookmark.findUnique({
    where: {
      userId_targetType_targetId: {
        userId: session.user.id,
        targetType: parsed.data.targetType,
        targetId: parsed.data.targetId,
      },
    },
  });

  if (existing) {
    await db.bookmark.delete({ where: { id: existing.id } });
    return NextResponse.json({ bookmarked: false });
  }

  await db.bookmark.create({
    data: {
      userId: session.user.id,
      targetType: parsed.data.targetType,
      targetId: parsed.data.targetId,
    },
  });
  return NextResponse.json({ bookmarked: true });
}
