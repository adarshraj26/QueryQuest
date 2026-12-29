import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const updateSchema = z.object({
  name: z.string().trim().min(2).max(60).optional(),
  bio: z.string().max(400).optional(),
  preferredEngine: z.enum(["POSTGRESQL", "MYSQL"]).optional(),
  timezone: z.string().min(2).max(80).optional(),
  editorFontSize: z.number().int().min(11).max(22).optional(),
  showLeaderboard: z.boolean().optional(),
  newPassword: z.string().min(8).max(128).optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      profile: true,
    },
  });
  return NextResponse.json({ user });
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = updateSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid settings" },
      { status: 400 }
    );
  }

  const data = parsed.data;
  if (data.name || data.newPassword) {
    const passwordHash = data.newPassword
      ? await bcrypt.hash(data.newPassword, 12)
      : undefined;
    await db.user.update({
      where: { id: session.user.id },
      data: {
        ...(data.name ? { name: data.name } : {}),
        ...(passwordHash ? { passwordHash } : {}),
      },
    });
  }

  const profile = await db.userProfile.upsert({
    where: { userId: session.user.id },
    create: {
      userId: session.user.id,
      bio: data.bio ?? null,
      preferredEngine: data.preferredEngine ?? "POSTGRESQL",
      timezone: data.timezone ?? "UTC",
      editorFontSize: data.editorFontSize ?? 14,
      showLeaderboard: data.showLeaderboard ?? true,
    },
    update: {
      ...(data.bio !== undefined ? { bio: data.bio } : {}),
      ...(data.preferredEngine ? { preferredEngine: data.preferredEngine } : {}),
      ...(data.timezone ? { timezone: data.timezone } : {}),
      ...(data.editorFontSize ? { editorFontSize: data.editorFontSize } : {}),
      ...(data.showLeaderboard !== undefined
        ? { showLeaderboard: data.showLeaderboard }
        : {}),
    },
  });

  if (data.timezone) {
    await db.userStreak.updateMany({
      where: { userId: session.user.id },
      data: { timezone: data.timezone },
    });
  }

  return NextResponse.json({ ok: true, profile });
}
