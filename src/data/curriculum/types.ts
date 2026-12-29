export interface SyntaxExample {
  label: string;
  postgresql: string;
  mysql: string;
  note?: string;
}

export interface GuidedExercise {
  prompt: string;
  starterSqlPg: string;
  starterSqlMysql: string;
  hint: string;
  solutionPg: string;
  solutionMysql: string;
}

export interface LessonQuizQuestion {
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

export interface LessonDefinition {
  slug: string;
  orderIndex: number;
  title: string;
  summary: string;
  datasetSlug: string;
  supportedEngines: "BOTH" | "POSTGRESQL" | "MYSQL";
  isFreePreview: boolean;
  xpReward: number;
  estimatedMinutes: number;
  explanationMd: string;
  syntaxExamples: SyntaxExample[];
  interactiveSqlPg: string;
  interactiveSqlMysql: string;
  guidedExercises: GuidedExercise[];
  assessmentQuestions: LessonQuizQuestion[];
}

export interface ModuleDefinition {
  slug: string;
  orderIndex: number;
  title: string;
  description: string;
  icon: string;
  isDialectComparison: boolean;
  estimatedMinutes: number;
  lessons: LessonDefinition[];
}
