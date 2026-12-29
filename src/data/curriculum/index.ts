import { MODULES_1_TO_4 } from "./modules-1-to-4";
import { MODULES_5_TO_9 } from "./modules-5-to-9";
import { LESSON_GUIDES_1_TO_4 } from "./lesson-guides-1-to-4";
import { LESSON_GUIDES_5_TO_9 } from "./lesson-guides-5-to-9";
import type { ModuleDefinition } from "./types";

export type {
  GuidedExercise,
  LessonDefinition,
  LessonQuizQuestion,
  ModuleDefinition,
  SyntaxExample,
} from "./types";

export const LESSON_GUIDES: Record<string, string> = {
  ...LESSON_GUIDES_1_TO_4,
  ...LESSON_GUIDES_5_TO_9,
};

export function getRichLessonExplanation(slug: string, fallback: string): string {
  return LESSON_GUIDES[slug] ?? fallback;
}

export const ALL_MODULES: ModuleDefinition[] = [
  ...MODULES_1_TO_4,
  ...MODULES_5_TO_9,
].map((mod) => ({
  ...mod,
  lessons: mod.lessons.map((les) => ({
    ...les,
    explanationMd: getRichLessonExplanation(les.slug, les.explanationMd),
  })),
}));
