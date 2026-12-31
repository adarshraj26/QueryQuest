import { GlazeLandingClient } from "@/components/landing/GlazeLandingClient";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

const QUESTION_FORMATS = [
  {
    code: "A",
    title: "Write SQL",
    desc: "Author queries from scratch and validate against visible and hidden edge-case test datasets.",
  },
  {
    code: "B",
    title: "Predict Output",
    desc: "Trace JOIN, NULL, and GROUP BY behavior mentally before executing to sharpen SQL intuition.",
  },
  {
    code: "C",
    title: "Debug Broken SQL",
    desc: "Diagnose subtle bugs in grouping, join cardinality, NULL filters, and dialect incompatibilities.",
  },
  {
    code: "D",
    title: "Multiple Choice",
    desc: "Rapid conceptual checks covering query plans, window frames, constraints, and indexing.",
  },
  {
    code: "E",
    title: "Complete the Query",
    desc: "Fill missing SQL clauses in realistic multi-table analytical queries.",
  },
  {
    code: "F",
    title: "Business Cases",
    desc: "Solve open-ended stakeholder requests across retention, MRR, fraud, and funnel metrics.",
  },
];

const DATASETS = [
  {
    name: "E-Commerce Analytics",
    tables: "customers, products, categories, orders, order_items, payments, reviews",
    focus: "Revenue growth, repeat buyers, AOV, category performance",
  },
  {
    name: "Banking & Fraud",
    tables: "customers, accounts, transactions, loans, branches",
    focus: "Suspicious transfers, rolling balances, inactive accounts",
  },
  {
    name: "Food Delivery Ops",
    tables: "users, restaurants, orders, order_items, delivery_partners, ratings",
    focus: "Delivery SLAs, cohort retention, courier rankings",
  },
  {
    name: "HR & Compensation",
    tables: "employees, departments, salaries, attendance, performance_reviews",
    focus: "Department benchmarks, attrition, salary bands",
  },
  {
    name: "Social Network Graph",
    tables: "users, posts, comments, likes, followers",
    focus: "Mutual follows, engagement rates, trending posts",
  },
  {
    name: "OTT Streaming Platform",
    tables: "users, movies, genres, watch_history, subscriptions, payments",
    focus: "MRR, churn detection, watch time & genre affinity",
  },
];

const FAQS = [
  {
    q: "How does QueryQuest execute both PostgreSQL and MySQL queries?",
    a: "PostgreSQL executes directly in an isolated WebAssembly Postgres engine (PGlite) in your browser and isolated Node evaluation sandboxes. MySQL 8.0+ queries run against a dedicated, isolated MySQL 8.0 sandbox server—never simulated on SQLite or Postgres.",
  },
  {
    q: "Do I need an account to try lessons or the SQL playground?",
    a: "No. Visitors can explore sample lessons, the Visual SQL Execution Animator, and the interactive Playground right away. Signing in unlocks persistent progress, XP, streaks, achievements, detective case journals, and private saved queries.",
  },
  {
    q: "How are SQL challenges validated?",
    a: "Submissions are never graded by comparing SQL text strings. Our evaluator runs your query against visible and hidden test datasets, checking column names, normalized data types, NULL handling, duplicate rows, and ordering where required.",
  },
  {
    q: "Is QueryQuest suitable for data analyst and backend engineering interviews?",
    a: "Yes. Beyond 9 structured curriculum modules (including PostgreSQL vs MySQL dialects), QueryQuest provides timed interview rounds, alternative query comparisons (e.g., JOIN vs EXISTS, RANK vs DENSE_RANK), and an automated SQL mistake tracker.",
  },
];

export default async function LandingPage() {
  const session = await auth();

  return (
    <GlazeLandingClient
      isSignedIn={Boolean(session?.user)}
      questionFormats={QUESTION_FORMATS}
      datasets={DATASETS}
      faqs={FAQS}
    />
  );
}
