import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();

  const [lessons, challenges, projects, mysteries] = await Promise.all([
    db.sQLLesson.findMany({
      where: q
        ? {
            isPublished: true,
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { summary: { contains: q, mode: "insensitive" } },
            ],
          }
        : { isPublished: true },
      include: { module: { select: { slug: true, title: true } } },
      take: 6,
      orderBy: { orderIndex: "asc" },
    }),
    db.challenge.findMany({
      where: q
        ? {
            isPublished: true,
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
              { topicTags: { has: q } },
            ],
          }
        : { isPublished: true },
      take: 8,
      orderBy: { popularity: "desc" },
    }),
    db.project.findMany({
      where: q
        ? {
            isPublished: true,
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { domain: { contains: q, mode: "insensitive" } },
            ],
          }
        : { isPublished: true },
      take: 4,
      orderBy: { orderIndex: "asc" },
    }),
    db.mysteryCase.findMany({
      where: q
        ? {
            isPublished: true,
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { subtitle: { contains: q, mode: "insensitive" } },
            ],
          }
        : { isPublished: true },
      take: 4,
      orderBy: { caseNumber: "asc" },
    }),
  ]);

  const results = [
    ...lessons.map((l) => ({
      id: l.id,
      title: l.title,
      subtitle: `Lesson · ${l.module.title}`,
      type: "lesson" as const,
      href: `/learn/${l.module.slug}/${l.slug}`,
      badge: "Lesson",
    })),
    ...challenges.map((c) => ({
      id: c.id,
      title: c.title,
      subtitle: `${c.topicTags.slice(0, 2).join(", ")} · ${c.xpReward} XP`,
      type: "challenge" as const,
      href: `/challenges/${c.slug}`,
      badge: c.difficulty.toLowerCase(),
    })),
    ...projects.map((p) => ({
      id: p.id,
      title: p.title,
      subtitle: `Project · ${p.domain}`,
      type: "project" as const,
      href: `/projects/${p.slug}`,
      badge: "Project",
    })),
    ...mysteries.map((m) => ({
      id: m.id,
      title: m.title,
      subtitle: m.subtitle,
      type: "mystery" as const,
      href: `/mystery/${m.slug}`,
      badge: `Case #${m.caseNumber}`,
    })),
  ];

  return NextResponse.json({ results });
}
