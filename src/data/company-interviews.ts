export type InterviewCompany =
  | "Meta"
  | "Google"
  | "Amazon"
  | "Uber"
  | "Stripe"
  | "LinkedIn"
  | "Netflix"
  | "Microsoft"
  | "Spotify"
  | "Robinhood";

export type InterviewDifficulty = "Easy" | "Medium" | "Hard";

export interface CompanyInterviewQuestion {
  id: string;
  slug: string;
  title: string;
  company: InterviewCompany;
  difficulty: InterviewDifficulty;
  topic:
    | "Aggregations"
    | "JOINs"
    | "Anti-Joins"
    | "Window Functions"
    | "CTEs"
    | "Conditional Logic"
    | "Self-Joins";
  datasetSlug:
    | "social_media"
    | "company_hr"
    | "ecommerce"
    | "banking"
    | "food_delivery"
    | "ott_streaming";
  estimatedMinutes: number;
  prompt: string;
  expectedColumns: string[];
  hints: [string, string];
  solutionSqlPg: string;
  solutionSqlMysql: string;
  takeaway: string;
}

export const COMPANY_BADGE_COLORS: Record<
  InterviewCompany,
  { bg: string; border: string; text: string }
> = {
  Meta: { bg: "rgba(59, 130, 246, 0.14)", border: "rgba(59, 130, 246, 0.35)", text: "#60A5FA" },
  Google: { bg: "rgba(34, 197, 94, 0.14)", border: "rgba(34, 197, 94, 0.35)", text: "#4ADE80" },
  Amazon: { bg: "rgba(245, 158, 11, 0.14)", border: "rgba(245, 158, 11, 0.38)", text: "#FBBF24" },
  Uber: { bg: "rgba(148, 163, 184, 0.16)", border: "rgba(148, 163, 184, 0.38)", text: "#E2E8F0" },
  Stripe: { bg: "rgba(139, 92, 246, 0.15)", border: "rgba(139, 92, 246, 0.38)", text: "#C4B5FD" },
  LinkedIn: { bg: "rgba(14, 165, 233, 0.15)", border: "rgba(14, 165, 233, 0.38)", text: "#38BDF8" },
  Netflix: { bg: "rgba(244, 63, 94, 0.14)", border: "rgba(244, 63, 94, 0.38)", text: "#FB7185" },
  Microsoft: { bg: "rgba(20, 184, 166, 0.14)", border: "rgba(20, 184, 166, 0.38)", text: "#2DD4BF" },
  Spotify: { bg: "rgba(16, 185, 129, 0.14)", border: "rgba(16, 185, 129, 0.38)", text: "#34D399" },
  Robinhood: { bg: "rgba(132, 204, 22, 0.14)", border: "rgba(132, 204, 22, 0.38)", text: "#A3E635" },
};

