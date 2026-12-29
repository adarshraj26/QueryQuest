export const LESSON_GUIDES_5_TO_9: Record<string, string> = {
  "over-clause": `### Window Functions & \`OVER()\`: Keep Every Row!
With normal \`GROUP BY\`, 20 employee rows get squished into 1 summary row—so you lose individual names! A **window function** with **\`OVER()\`** lets every employee row peek at the big picture *without collapsing rows*:

\`\`\`text
Normal AVG(salary):   20 employees  --->  1 row  ($112,500)
AVG(salary) OVER ():  20 employees  --->  20 rows (each employee + $112,500 beside them!)
\`\`\`

### Cool Use Cases
- Show how far above/below company average each person earns (\`salary - AVG(salary) OVER ()\`).
- Compute percentage share of total company revenue on every single invoice row!

> **Golden Rule:** Empty \`OVER ()\` means *"treat all rows surviving \`WHERE\` / \`GROUP BY\` as one big window"*!`,

  "partition-by": `### \`PARTITION BY\`: Independent Windows Per Group
Think of **\`PARTITION BY\`** as giving each department its own private mini-spreadsheet—still **without squishing rows** like \`GROUP BY\` does!

### Fun School Report Card Example
Suppose Alice is in **Engineering** (dept avg $140k) and Bob is in **Support** (dept avg $75k):
- \`AVG(salary) OVER (PARTITION BY department_id)\` compares Alice *only* against Engineering peers, and Bob *only* against Support peers—while keeping both Alice's and Bob's full rows!

### \`GROUP BY\` vs \`PARTITION BY\` Cheat Sheet
- **\`GROUP BY\`**: Collapses 10 rows into **1 group row**.
- **\`OVER (PARTITION BY ...)\`**: Keeps all **10 rows**, stamping the group's stat onto each row!`,

  "order-by-windows": `### \`ORDER BY\` Inside \`OVER (...)\`: Sequence & Cumulative Magic
Adding **\`ORDER BY\`** inside \`OVER (...)\` does two huge things:
1. Tells \`ROW_NUMBER()\`, \`RANK()\`, \`LAG()\`, and \`LEAD()\` **which direction** comes next (e.g., oldest -> newest, or highest salary -> lowest).
2. Changes \`SUM()\` / \`AVG()\` into a **running calculation** from the top of the partition down to the current row!

### Watch Out for Tie Dates!
By default, \`ORDER BY order_date\` uses \`RANGE\` framing—meaning two orders on the *same* date jump the running total together! Add a unique tie-breaker like \`ORDER BY order_date, id\` (or explicit \`ROWS BETWEEN ...\`) for crisp step-by-step totals.`,

  "row-number": `### \`ROW_NUMBER()\`: Strict \`1, 2, 3\` Numbering (Zero Ties!)
Imagine handing out numbered raffle tickets to people standing in line sorted by salary. Even if two people earn the exact same \`$150,000\`, one gets **#1** and the next gets **#2**!

### Two Favorite Real-World Patterns
- **Top-N Per Category**: Wrap \`ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC, id ASC)\` in a CTE and filter \`WHERE rn <= 3\`.
- **Deduplicating Messy Logs**: Pick \`rn = 1\` ordered by \`created_at DESC\` to keep only each user's *latest* record!

> **Pro Tip:** Always add a deterministic tie-breaker (like \`id ASC\`) inside \`ORDER BY\` so ties pick the same winner every run!`,

  "rank-function": `### \`RANK()\`: Olympic Podium Ranking (\`1, 1, 3\`)
Picture the Olympics: two sprinters tie for Gold (**1st place**). Nobody gets Silver—the next fastest person gets Bronze (**3rd place**)! That's **\`RANK()\`**:

\`\`\`text
Scores: [100, 100, 90, 80]
RANK():    1,   1,  3,  4   <-- Skips 2!
\`\`\`

### When to Use \`RANK()\` vs \`ROW_NUMBER()\`
Use \`RANK()\` whenever tied winners genuinely deserve the same rank, and downstream spots shift down by how many people tied ahead of them!`,

  "dense-rank": `### \`DENSE_RANK()\`: Gap-Free Ranking (\`1, 1, 2\`)
Unlike Olympic \`RANK()\` (\`1, 1, 3\`), **\`DENSE_RANK()\`** **never skips a number** after ties!
\`\`\`text
Scores:       [100, 100, 90, 80]
DENSE_RANK():    1,   1,  2,  3   <-- No gaps!
\`\`\`

### Why Interviews Love \`DENSE_RANK()\`
Ask *"Find the 2nd highest distinct salary"* when two VPs both earn \`$185,000\`:
- \`ROW_NUMBER()\` gives \`1\` and \`2\` -> wrongly picks the 2nd VP!
- \`RANK()\` gives \`1, 1, 3\` -> there IS no rank 2!
- **\`DENSE_RANK()\`** gives \`1, 1, 2\` -> \`WHERE dr = 2\` nails it every single time!`,

  "lag-function": `### \`LAG()\`: Peek Backward at the Previous Row!
Normally SQL only sees *one* row at a time. **\`LAG(col, offset, default)\`** lets the current row look over its shoulder at the **previous** row in the partition—zero self-joins needed!

### Everyday Analytics Superpower
- **Month-over-Month Growth**: Compare \`this_month_rev\` with \`LAG(rev) OVER (ORDER BY month)\`.
- **First Row Behavior**: Since row #1 has nothing before it, \`LAG(rev)\` returns \`NULL\` (or pass a 3rd argument like \`LAG(rev, 1, 0)\` to default to \`0\`!).

> **Memory Trick:** **L**AG = **L**ook back (like internet lag falling behind!).`,

  "lead-function": `### \`LEAD()\`: Peek Ahead at the Next Row!
**\`LEAD(col, offset, default)\`** is \`LAG()\`'s twin—it looks **forward** to the *next* row in the ordered partition!

### Awesome Use Cases
- **Days Until Next Order**: \`LEAD(order_date) OVER (PARTITION BY customer_id ORDER BY order_date) - order_date\`.
- **Session Durations & Churn**: If \`LEAD(login_date)\` is \`NULL\`, that row was the user's *very last* activity!

> **Interview Tip:** Solving *"Consecutive Login Streaks"* often pairs \`LAG\`/\`LEAD\` or \`work_date - ROW_NUMBER()\` inside a clean CTE!`,

  "running-totals": `### Exact Running Totals With \`ROWS BETWEEN\`
Ever look at a bank statement showing a running balance after every deposit and withdrawal? That's a **cumulative window sum**!

### Why \`ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\` Matters
If two transactions happen on the *exact same date*, omitting \`ROWS BETWEEN\` lets default \`RANGE\` framing add both amounts together on both rows! Adding **\`ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\`** forces SQL to accumulate strictly row by row.

> **Read It Like English:** *"Sum from the very first row of this partition (\`UNBOUNDED PRECEDING\`) up to me (\`CURRENT ROW\`)."*`,

  "moving-averages": `### Smoothing Spikes With Moving Averages
Daily sales jump wildly—quiet Tuesdays, huge Saturdays. A **3-day moving average** averages today plus the previous 2 days so trends become smooth and easy to read!

### Sliding Window Frame Syntax
\`AVG(total_amount) OVER (ORDER BY order_date, id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)\`
- Row 1 averages 1 row; Row 2 averages 2 rows; Row 3+ always averages a sliding **3-row window**!

> **Bonus:** You can even center a window (\`ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING\`) to look 1 row behind *and* 1 row ahead!`,

  "string-functions": `### Cleaning & Splitting Messy Text
Real user data is messy—mixed uppercase emails (\`"Alice@ACME.io "\`), extra spaces, or full names needing splitting. SQL gives you built-in text scissors:
- **Normalize case & spaces**: \`LOWER(TRIM(email))\`
- **Concatenation**: PostgreSQL uses **\`||\`** (\`first || ' ' || last\`), whereas default MySQL uses **\`CONCAT(first, ' ', last)\`** (\`||\` in MySQL is logical OR!!).
- **Extract email domain**: PostgreSQL uses \`SPLIT_PART(email, '@', 2)\`; MySQL uses \`SUBSTRING_INDEX(email, '@', -1)\`.

> **Dialect Gotcha:** Always use \`CONCAT()\` if writing MySQL queries—\`'a' || 'b'\` evaluates to \`0\` in standard MySQL!`,

  "date-time-functions": `### Working With Dates, Months & Intervals
Every analytics dashboard groups metrics by week, month, or quarter—and date syntax is one of the biggest **PostgreSQL vs MySQL** differences:

- **Format as \`'YYYY-MM'\`**:
  - PostgreSQL: \`TO_CHAR(order_date, 'YYYY-MM')\` or \`DATE_TRUNC('month', order_date)\`
  - MySQL: \`DATE_FORMAT(order_date, '%Y-%m')\`
- **Days between two dates**:
  - PostgreSQL: Subtract directly (\`date2 - date1\`)!
  - MySQL: \`DATEDIFF(date2, date1)\` (don't subtract dates in MySQL—it concatenates digits as numbers!).

> **Pro Tip:** Use ISO format \`'YYYY-MM-DD'\` in \`WHERE\` filters—it works everywhere and keeps index scans fast!`,

  "numeric-functions": `### Rounding & Avoiding Integer Division Traps
Need averages rounded cleanly to 2 decimal places (\`$142.86\`)? Use \`ROUND(val, 2)\`, \`CEIL(val)\` (round up), or \`FLOOR(val)\` (round down).

### The Famous PostgreSQL Integer Division Gotcha!
- In **PostgreSQL**: \`5 / 2\` returns **\`2\`** (drops the remainder because both are integers!). Multiply by \`1.0\` or cast \`5::numeric / 2\` to get \`2.5\`!
- Also in PostgreSQL: \`ROUND(x, 2)\` requires \`x\` to be \`NUMERIC\` (\`ROUND(AVG(salary)::numeric, 2)\`), not floating-point \`double precision\`!

> **MySQL Note:** MySQL \`5 / 2\` automatically returns \`2.5000\`!`,

  "conditional-expressions": `### Bulletproof Fallbacks: \`COALESCE\` and \`NULLIF\`
Two tiny functions save queries from crashing in production:

1. **\`COALESCE(a, b, c)\`**: Returns the **first non-NULL** value from left to right (e.g., \`COALESCE(nickname, first_name, 'Guest')\`). Standard SQL—works in both PG and MySQL!
2. **\`NULLIF(x, y)\`**: Returns \`NULL\` if \`x = y\`, otherwise returns \`x\`.
   - **Division-by-zero shield**: \`revenue / NULLIF(orders_cnt, 0)\` turns \`0\` into \`NULL\` so SQL returns \`NULL\` safely instead of crashing the whole report!

> **Tip:** Prefer \`COALESCE\` over MySQL's \`IFNULL\` when writing cross-database SQL.`,

  "type-conversion": `### Converting Types Safely With \`CAST\` and \`::\`
Sometimes a date arrives as text (\`'2026-01-15'\`) or you want an integer dollar amount:
- **Portable SQL (Works Everywhere)**: \`CAST(expr AS type)\`
- **PostgreSQL Shorthand**: \`expr::type\` (super concise, e.g., \`'2026-01-15'::date\`, \`salary::numeric\`).

### MySQL \`CAST\` Type Quirk!
In PostgreSQL you write \`CAST(x AS INTEGER)\`; in **MySQL \`CAST\`** you write \`CAST(x AS SIGNED)\` or \`CAST(x AS UNSIGNED)\` (not \`INT\`)!`,

  "create-table": `### Designing Tables With \`CREATE TABLE\`
Think of \`CREATE TABLE\` as drawing the blueprint before building a house: every column gets a **name**, a **data type** (\`INT\`, \`VARCHAR\`, \`NUMERIC\`, \`DATE\`), and optional rules:
- **\`PRIMARY KEY\`**: Unique ID for every row.
- **\`NOT NULL\`**: Rejects empty/missing entries.
- **\`DEFAULT\`**: Auto-fills a value if omitted (like \`CURRENT_TIMESTAMP\`).

### Auto-Increment IDs Across Engines
- **PostgreSQL**: \`SERIAL\` or modern \`GENERATED ALWAYS AS IDENTITY\`.
- **MySQL**: \`INT AUTO_INCREMENT\`.

> **Sandbox Tip:** Experiment freely—you can always click **Replay** or **Reset DB** to restore initial tables cleanly!`,

  "insert-data": `### Adding Rows Safely With \`INSERT\`
\`INSERT INTO table (col1, col2) VALUES (val1, val2);\` adds new records.

### Always Name Your Columns!
Compare:
- Risky: \`INSERT INTO users VALUES (1, 'Alex', 'alex@x.io');\` (breaks if anyone adds a new column later!)
- Safe: \`INSERT INTO users (name, email) VALUES ('Alex', 'alex@x.io');\` (clear, future-proof, and lets auto-IDs + defaults fill automatically!).

> **Speed Tip:** Insert 100 rows in **one** multi-row \`VALUES (...), (...), (...)\` statement instead of 100 separate round trips!`,

  "update-data": `### Modifying Rows Without Disaster (\`UPDATE\`)
Every developer eventually hears the horror story of running \`UPDATE employees SET salary = 0;\` without a \`WHERE\` clause!

### The 2-Step Pro Safety Habit
1. **Preview first**: Run \`SELECT * FROM employees WHERE status = 'intern';\` to double-check which rows match.
2. **Swap to \`UPDATE\`**:
   \`UPDATE employees SET salary = 60000 WHERE status = 'intern';\`

> **PostgreSQL Bonus:** Add \`RETURNING *\` at the end of an \`UPDATE\` in PostgreSQL to immediately inspect every modified row!`,

  "delete-data": `### Removing Rows Cleanly With \`DELETE\`
**\`DELETE FROM table WHERE condition;\`** removes matching rows one by one while checking foreign keys and allowing \`ROLLBACK\` inside a transaction!

### \`DELETE\` vs \`TRUNCATE\` vs \`DROP\`
- **\`DELETE WHERE ...\`**: Removes specific rows (can be rolled back).
- **\`TRUNCATE TABLE\`**: Empties *every* row in a flash, keeps table structure.
- **\`DROP TABLE\`**: Destroys the entire table structure + data completely!

> **Golden Rule:** Never run \`DELETE FROM table;\` without a \`WHERE\` clause unless you genuinely mean to wipe the entire table!`,

  "alter-table": `### Evolving Live Tables With \`ALTER TABLE\`
Your app grows—suddenly every user needs a \`timezone\` column, and you can't just delete and recreate a table holding 10 million users! **\`ALTER TABLE\`** edits the schema in place:
- \`ADD COLUMN owner_team VARCHAR(50) DEFAULT 'platform'\`
- \`RENAME COLUMN old_name TO new_name\`
- \`DROP COLUMN unused_col\`

> **Production Warning:** Adding a new column without a \`DEFAULT\` (or nullable) works fast, whereas rewriting huge tables on busy databases needs care to avoid locking traffic!`,

  "constraints": `### Guardrails Inside Your Database: Constraints
Even if a buggy frontend sends \`discount_pct = 500\` or negative stock, database **constraints** act like unbreakable bouncers right at storage level:
- **\`NOT NULL\`**: Forbids missing values.
- **\`UNIQUE\`**: Stops duplicate emails or slugs (even during simultaneous signups!).
- **\`CHECK (...)\`**: Enforces custom math/business rules like \`CHECK (discount_pct BETWEEN 1 AND 90)\` (supported natively in PostgreSQL and MySQL 8.0.16+!).
- **\`FOREIGN KEY\`**: Blocks references to nonexistent IDs.`,

  "indexes-intro": `### Indexes: Like a Book's Alphabetical Index!
Imagine finding *"Window Functions"* inside a 900-page textbook:
- **Without an index**: Flip page 1, 2, 3... all 900 pages (**Sequential Scan** — slow!).
- **With an index**: Jump to *"W"* at the back, see *"Page 412"*, flip straight there (**Index Scan** — blazing fast!).

### The Write Trade-Off
Indexes speed up \`SELECT\` and \`WHERE\` dramatically—but every \`INSERT\`, \`UPDATE\`, or \`DELETE\` must *also* update the book's back index! So index columns you actually filter, join, or sort on—don't blindly index every column.`,

  "transactions": `### Transactions & ACID: All-or-Nothing Safety
Imagine transferring **\$500** from Alice's bank account to Bob's:
1. Deduct \$500 from Alice.
2. *(Power goes out right here?!)*
3. Add \$500 to Bob.

Without a **transaction**, Alice loses \$500 into thin air! Wrapping both updates inside a transaction (\`BEGIN\` ... \`COMMIT\`) guarantees **ACID** safety: either **both** steps succeed permanently, or **neither** happens!`,

  "commit-and-rollback": `### \`COMMIT\` (Save) vs \`ROLLBACK\` (Undo!)
Inside a transaction, think of changes as sitting in an uncommitted "draft" buffer:
- **\`BEGIN\`** (PostgreSQL) or **\`START TRANSACTION\`** (MySQL): Starts the draft session.
- **\`ROLLBACK\`**: Throws away every insert/update/delete since \`BEGIN\`—instant database time machine!
- **\`COMMIT\`**: Makes all changes permanent and visible to other users!

> **Great Habit:** When fixing data manually in production, wrap your work in \`BEGIN;\`, check affected rows with \`SELECT\`, and only run \`COMMIT;\` once verified!`,

  "query-execution-plans": `### How Databases Turn SQL Into Action
When you submit SQL, it travels through 4 phases before returning rows:
1. **Parser**: Checks spelling, keywords, and quotes.
2. **Analyzer / Binder**: Checks that tables and columns actually exist.
3. **Planner / Optimizer**: Compares dozens of routes (*"Scan whole table? Use index? Hash join or Nested loop?"*) and picks the lowest-cost plan!
4. **Executor**: Reads pages, filters, joins, sorts, and streams rows back.

> **Key Takeaway:** SQL describes the destination; the **Query Planner** chooses the highway!`,

  "index-optimization": `### Index Optimization & The Leftmost Prefix Rule
Think of a composite index on \`(department_id, salary)\` like a phone book sorted by **Last Name, then First Name**:
- Looking up \`department_id = 1\`? **Super fast!**
- Looking up \`department_id = 1 AND salary > 120000\`? **Super fast!**
- Looking up *only* \`salary > 120000\` (skipping \`department_id\`)? **Cannot jump straight in!** That's like searching a phone book by *first name only*!

### Avoid Wrapping Indexed Columns in Functions
\`WHERE EXTRACT(YEAR FROM hire_date) = 2025\` breaks normal indexes! Rewrite as a clean range: \`WHERE hire_date >= '2025-01-01' AND hire_date < '2026-01-01'\` (**SARGable**!).`,

  "explain-statement": `### Reading \`EXPLAIN\` (Seeing the Planner's Blueprint)
Prefix any query with **\`EXPLAIN\`** to peek inside the engine's brain *without* waiting for heavy side effects:
- **PostgreSQL \`Seq Scan\` / MySQL \`type = ALL\`**: Reading every single row on disk (watch out on big tables!).
- **\`Index Scan\` / \`Index Only Scan\`**: Jumping straight to matching rows!
- **Join Strategies**: **Hash Join** (great for large unsorted sets), **Nested Loop** (great for tiny outer + indexed inner), **Merge Join** (great for pre-sorted keys).`,

  "explain-analyze": `### \`EXPLAIN\` vs \`EXPLAIN ANALYZE\` (Estimates vs Reality!)
- Plain **\`EXPLAIN\`** shows the optimizer's *guess* (cost & estimated rows) without running the query.
- **\`EXPLAIN ANALYZE\`** **actually executes** the query and shows *real* timing in milliseconds plus **actual row counts** at every node!

### When \`Estimated Rows = 10\` vs \`Actual Rows = 500,000\`
Huge gaps between estimated and actual rows mean table statistics are stale! Running \`ANALYZE table_name;\` updates histograms so the planner picks a smarter plan (like switching from a slow Nested Loop to a fast Hash Join!).`,

  "query-optimization": `### Practical Ways to Speed Up Slow Queries
1. **Select only needed columns**: Never use \`SELECT *\` on wide tables—narrow columns allow fast **Index-Only Scans**!
2. **Filter early**: Push conditions into \`WHERE\` before \`GROUP BY\` or expensive \`JOIN\`s.
3. **Avoid correlated subqueries on huge tables**: Rewrite into window functions or pre-aggregated CTEs.
4. **SARGable predicates**: Compare raw columns directly (\`created_at >= '2026-01-01'\`) instead of wrapping columns in functions (\`TO_CHAR(created_at, ...)\`).`,

  "database-normalization": `### Normalization (1NF -> 2NF -> 3NF) Made Simple
Why split data into clean tables instead of dumping everything into one massive sheet? Normalization eliminates **update bugs** and duplicate clutter!
- **1NF (Atomic Cells)**: One value per cell (don't store \`"tags: sql,python,go"\` in one text box!).
- **2NF (Full Key Dependency)**: In multi-column primary keys, every column depends on the *whole* key, not half of it.
- **3NF (No Chain Dependencies)**: Non-key columns shouldn't describe *another* non-key column (store \`department_address\` on \`departments\`, not copied onto every employee!).

> **Pro Nuance:** Analytics warehouses sometimes **denormalize** intentionally into star schemas to reduce joins for read-heavy BI dashboards!`,

  "common-performance-mistakes": `### 5 Classic SQL Speed Killers to Avoid
1. **\`SELECT *\` everywhere**: Wastes network, memory, and disables covering indexes.
2. **Functions on indexed columns**: \`WHERE LOWER(email) = ...\` skips standard B-tree indexes (use range filters or expression indexes).
3. **Leading wildcards**: \`LIKE '%term'\` forces full scans.
4. **Deep \`OFFSET 500000\`**: Database still reads and discards 500,000 rows! Use **keyset pagination** (\`WHERE id > last_seen_id LIMIT 20\`) instead.
5. **N+1 Queries**: Firing 1 query for 100 orders, then 100 separate loop queries for each customer—replace with 1 clean \`JOIN\` or \`IN (...)\`!`,

  "pg-mysql-limit-and-strings": `### Dialect Lab 1: Strings, Quotes, Concatenation & \`LIMIT\`
PostgreSQL and MySQL share 85% of SQL—but the remaining 15% trips up almost every developer switching between them!

- **String Concatenation**:
  - PostgreSQL: \`'Hello ' || name\`
  - MySQL: \`CONCAT('Hello ', name)\` (**Watch out:** \`||\` in default MySQL means logical \`OR\`, turning \`'a' || 'b'\` into \`0\`!)
- **Quotes**: Single quotes \`'text'\` are for strings in both engines. For table/column names with spaces, PostgreSQL uses double quotes \`"col"\`; MySQL uses backticks (\`\\\`col\\\`\`).
- **Case-Insensitive Matching**: PostgreSQL \`LIKE\` is case-sensitive (use \`ILIKE\`); MySQL \`LIKE\` is case-insensitive by default!`,

  "pg-mysql-dates-and-types": `### Dialect Lab 2: Dates, Booleans & Division Differences
- **Formatting Dates**:
  - PostgreSQL: \`TO_CHAR(dt, 'YYYY-MM')\`, \`DATE_TRUNC('month', dt)\`
  - MySQL: \`DATE_FORMAT(dt, '%Y-%m')\`, \`DATEDIFF(d1, d2)\`
- **Booleans**:
  - PostgreSQL has a real \`BOOLEAN\` type (\`true\` / \`false\`).
  - MySQL aliases \`BOOLEAN\` to \`TINYINT(1)\` (\`1\` / \`0\`)!
- **Integer Division**: \`5 / 2\` equals \`2\` in PostgreSQL (requires \`5::numeric / 2\`), vs \`2.5000\` in MySQL!`,

  "pg-mysql-auto-increment": `### Dialect Lab 3: Auto-Generating Primary Key IDs
Both databases auto-generate sequential IDs—with completely different keywords:

- **PostgreSQL**:
  - Classic: \`id SERIAL PRIMARY KEY\`
  - Modern SQL-Standard (recommended): \`id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY\`
- **MySQL 8.0**:
  - \`id INT AUTO_INCREMENT PRIMARY KEY\`

> **Bonus Fact:** PostgreSQL creates an independent **sequence** object under the hood (\`nextval\`), whereas MySQL attaches \`AUTO_INCREMENT\` directly to the table's primary key!`,

  "pg-mysql-json": `### Dialect Lab 4: Storing & Querying JSON
Both PostgreSQL and MySQL store flexible semi-structured JSON right alongside relational columns—with different arrow operators!

- **PostgreSQL (\`JSONB\`)**: Binary-indexed JSON!
  - \`payload->>'engine'\` extracts text directly (\`->>\` unquotes as string; \`->\` stays JSON).
  - Supports blazing-fast **GIN indexes** over nested JSON keys!
- **MySQL 8.0 (\`JSON\`)**:
  - \`JSON_UNQUOTE(JSON_EXTRACT(payload, '$.engine'))\` or shorthand \`payload->>'$.engine'\` (requires the **\`$.\` JSONPath prefix**!).`,

  "pg-mysql-upserts-returning": `### Dialect Lab 5: Upserts & \`RETURNING\` Support
An **upsert** (*"Insert if new; update if the key already exists"*) avoids race conditions between checking and writing:

- **PostgreSQL**: \`INSERT INTO ... VALUES (...) ON CONFLICT (flag_key) DO UPDATE SET enabled = EXCLUDED.enabled RETURNING *;\`
- **MySQL 8.0**: \`INSERT INTO ... VALUES (...) ON DUPLICATE KEY UPDATE enabled = VALUES(enabled);\`

### The \`RETURNING\` Superpower
PostgreSQL lets \`INSERT\`, \`UPDATE\`, and \`DELETE\` end with **\`RETURNING *\`** to hand back affected rows in **one round trip**. MySQL 8.0 does *not* support \`RETURNING\` on \`INSERT/UPDATE\` (you use \`LAST_INSERT_ID()\` or a follow-up \`SELECT\`).`,

  "pg-mysql-windows-ctes-indexing": `### Dialect Lab 6: Window Functions, NULL Sorting & Indexes
Good news first: **CTEs (\`WITH\`, \`WITH RECURSIVE\`) and Window Functions (\`ROW_NUMBER\`, \`RANK\`, \`DENSE_RANK\`, \`LAG\`, \`LEAD\`) work identically** in PostgreSQL and MySQL 8.0+!

### Subtle Differences That Matter in Interviews
- **Where do \`NULL\`s land on \`ORDER BY col ASC\`?**
  - **PostgreSQL**: \`NULL\`s sort **LAST** on \`ASC\`, and supports explicit \`NULLS FIRST\` / \`NULLS LAST\`.
  - **MySQL 8.0**: \`NULL\`s sort **FIRST** on \`ASC\`! Push \`NULL\`s last using \`ORDER BY col IS NULL, col ASC\`.
- **String Aggregation**: PostgreSQL uses \`STRING_AGG(col, ', ')\`; MySQL uses \`GROUP_CONCAT(col SEPARATOR ', ')\`.
- **Partial Indexes**: PostgreSQL supports \`CREATE INDEX ... WHERE active = true;\`; standard MySQL indexes index every row.`,
};
