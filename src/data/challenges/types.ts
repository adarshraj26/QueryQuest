export type ChallengeDifficulty = "EASY" | "MEDIUM" | "HARD" | "EXPERT";
export type ChallengeQuestionType =
  | "WRITE_SQL"
  | "PREDICT_OUTPUT"
  | "DEBUG_SQL"
  | "MULTIPLE_CHOICE"
  | "COMPLETE_QUERY"
  | "BUSINESS_CASE";
export type ChallengeEngineSupport = "BOTH" | "POSTGRESQL" | "MYSQL";

export interface AlternativeApproach {
  title: string;
  sql: string;
  notes: string;
}

export interface ChallengeHiddenCaseDef {
  description: string;
  extraSeedPg?: string;
  extraSeedMysql?: string;
}

export interface ChallengeDefinition {
  slug: string;
  title: string;
  description: string;
  difficulty: ChallengeDifficulty;
  questionType: ChallengeQuestionType;
  supportedEngines: ChallengeEngineSupport;
  topicTags: string[];
  datasetSlug: string;
  starterSqlPg?: string;
  starterSqlMysql?: string;
  brokenSqlPg?: string;
  brokenSqlMysql?: string;
  predictPromptSql?: string;
  choices?: string[];
  expectedChoiceIndex?: number;
  expectedColumns?: string[];
  expectedPredictRows?: Array<Record<string, unknown>>;
  requireOrder: boolean;
  solutionSqlPg?: string;
  solutionSqlMysql?: string;
  alternativeApproaches?: AlternativeApproach[];
  explanationMd: string;
  hints: [string, string, string, string];
  xpReward: number;
  estimatedMinutes: number;
  isDailyEligible?: boolean;
  isInterview?: boolean;
  companyTag?: string;
  interviewCategory?: string;
  hiddenCases?: ChallengeHiddenCaseDef[];
}

export function xpForDifficulty(d: ChallengeDifficulty): number {
  switch (d) {
    case "EASY":
      return 10;
    case "MEDIUM":
      return 25;
    case "HARD":
      return 50;
    case "EXPERT":
      return 75;
  }
}
