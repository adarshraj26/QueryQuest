import { SQL_CHALLENGES_CORE } from "./sql-challenges-core";
import { SQL_CHALLENGES_PART1 } from "./sql-challenges-part1";
import { SQL_CHALLENGES_PART2 } from "./sql-challenges-part2";
import { COMPLETE_CHALLENGES } from "./complete-challenges";
import { DEBUG_CHALLENGES } from "./debug-challenges";
import { PREDICT_CHALLENGES } from "./predict-challenges";
import { MCQ_CHALLENGES } from "./mcq-challenges";
import type { ChallengeDefinition } from "./types";

export type {
  AlternativeApproach,
  ChallengeDefinition,
  ChallengeDifficulty,
  ChallengeEngineSupport,
  ChallengeHiddenCaseDef,
  ChallengeQuestionType,
} from "./types";

export const ALL_CHALLENGES: ChallengeDefinition[] = [
  ...SQL_CHALLENGES_CORE,
  ...SQL_CHALLENGES_PART1,
  ...SQL_CHALLENGES_PART2,
  ...COMPLETE_CHALLENGES,
  ...DEBUG_CHALLENGES,
  ...PREDICT_CHALLENGES,
  ...MCQ_CHALLENGES,
];
