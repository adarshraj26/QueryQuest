export interface MissionDay {
  day: number;
  week: 1 | 2 | 3 | 4;
  title: string;
  focus: string;
  xp: number;
  href: string;
  ctaLabel: string;
}

export const MISSION_WEEKS = [
  { week: 1, title: "Week 1 · Core Querying", subtitle: "SELECT, WHERE, NULLs & Sorting" },
  { week: 2, title: "Week 2 · Joins & Aggregation", subtitle: "Relational modeling & KPIs" },
  { week: 3, title: "Week 3 · CTEs & Window Functions", subtitle: "Analytical pipelines & ranking" },
  { week: 4, title: "Week 4 · Performance & Mastery", subtitle: "Indexes, design & interviews" },
] as const;

export const THIRTY_DAY_MISSION: MissionDay[] = [
  // Week 1
  { day: 1, week: 1, title: "Write Your First SELECT", focus: "Tables, rows, columns & projection", xp: 20, href: "/learn", ctaLabel: "Open Module 1" },
  { day: 2, week: 1, title: "Deduplicate with DISTINCT", focus: "Unique values & column aliases", xp: 20, href: "/top-100", ctaLabel: "Top 100 · SELECT" },
  { day: 3, week: 1, title: "Filter Rows with WHERE", focus: "AND, OR, BETWEEN & IN predicates", xp: 25, href: "/top-100", ctaLabel: "Top 100 · WHERE" },
  { day: 4, week: 1, title: "Enter the NULL Universe", focus: "IS NULL, COALESCE & 3-valued logic", xp: 30, href: "/labs?tab=null-universe", ctaLabel: "Open Lab" },
  { day: 5, week: 1, title: "Sort & Slice Top-N", focus: "ORDER BY, LIMIT & OFFSET", xp: 25, href: "/top-100", ctaLabel: "Top 100 · ORDER BY" },
  { day: 6, week: 1, title: "Pattern Match Strings", focus: "LIKE, ILIKE, LOWER & LENGTH", xp: 25, href: "/playground", ctaLabel: "Try Playground" },
  { day: 7, week: 1, title: "Week 1 Checkpoint Blitz", focus: "3-minute rapid SQL speedrun", xp: 50, href: "/speedrun", ctaLabel: "Start Speedrun" },

  // Week 2
  { day: 8, week: 2, title: "Master INNER vs LEFT JOIN", focus: "Matched keys & unmatched NULLs", xp: 30, href: "/labs?tab=join-playground", ctaLabel: "JOIN Playground" },
  { day: 9, week: 2, title: "Anti-Joins & Missing Records", focus: "LEFT JOIN ... IS NULL vs NOT EXISTS", xp: 35, href: "/top-100", ctaLabel: "Top 100 · JOIN" },
  { day: 10, week: 2, title: "SELF JOIN Relationships", focus: "Managers, employees & mutual links", xp: 35, href: "/challenges", ctaLabel: "Solve Self-Joins" },
  { day: 11, week: 2, title: "Aggregate Buckets Live", focus: "COUNT, SUM, AVG, MIN & MAX", xp: 30, href: "/labs?tab=group-by", ctaLabel: "GROUP BY Lab" },
  { day: 12, week: 2, title: "WHERE vs HAVING Mastery", focus: "Filter rows before vs groups after", xp: 35, href: "/animator", ctaLabel: "Query Animator" },
  { day: 13, week: 2, title: "Multi-Table E-Commerce KPIs", focus: "Revenue, AOV & repeat buyers", xp: 40, href: "/projects", ctaLabel: "Open Projects" },
  { day: 14, week: 2, title: "Week 2 Detective Mystery", focus: "Solve Case 001: The Missing Million", xp: 75, href: "/mystery", ctaLabel: "Mystery Mode" },

  // Week 3
  { day: 15, week: 3, title: "Correlated Subqueries & EXISTS", focus: "Row-by-row lookups & short-circuits", xp: 40, href: "/top-100", ctaLabel: "Top 100 · EXISTS" },
  { day: 16, week: 3, title: "Chain Multi-Step CTEs", focus: "WITH pipelines & clean readability", xp: 40, href: "/labs?tab=cte-flow", ctaLabel: "CTE Flow Lab" },
  { day: 17, week: 3, title: "Window Ranking Trio", focus: "ROW_NUMBER vs RANK vs DENSE_RANK", xp: 45, href: "/labs?tab=window-studio", ctaLabel: "Window Studio" },
  { day: 18, week: 3, title: "Time Travel with LAG & LEAD", focus: "Day-over-day & MoM growth", xp: 45, href: "/top-100", ctaLabel: "Top 100 · OVER ()" },
  { day: 19, week: 3, title: "Running Totals & Moving Avg", focus: "Window frames & rolling sums", xp: 45, href: "/compare", ctaLabel: "Query Compare" },
  { day: 20, week: 3, title: "Date & String Mastery", focus: "DATE_TRUNC, intervals & formatting", xp: 40, href: "/top-100", ctaLabel: "Top 100 · DATE" },
  { day: 21, week: 3, title: "Week 3 Bug Bounty Hunt", focus: "Spot & fix broken production SQL", xp: 75, href: "/bounties", ctaLabel: "Bug Bounties" },

  // Week 4
  { day: 22, week: 4, title: "Seq Scan vs Index Scan", focus: "B-Tree hops & query cost math", xp: 45, href: "/labs?tab=index-viz", ctaLabel: "Index Visualizer" },
  { day: 23, week: 4, title: "Transaction Isolation Lab", focus: "Dirty reads, locks & deadlocks", xp: 50, href: "/labs?tab=transactions", ctaLabel: "TX Timeline" },
  { day: 24, week: 4, title: "Normalize 0NF → 3NF", focus: "Eliminate update & delete anomalies", xp: 45, href: "/labs?tab=normalization", ctaLabel: "Norm Lab" },
  { day: 25, week: 4, title: "Break & Repair Constraints", focus: "PK, FK, UNIQUE & CHECK rules", xp: 40, href: "/labs?tab=constraints", ctaLabel: "Constraint Lab" },
  { day: 26, week: 4, title: "PostgreSQL vs MySQL Dialects", focus: "Side-by-side syntax & gotchas", xp: 45, href: "/learn", ctaLabel: "Dialect Module" },
  { day: 27, week: 4, title: "Design a Fictional Database", focus: "Prompt-to-Schema relational build", xp: 55, href: "/labs?tab=scenario-db", ctaLabel: "Scenario Builder" },
  { day: 28, week: 4, title: "Company Interview Round", focus: "Meta, Google, Stripe & Amazon drills", xp: 60, href: "/interview", ctaLabel: "Interview Bank" },
  { day: 29, week: 4, title: "QueryQuest Studio Autopsy", focus: "Analyze weak spots in Query DNA", xp: 60, href: "/studio", ctaLabel: "Open Studio" },
  { day: 30, week: 4, title: "Final Mock Assessment", focus: "Earn your SQL Architect milestone!", xp: 120, href: "/assessments", ctaLabel: "Take Final Mock" },
];