export const COMPANY_INTERVIEW_QUESTIONS: CompanyInterviewQuestion[] = [
  // META
  {
    id: "meta-posts-no-likes",
    slug: "meta-posts-zero-likes",
    title: "Posts With Zero Likes",
    company: "Meta",
    difficulty: "Easy",
    topic: "Anti-Joins",
    datasetSlug: "social_media",
    estimatedMinutes: 5,
    prompt:
      "Return the `id` and `topic` of all posts that have received zero likes, sorted by `id` ascending.",
    expectedColumns: ["id", "topic"],
    hints: [
      "LEFT JOIN `posts` to `likes` on `p.id = l.post_id`.",
      "Filter `WHERE l.post_id IS NULL` to keep only unliked posts.",
    ],
    solutionSqlPg: `SELECT p.id, p.topic\nFROM posts p\nLEFT JOIN likes l ON l.post_id = p.id\nWHERE l.post_id IS NULL\nORDER BY p.id;`,
    solutionSqlMysql: `SELECT p.id, p.topic\nFROM posts p\nLEFT JOIN likes l ON l.post_id = p.id\nWHERE l.post_id IS NULL\nORDER BY p.id;`,
    takeaway:
      "LEFT JOIN + IS NULL (anti-join) is one of the most common Meta warm-up patterns — it also safely handles NULLs unlike NOT IN.",
  },
  {
    id: "meta-mutual-followers",
    slug: "meta-mutual-followers",
    title: "Mutual Follow Pairs",
    company: "Meta",
    difficulty: "Medium",
    topic: "Self-Joins",
    datasetSlug: "social_media",
    estimatedMinutes: 10,
    prompt:
      "Find pairs of users who follow each other. Return `user_a` and `user_b` with `user_a < user_b` so each mutual pair appears once, sorted by `user_a`, `user_b`.",
    expectedColumns: ["user_a", "user_b"],
    hints: [
      "Join `followers f1` to `followers f2` where `f1.follower_id = f2.followee_id AND f1.followee_id = f2.follower_id`.",
      "Add `WHERE f1.follower_id < f1.followee_id` to deduplicate mirrored pairs like (1,2) and (2,1).",
    ],
    solutionSqlPg: `SELECT f1.follower_id AS user_a, f1.followee_id AS user_b\nFROM followers f1\nINNER JOIN followers f2\n  ON f1.follower_id = f2.followee_id\n AND f1.followee_id = f2.follower_id\nWHERE f1.follower_id < f1.followee_id\nORDER BY user_a, user_b;`,
    solutionSqlMysql: `SELECT f1.follower_id AS user_a, f1.followee_id AS user_b\nFROM followers f1\nINNER JOIN followers f2\n  ON f1.follower_id = f2.followee_id\n AND f1.followee_id = f2.follower_id\nWHERE f1.follower_id < f1.followee_id\nORDER BY user_a, user_b;`,
    takeaway:
      "Always use `<` in symmetric self-joins to avoid returning both (A, B) and (B, A).",
  },

  // GOOGLE
  {
    id: "google-second-highest-salary",
    slug: "google-second-highest-salary",
    title: "Second Highest Distinct Salary",
    company: "Google",
    difficulty: "Medium",
    topic: "Window Functions",
    datasetSlug: "company_hr",
    estimatedMinutes: 8,
    prompt:
      "Find the second highest distinct `salary` from `employees`. Return a single column named `second_highest_salary`.",
    expectedColumns: ["second_highest_salary"],
    hints: [
      "Use `DENSE_RANK() OVER (ORDER BY salary DESC)` inside a CTE so ties don't skip rank 2.",
      "Select `DISTINCT salary AS second_highest_salary` where `rnk = 2`.",
    ],
    solutionSqlPg: `WITH ranked AS (\n  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk\n  FROM employees\n)\nSELECT DISTINCT salary AS second_highest_salary\nFROM ranked\nWHERE rnk = 2;`,
    solutionSqlMysql: `WITH ranked AS (\n  SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk\n  FROM employees\n)\nSELECT DISTINCT salary AS second_highest_salary\nFROM ranked\nWHERE rnk = 2;`,
    takeaway:
      "Interviewers love asking how your query handles duplicate top salaries — `DENSE_RANK()` beats `LIMIT 1 OFFSET 1` when ties exist.",
  },
  {
    id: "google-above-dept-avg",
    slug: "google-above-department-average",
    title: "Employees Earning Above Department Average",
    company: "Google",
    difficulty: "Medium",
    topic: "Window Functions",
    datasetSlug: "company_hr",
    estimatedMinutes: 10,
    prompt:
      "Return the `name`, `department_id`, and `salary` of active employees who earn strictly more than the average salary of their own department, sorted by `salary` DESC.",
    expectedColumns: ["name", "department_id", "salary"],
    hints: [
      "Compute `AVG(salary) OVER (PARTITION BY department_id)` inside a CTE.",
      "Filter `WHERE department_id IS NOT NULL AND status = 'active' AND salary > dept_avg`.",
    ],
    solutionSqlPg: `WITH with_avg AS (\n  SELECT name, department_id, salary, status,\n         AVG(salary) OVER (PARTITION BY department_id) AS dept_avg\n  FROM employees\n  WHERE department_id IS NOT NULL\n)\nSELECT name, department_id, salary\nFROM with_avg\nWHERE status = 'active' AND salary > dept_avg\nORDER BY salary DESC;`,
    solutionSqlMysql: `WITH with_avg AS (\n  SELECT name, department_id, salary, status,\n         AVG(salary) OVER (PARTITION BY department_id) AS dept_avg\n  FROM employees\n  WHERE department_id IS NOT NULL\n)\nSELECT name, department_id, salary\nFROM with_avg\nWHERE status = 'active' AND salary > dept_avg\nORDER BY salary DESC;`,
    takeaway:
      "Window averages do a single pass over the partition and stay way cleaner than correlated subqueries.",
  },

  // AMAZON
  {
    id: "amazon-top-products-category",
    slug: "amazon-top-grossing-products",
    title: "Highest-Grossing Product Per Category",
    company: "Amazon",
    difficulty: "Medium",
    topic: "Window Functions",
    datasetSlug: "ecommerce",
    estimatedMinutes: 12,
    prompt:
      "For each product category, find the #1 highest-grossing product based on total `quantity * unit_price` in `order_items`. Return `category`, `product`, and `revenue` (rounded to 2 decimals), sorted by `category`.",
    expectedColumns: ["category", "product", "revenue"],
    hints: [
      "Join `order_items`, `products`, and `categories` and aggregate `SUM(oi.quantity * oi.unit_price)` per category & product.",
      "Apply `DENSE_RANK() OVER (PARTITION BY category ORDER BY revenue DESC)` and filter `rnk = 1`.",
    ],
    solutionSqlPg: `WITH prod_rev AS (\n  SELECT c.name AS category, p.name AS product,\n         ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue,\n         DENSE_RANK() OVER (PARTITION BY c.name ORDER BY SUM(oi.quantity * oi.unit_price) DESC) AS rnk\n  FROM order_items oi\n  INNER JOIN products p ON p.id = oi.product_id\n  INNER JOIN categories c ON c.id = p.category_id\n  GROUP BY c.name, p.name\n)\nSELECT category, product, revenue\nFROM prod_rev\nWHERE rnk = 1\nORDER BY category;`,
    solutionSqlMysql: `WITH prod_rev AS (\n  SELECT c.name AS category, p.name AS product,\n         ROUND(SUM(oi.quantity * oi.unit_price), 2) AS revenue,\n         DENSE_RANK() OVER (PARTITION BY c.name ORDER BY SUM(oi.quantity * oi.unit_price) DESC) AS rnk\n  FROM order_items oi\n  INNER JOIN products p ON p.id = oi.product_id\n  INNER JOIN categories c ON c.id = p.category_id\n  GROUP BY c.name, p.name\n)\nSELECT category, product, revenue\nFROM prod_rev\nWHERE rnk = 1\nORDER BY category;`,
    takeaway:
      "Classic Amazon Top-N-per-group pattern: Aggregate first in a CTE, rank inside PARTITION BY, then filter in the outer SELECT.",
  },
  {
    id: "amazon-repeat-customers",
    slug: "amazon-repeat-buyers",
    title: "Repeat Completed Order Buyers",
    company: "Amazon",
    difficulty: "Easy",
    topic: "Aggregations",
    datasetSlug: "ecommerce",
    estimatedMinutes: 6,
    prompt:
      "Identify customers with 2 or more completed orders. Return `name` and `completed_orders`, sorted by `completed_orders` DESC, `name` ASC.",
    expectedColumns: ["name", "completed_orders"],
    hints: [
      "Filter `WHERE o.status = 'completed'` before grouping by customer.",
      "Use `HAVING COUNT(o.id) >= 2` to keep only repeat buyers.",
    ],
    solutionSqlPg: `SELECT c.name, COUNT(o.id) AS completed_orders\nFROM customers c\nINNER JOIN orders o ON o.customer_id = c.id\nWHERE o.status = 'completed'\nGROUP BY c.id, c.name\nHAVING COUNT(o.id) >= 2\nORDER BY completed_orders DESC, c.name;`,
    solutionSqlMysql: `SELECT c.name, COUNT(o.id) AS completed_orders\nFROM customers c\nINNER JOIN orders o ON o.customer_id = c.id\nWHERE o.status = 'completed'\nGROUP BY c.id, c.name\nHAVING COUNT(o.id) >= 2\nORDER BY completed_orders DESC, c.name;`,
    takeaway:
      "Always include `c.id` in GROUP BY when grouping by customer name so two people sharing the same name never merge.",
  },

  // STRIPE
  {
    id: "stripe-flagged-wire-summary",
    slug: "stripe-flagged-wire-totals",
    title: "Flagged High-Risk Transactions by Channel",
    company: "Stripe",
    difficulty: "Easy",
    topic: "Conditional Logic",
    datasetSlug: "banking",
    estimatedMinutes: 7,
    prompt:
      "For each payment `channel` in `transactions`, calculate `total_txs` and `flagged_txs` using conditional aggregation. Sort by `flagged_txs` DESC, `channel` ASC.",
    expectedColumns: ["channel", "total_txs", "flagged_txs"],
    hints: [
      "Use `SUM(CASE WHEN is_flagged = true THEN 1 ELSE 0 END)` to count flagged transactions.",
      "Group by `channel` and sort by `flagged_txs DESC, channel`.",
    ],
    solutionSqlPg: `SELECT channel,\n       COUNT(*) AS total_txs,\n       SUM(CASE WHEN is_flagged = true THEN 1 ELSE 0 END) AS flagged_txs\nFROM transactions\nGROUP BY channel\nORDER BY flagged_txs DESC, channel;`,
    solutionSqlMysql: `SELECT channel,\n       COUNT(*) AS total_txs,\n       SUM(CASE WHEN is_flagged = true THEN 1 ELSE 0 END) AS flagged_txs\nFROM transactions\nGROUP BY channel\nORDER BY flagged_txs DESC, channel;`,
    takeaway:
      "`SUM(CASE WHEN ... THEN 1 ELSE 0 END)` works cleanly across both PostgreSQL and MySQL for side-by-side KPI metrics.",
  },
  {
    id: "stripe-running-ledger",
    slug: "stripe-running-transaction-total",
    title: "Running Cumulative Transaction Flow",
    company: "Stripe",
    difficulty: "Hard",
    topic: "Window Functions",
    datasetSlug: "banking",
    estimatedMinutes: 14,
    prompt:
      "Compute the running signed balance delta per `account_id` ordered by `tx_date, id` (deposits add `+amount`, withdrawals subtract `-amount`). Return `account_id`, `tx_date`, `signed_amount`, and `running_delta`.",
    expectedColumns: ["account_id", "tx_date", "signed_amount", "running_delta"],
    hints: [
      "First compute `CASE WHEN tx_type = 'deposit' THEN amount ELSE -amount END AS signed_amount`.",
      "Wrap with `SUM(signed_amount) OVER (PARTITION BY account_id ORDER BY tx_date, id)`.",
    ],
    solutionSqlPg: `WITH signed_tx AS (\n  SELECT id, account_id, tx_date,\n         CASE WHEN tx_type = 'deposit' THEN amount ELSE -amount END AS signed_amount\n  FROM transactions\n)\nSELECT account_id, tx_date, signed_amount,\n       SUM(signed_amount) OVER (PARTITION BY account_id ORDER BY tx_date, id) AS running_delta\nFROM signed_tx\nORDER BY account_id, tx_date, id;`,
    solutionSqlMysql: `WITH signed_tx AS (\n  SELECT id, account_id, tx_date,\n         CASE WHEN tx_type = 'deposit' THEN amount ELSE -amount END AS signed_amount\n  FROM transactions\n)\nSELECT account_id, tx_date, signed_amount,\n       SUM(signed_amount) OVER (PARTITION BY account_id ORDER BY tx_date, id) AS running_delta\nFROM signed_tx\nORDER BY account_id, tx_date, id;`,
    takeaway:
      "Always include a unique tie-breaker (`id`) inside `ORDER BY` of running-sum windows so same-day transactions calculate deterministically.",
  },

  // UBER
  {
    id: "uber-restaurant-delivery-avg",
    slug: "uber-avg-delivery-time",
    title: "Fastest Restaurants by Average Delivery Time",
    company: "Uber",
    difficulty: "Easy",
    topic: "JOINs",
    datasetSlug: "food_delivery",
    estimatedMinutes: 6,
    prompt:
      "Find each restaurant's average `delivery_minutes` for completed/delivered orders. Return `restaurant_name` and `avg_minutes` rounded to 1 decimal, ordered fastest first.",
    expectedColumns: ["restaurant_name", "avg_minutes"],
    hints: [
      "Join `restaurants r` and `orders o` on `r.id = o.restaurant_id`.",
      "Use `ROUND(AVG(o.delivery_minutes), 1)` and `ORDER BY avg_minutes ASC`.",
    ],
    solutionSqlPg: `SELECT r.name AS restaurant_name,\n       ROUND(AVG(o.delivery_minutes), 1) AS avg_minutes\nFROM restaurants r\nINNER JOIN orders o ON o.restaurant_id = r.id\nGROUP BY r.id, r.name\nORDER BY avg_minutes ASC, r.name;`,
    solutionSqlMysql: `SELECT r.name AS restaurant_name,\n       ROUND(AVG(o.delivery_minutes), 1) AS avg_minutes\nFROM restaurants r\nINNER JOIN orders o ON o.restaurant_id = r.id\nGROUP BY r.id, r.name\nORDER BY avg_minutes ASC, r.name;`,
    takeaway:
      "Uber & DoorDash screens frequently pair operational JOINs with rounded SLA latency metrics.",
  },
  {
    id: "uber-user-second-order",
    slug: "uber-user-second-order",
    title: "Each User's Second Order",
    company: "Uber",
    difficulty: "Medium",
    topic: "Window Functions",
    datasetSlug: "food_delivery",
    estimatedMinutes: 9,
    prompt:
      "Retrieve the second chronological order placed by each user. Return `user_id`, `order_date`, and `total_amount`, sorted by `user_id`.",
    expectedColumns: ["user_id", "order_date", "total_amount"],
    hints: [
      "Number each user's orders chronologically using `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date, id)`.",
      "Keep only rows where `order_num = 2`.",
    ],
    solutionSqlPg: `WITH seq AS (\n  SELECT user_id, order_date, total_amount,\n         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date, id) AS order_num\n  FROM orders\n)\nSELECT user_id, order_date, total_amount\nFROM seq\nWHERE order_num = 2\nORDER BY user_id;`,
    solutionSqlMysql: `WITH seq AS (\n  SELECT user_id, order_date, total_amount,\n         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date, id) AS order_num\n  FROM orders\n)\nSELECT user_id, order_date, total_amount\nFROM seq\nWHERE order_num = 2\nORDER BY user_id;`,
    takeaway:
      "Uber's classic 'Nth transaction per user' problem is cleanly solved with `ROW_NUMBER()` + tie-breaker `id`.",
  },

  // LINKEDIN
  {
    id: "linkedin-earns-more-than-manager",
    slug: "linkedin-earn-more-than-manager",
    title: "Employees Earning More Than Their Manager",
    company: "LinkedIn",
    difficulty: "Medium",
    topic: "Self-Joins",
    datasetSlug: "company_hr",
    estimatedMinutes: 8,
    prompt:
      "Return the `employee_name`, `employee_salary`, and `manager_salary` for employees whose salary exceeds their direct manager's salary.",
    expectedColumns: ["employee_name", "employee_salary", "manager_salary"],
    hints: [
      "Self-join `employees e` to `employees m` on `e.manager_id = m.id`.",
      "Filter `WHERE e.salary > m.salary`.",
    ],
    solutionSqlPg: `SELECT e.name AS employee_name,\n       e.salary AS employee_salary,\n       m.salary AS manager_salary\nFROM employees e\nINNER JOIN employees m ON e.manager_id = m.id\nWHERE e.salary > m.salary\nORDER BY e.name;`,
    solutionSqlMysql: `SELECT e.name AS employee_name,\n       e.salary AS employee_salary,\n       m.salary AS manager_salary\nFROM employees e\nINNER JOIN employees m ON e.manager_id = m.id\nWHERE e.salary > m.salary\nORDER BY e.name;`,
    takeaway:
      "Hierarchical self-joins are tested across LinkedIn, Google, and Amazon loops alike.",
  },
  {
    id: "linkedin-empty-departments",
    slug: "linkedin-departments-without-employees",
    title: "Departments With Zero Employees",
    company: "LinkedIn",
    difficulty: "Easy",
    topic: "Anti-Joins",
    datasetSlug: "company_hr",
    estimatedMinutes: 5,
    prompt:
      "Find any department in `departments` that currently has no employees assigned. Return `id` and `name`.",
    expectedColumns: ["id", "name"],
    hints: [
      "LEFT JOIN `departments d` to `employees e` on `e.department_id = d.id`.",
      "Filter `WHERE e.id IS NULL`.",
    ],
    solutionSqlPg: `SELECT d.id, d.name\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.id\nWHERE e.id IS NULL\nORDER BY d.id;`,
    solutionSqlMysql: `SELECT d.id, d.name\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.id\nWHERE e.id IS NULL\nORDER BY d.id;`,
    takeaway:
      "Notice Research (`id = 6`) has zero employees — LEFT JOIN catches missing relationships immediately.",
  },

  // NETFLIX
  {
    id: "netflix-most-watched-movies",
    slug: "netflix-top-watched-movies",
    title: "Most Watched Movies by Total Minutes",
    company: "Netflix",
    difficulty: "Easy",
    topic: "Aggregations",
    datasetSlug: "ott_streaming",
    estimatedMinutes: 6,
    prompt:
      "Rank the top 3 movies by total `minutes_watched` across `watch_history`. Return `title` and `total_minutes` sorted highest first.",
    expectedColumns: ["title", "total_minutes"],
    hints: [
      "Join `movies m` with `watch_history w` on `m.id = w.movie_id`.",
      "Sum `w.minutes_watched`, sort DESC, and apply `LIMIT 3`.",
    ],
    solutionSqlPg: `SELECT m.title, SUM(w.minutes_watched) AS total_minutes\nFROM movies m\nINNER JOIN watch_history w ON w.movie_id = m.id\nGROUP BY m.id, m.title\nORDER BY total_minutes DESC\nLIMIT 3;`,
    solutionSqlMysql: `SELECT m.title, SUM(w.minutes_watched) AS total_minutes\nFROM movies m\nINNER JOIN watch_history w ON w.movie_id = m.id\nGROUP BY m.id, m.title\nORDER BY total_minutes DESC\nLIMIT 3;`,
    takeaway:
      "Clean GROUP BY + SUM + LIMIT 3 powers content popularity carousels.",
  },

  // MICROSOFT
  {
    id: "microsoft-power-creators",
    slug: "microsoft-top-posting-users",
    title: "Top Creators by Total Views",
    company: "Microsoft",
    difficulty: "Easy",
    topic: "Aggregations",
    datasetSlug: "social_media",
    estimatedMinutes: 6,
    prompt:
      "Find the top 3 users by total `views_count` across all their posts. Return `handle` and `total_views`, sorted highest first.",
    expectedColumns: ["handle", "total_views"],
    hints: [
      "Join `users u` and `posts p` on `u.id = p.user_id`.",
      "Group by `u.id, u.handle`, sum `p.views_count`, sort DESC, `LIMIT 3`.",
    ],
    solutionSqlPg: `SELECT u.handle, SUM(p.views_count) AS total_views\nFROM users u\nINNER JOIN posts p ON p.user_id = u.id\nGROUP BY u.id, u.handle\nORDER BY total_views DESC\nLIMIT 3;`,
    solutionSqlMysql: `SELECT u.handle, SUM(p.views_count) AS total_views\nFROM users u\nINNER JOIN posts p ON p.user_id = u.id\nGROUP BY u.id, u.handle\nORDER BY total_views DESC\nLIMIT 3;`,
    takeaway:
      "Teams/Power-User questions boil down to clean aggregation + sorting + LIMIT.",
  },

  // SPOTIFY
  {
    id: "spotify-genre-ranking",
    slug: "spotify-top-genres-rank",
    title: "Genre Popularity Ranking",
    company: "Spotify",
    difficulty: "Medium",
    topic: "CTEs",
    datasetSlug: "ott_streaming",
    estimatedMinutes: 9,
    prompt:
      "Rank streaming genres by total `minutes_watched` using `DENSE_RANK()`. Return `genre_name`, `total_minutes`, and `genre_rank`, sorted by `genre_rank`.",
    expectedColumns: ["genre_name", "total_minutes", "genre_rank"],
    hints: [
      "Join `genres`, `movies`, and `watch_history` and aggregate `SUM(minutes_watched)` per genre.",
      "Apply `DENSE_RANK() OVER (ORDER BY SUM(minutes_watched) DESC)`.",
    ],
    solutionSqlPg: `SELECT g.name AS genre_name,\n       SUM(w.minutes_watched) AS total_minutes,\n       DENSE_RANK() OVER (ORDER BY SUM(w.minutes_watched) DESC) AS genre_rank\nFROM genres g\nINNER JOIN movies m ON m.genre_id = g.id\nINNER JOIN watch_history w ON w.movie_id = m.id\nGROUP BY g.id, g.name\nORDER BY genre_rank, genre_name;`,
    solutionSqlMysql: `SELECT g.name AS genre_name,\n       SUM(w.minutes_watched) AS total_minutes,\n       DENSE_RANK() OVER (ORDER BY SUM(w.minutes_watched) DESC) AS genre_rank\nFROM genres g\nINNER JOIN movies m ON m.genre_id = g.id\nINNER JOIN watch_history w ON w.movie_id = m.id\nGROUP BY g.id, g.name\nORDER BY genre_rank, genre_name;`,
    takeaway:
      "Window functions can rank directly over grouped aggregates in the same SELECT — no subquery required!",
  },

  // ROBINHOOD
  {
    id: "robinhood-balance-by-city",
    slug: "robinhood-city-account-balances",
    title: "Total Active Balances by Branch City",
    company: "Robinhood",
    difficulty: "Easy",
    topic: "JOINs",
    datasetSlug: "banking",
    estimatedMinutes: 6,
    prompt:
      "Calculate total `balance` of active accounts per branch `city`. Return `city` and `total_balance`, sorted highest first.",
    expectedColumns: ["city", "total_balance"],
    hints: [
      "Join `branches` → `customers` → `accounts`.",
      "Filter `WHERE a.status = 'active'` and group by `b.city`.",
    ],
    solutionSqlPg: `SELECT b.city, SUM(a.balance) AS total_balance\nFROM branches b\nINNER JOIN customers c ON c.branch_id = b.id\nINNER JOIN accounts a ON a.customer_id = c.id\nWHERE a.status = 'active'\nGROUP BY b.city\nORDER BY total_balance DESC;`,
    solutionSqlMysql: `SELECT b.city, SUM(a.balance) AS total_balance\nFROM branches b\nINNER JOIN customers c ON c.branch_id = b.id\nINNER JOIN accounts a ON a.customer_id = c.id\nWHERE a.status = 'active'\nGROUP BY b.city\nORDER BY total_balance DESC;`,
    takeaway:
      "Multi-hop 3-table INNER JOINs grouped by a dimension table column are classic fintech phone-screen staples.",
  },
  {
    id: "robinhood-high-balance-tiers",
    slug: "robinhood-customer-portfolio-tiers",
    title: "Classify Customers by Portfolio Balance",
    company: "Robinhood",
    difficulty: "Hard",
    topic: "Conditional Logic",
    datasetSlug: "banking",
    estimatedMinutes: 12,
    prompt:
      "Sum total balance per customer across all their accounts, then classify them as `'Whale'` (>= 200000), `'Growth'` (>= 50000), or `'Retail'` (< 50000). Return `name`, `total_balance`, and `portfolio_tier`, ordered by `total_balance` DESC.",
    expectedColumns: ["name", "total_balance", "portfolio_tier"],
    hints: [
      "Aggregate `SUM(a.balance)` per customer in a CTE first.",
      "Apply `CASE WHEN` on the summed `total_balance` in the outer query.",
    ],
    solutionSqlPg: `WITH totals AS (\n  SELECT c.id, c.name, SUM(a.balance) AS total_balance\n  FROM customers c\n  INNER JOIN accounts a ON a.customer_id = c.id\n  GROUP BY c.id, c.name\n)\nSELECT name, total_balance,\n       CASE\n         WHEN total_balance >= 200000 THEN 'Whale'\n         WHEN total_balance >= 50000 THEN 'Growth'\n         ELSE 'Retail'\n       END AS portfolio_tier\nFROM totals\nORDER BY total_balance DESC;`,
    solutionSqlMysql: `WITH totals AS (\n  SELECT c.id, c.name, SUM(a.balance) AS total_balance\n  FROM customers c\n  INNER JOIN accounts a ON a.customer_id = c.id\n  GROUP BY c.id, c.name\n)\nSELECT name, total_balance,\n       CASE\n         WHEN total_balance >= 200000 THEN 'Whale'\n         WHEN total_balance >= 50000 THEN 'Growth'\n         ELSE 'Retail'\n       END AS portfolio_tier\nFROM totals\nORDER BY total_balance DESC;`,
    takeaway:
      "Separating aggregation (CTE) from segmentation (`CASE WHEN`) keeps analytical SQL readable and bug-free.",
  },
];

export const ALL_INTERVIEW_COMPANIES: InterviewCompany[] = [
  "Meta",
  "Google",
  "Amazon",
  "Uber",
  "Stripe",
  "LinkedIn",
  "Netflix",
  "Microsoft",
  "Spotify",
  "Robinhood",
];
