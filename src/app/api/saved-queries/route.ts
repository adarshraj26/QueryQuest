import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const createSchema = z.object({
  title: z.string().trim().min(1).max(100),
  sql: z.string().min(1).max(25000),
  engine: z.enum(["postgresql", "mysql"]),
  datasetSlug: z.string().min(1).max(60),
  folder: z.string().max(40).optional(),
});

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ queries: [] });
  }
  const { searchParams } = new URL(req.url);
  const engine = searchParams.get("engine");

  const queries = await db.savedQuery.findMany({
    where: {
      userId: session.user.id,
      ...(engine === "postgresql"
        ? { engine: "POSTGRESQL" }
        : engine === "mysql"
        ? { engine: "MYSQL" }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ queries });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Sign in to save queries to your account." },
      { status: 401 }
    );
  }

  const json = await req.json();
  const parsed = createSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const query = await db.savedQuery.create({
    data: {
      userId: session.user.id,
      title: parsed.data.title,
      sql: parsed.data.sql,
      engine: parsed.data.engine === "mysql" ? "MYSQL" : "POSTGRESQL",
      datasetSlug: parsed.data.datasetSlug,
      folder: parsed.data.folder ?? "General",
    },
  });

  return NextResponse.json({ query }, { status: 201 });
}

export async function DELETE(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing query id" }, { status: 400 });
  }

  await db.savedQuery.deleteMany({
    where: { id, userId: session.user.id },
  });

  return NextResponse.json({ ok: true });
}
