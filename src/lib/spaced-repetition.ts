"use client";

export interface ReviewItem {
  slug: string;
  title: string;
  topic: string;
  difficulty: string;
  nextReviewAt: number;
  intervalDays: number;
  misses: number;
}

const STORAGE_KEY = "queryquest_spaced_repetition_v1";

function loadAll(): ReviewItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveAll(items: ReviewItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

/** Schedules a missed or hinted challenge to resurface after 1 → 3 → 7 → 14 days. */
export function recordChallengeForReview(params: {
  slug: string;
  title: string;
  topic: string;
  difficulty: string;
  succeededCleanly: boolean;
}): void {
  const items = loadAll();
  const idx = items.findIndex((i) => i.slug === params.slug);
  const now = Date.now();
  const dayMs = 86_400_000;

  if (params.succeededCleanly) {
    if (idx >= 0) {
      const prev = items[idx];
      const nextInterval =
        prev.intervalDays <= 1 ? 3 : prev.intervalDays <= 3 ? 7 : 14;
      items[idx] = {
        ...prev,
        intervalDays: nextInterval,
        nextReviewAt: now + nextInterval * dayMs,
      };
      saveAll(items);
    }
    return;
  }

  const nextItem: ReviewItem = {
    slug: params.slug,
    title: params.title,
    topic: params.topic,
    difficulty: params.difficulty,
    intervalDays: 1,
    nextReviewAt: now + 1000 * 60 * 30, // Resurface shortly after a struggle
    misses: idx >= 0 ? items[idx].misses + 1 : 1,
  };

  if (idx >= 0) items[idx] = nextItem;
  else items.unshift(nextItem);
  saveAll(items.slice(0, 40));
}

export function getDueReviewItems(): ReviewItem[] {
  const now = Date.now();
  return loadAll()
    .filter((i) => i.nextReviewAt <= now)
    .sort((a, b) => b.misses - a.misses || a.nextReviewAt - b.nextReviewAt);
}

export function getAllQueuedReviewItems(): ReviewItem[] {
  return loadAll().sort((a, b) => a.nextReviewAt - b.nextReviewAt);
}
