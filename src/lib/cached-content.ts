import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";

/**
 * Shared read-only catalog queries cached across users so high traffic on
 * /learn, /challenges, and /top-100 doesn't hammer PostgreSQL on every request.
 * User-specific progress, XP, streaks, and bookmarks remain uncached and live.
 */
export const getCachedModules = unstable_cache(
  async () =>
    db.sQLModule.findMany({
      where: { isPublished: true },
      orderBy: { orderIndex: "asc" },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        orderIndex: true,
        estimatedMinutes: true,
        isDialectComparison: true,
        lessons: {
          where: { isPublished: true },
          orderBy: { orderIndex: "asc" },
          select: { id: true, slug: true, title: true, isFreePreview: true },
        },
      },
    }),
  ["qq-public-modules-v1"],
  { revalidate: 300, tags: ["modules"] }
);

export const getCachedChallengesCatalog = unstable_cache(
  async () =>
    db.challenge.findMany({
      where: { isPublished: true },
      select: {
        id: true,
        slug: true,
        title: true,
        difficulty: true,
        questionType: true,
        supportedEngines: true,
        topicTags: true,
        xpReward: true,
        estimatedMinutes: true,
        popularity: true,
        dataset: { select: { name: true } },
      },
      orderBy: { popularity: "desc" },
    }),
  ["qq-public-challenges-catalog-v1"],
  { revalidate: 300, tags: ["challenges"] }
);

export const getCachedTop100Challenges = unstable_cache(
  async () =>
    db.challenge.findMany({
      where: {
        isPublished: true,
        questionType: { in: ["WRITE_SQL", "BUSINESS_CASE"] },
      },
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        difficulty: true,
        questionType: true,
        supportedEngines: true,
        topicTags: true,
        xpReward: true,
        estimatedMinutes: true,
        solutionSqlPg: true,
        solutionSqlMysql: true,
        explanationMd: true,
        alternativeApproachesJson: true,
        hintsJson: true,
        dataset: { select: { name: true } },
      },
      take: 100,
    }),
  ["qq-public-top100-v1"],
  { revalidate: 300, tags: ["challenges"] }
);
