export interface AchievementDef {
  slug: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  conditionType:
    | "SOLVED_TOTAL"
    | "SOLVED_TOPIC_JOINS"
    | "SOLVED_TOPIC_AGGREGATION"
    | "SOLVED_TOPIC_WINDOW"
    | "MYSTERY_SOLVED"
    | "STREAK_DAYS"
    | "PERFECT_ASSESSMENT"
    | "LEVEL_REACHED";
  conditionTarget: number;
  xpBonus: number;
}

export const ALL_ACHIEVEMENTS: AchievementDef[] = [
  {
    slug: "first-query",
    name: "First Query",
    description: "Solve your very first SQL challenge on QueryQuest.",
    icon: "Terminal",
    category: "Milestone",
    conditionType: "SOLVED_TOTAL",
    conditionTarget: 1,
    xpBonus: 15,
  },
  {
    slug: "first-10-questions",
    name: "First 10 Questions",
    description: "Solve 10 distinct SQL challenges across any difficulty.",
    icon: "CheckCircle2",
    category: "Milestone",
    conditionType: "SOLVED_TOTAL",
    conditionTarget: 10,
    xpBonus: 30,
  },
  {
    slug: "join-explorer",
    name: "JOIN Explorer",
    description: "Master relational connections by solving 5 JOIN challenges.",
    icon: "GitMerge",
    category: "Topic Mastery",
    conditionType: "SOLVED_TOPIC_JOINS",
    conditionTarget: 5,
    xpBonus: 40,
  },
  {
    slug: "aggregation-expert",
    name: "Aggregation Expert",
    description: "Solve 5 Aggregation & GROUP BY challenges accurately.",
    icon: "BarChart3",
    category: "Topic Mastery",
    conditionType: "SOLVED_TOPIC_AGGREGATION",
    conditionTarget: 5,
    xpBonus: 40,
  },
  {
    slug: "window-function-warrior",
    name: "Window Function Warrior",
    description: "Solve 5 Window Function challenges using OVER(), RANK(), or LAG/LEAD.",
    icon: "Sparkles",
    category: "Topic Mastery",
    conditionType: "SOLVED_TOPIC_WINDOW",
    conditionTarget: 5,
    xpBonus: 50,
  },
  {
    slug: "mystery-solver",
    name: "Mystery Solver",
    description: "Crack your first SQL Detective investigation.",
    icon: "FileSearch",
    category: "Detective",
    conditionType: "MYSTERY_SOLVED",
    conditionTarget: 1,
    xpBonus: 50,
  },
  {
    slug: "seven-day-streak",
    name: "Seven-Day Streak",
    description: "Maintain a 7-day SQL practice streak.",
    icon: "Flame",
    category: "Consistency",
    conditionType: "STREAK_DAYS",
    conditionTarget: 7,
    xpBonus: 60,
  },
  {
    slug: "perfect-assessment",
    name: "Perfect Assessment",
    description: "Pass a real-world project assessment or timed mock assessment.",
    icon: "ShieldCheck",
    category: "Assessment",
    conditionType: "PERFECT_ASSESSMENT",
    conditionTarget: 1,
    xpBonus: 50,
  },
  {
    slug: "100-questions-solved",
    name: "100 Questions Solved",
    description: "Solve 100 distinct SQL challenges.",
    icon: "Trophy",
    category: "Milestone",
    conditionType: "SOLVED_TOTAL",
    conditionTarget: 100,
    xpBonus: 150,
  },
  {
    slug: "sql-master",
    name: "SQL Master",
    description: "Reach Level 8 (SQL Master) through sustained problem-solving.",
    icon: "Crown",
    category: "Milestone",
    conditionType: "LEVEL_REACHED",
    conditionTarget: 8,
    xpBonus: 200,
  },
];
