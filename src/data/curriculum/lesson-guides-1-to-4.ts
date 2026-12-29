export const LESSON_GUIDES_1_TO_4: Record<string, string> = {
  "what-is-sql": `### What Is SQL? (In Plain English)
Imagine walking into a huge library with 10 million books. Instead of running down every aisle yourself, you hand the librarian a **request slip**: *"Bring me the top 5 sci-fi books rated above 4.5."* That request slip is **SQL (Structured Query Language)**!

- **Declarative, not step-by-step**: You tell the database *what* you want, not *how* to loop through files on disk. The database's **query planner** figures out the fastest route.
- **Universal data language**: Nearly every app—banks, games, e-commerce stores, Netflix, hospitals—stores data in tables and speaks SQL.

### Mini Example
Think of an \`employees\` table as a spreadsheet. Asking for names and salaries of 5 people looks just like English:
\`\`\`text
SELECT name, role_title, salary   -- 1. Which columns to show
FROM employees                    -- 2. Which table to look in
LIMIT 5;                          -- 3. Stop after 5 rows
\`\`\`

> **Fun Fact:** SQL was invented in the 1970s and is older than Python, Java, and JavaScript—yet it's still one of the top skills tested in tech interviews today!`,

  "databases-and-relational-tables": `### What Is a Relational Table?
Think of a **database** as a digital filing cabinet, and each **table** inside it as one neat spreadsheet tab:

- **Columns (Attributes)**: Each column holds *one kind* of data (like \`name\`, \`salary\`, or \`hire_date\`).
- **Rows (Records)**: Each row is *one single thing*—one employee, one customer, or one order.
- **Relational Links**: Instead of repeating a whole department address on 500 employee rows, we store \`departments\` in its own table and link them with an ID number!

### Why Splitting Tables Beats One Giant Spreadsheet
If Engineering moves from New York to San Francisco, you update **1 row** in \`departments\` instead of hunting through 500 rows in \`employees\`. Clean, fast, and zero typo bugs!

> **Pro Tip:** Never worry if a table looks small—check the **Dataset Tables** panel on the right to see every column name and data type before writing your query.`,

  "select-columns": `### Picking Columns & Giving Them Nicknames (\`AS\`)
Using \`SELECT *\` grabs *every* column in the table—like ordering the entire restaurant menu when you only wanted fries! In real apps, tables can have 80+ columns, so picking only what you need makes queries much faster.

### Column Aliases With \`AS\`
You can also do math right inside \`SELECT\` and rename the result using **\`AS\`**:
- \`salary / 12.0 AS monthly_salary\` turns an ugly math column into a clean report header.
- \`name AS employee_name\` renames columns so dashboards stay readable.

> **Watch Out:** Aliases you invent in \`SELECT\` (like \`monthly_salary\`) cannot be used inside \`WHERE\` because SQL runs \`WHERE\` *before* \`SELECT\`!`,

  "select-distinct": `### Removing Twins With \`SELECT DISTINCT\`
Suppose 1,000 customers live across just 6 countries. If you run \`SELECT country FROM customers\`, you'll see \`"USA"\` repeated hundreds of times! Adding **\`DISTINCT\`** acts like a magic stamp collector—each unique value appears **only once**.

### How Multiple Columns Work
- \`SELECT DISTINCT country\` -> unique countries.
- \`SELECT DISTINCT city, country\` -> unique **(city + country) pairs**. So \`("Portland", "OR")\` and \`("Portland", "ME")\` both stay because together they're different!

> **Memory Trick:** \`DISTINCT\` always sits right after \`SELECT\` and applies to the *entire* row of columns you asked for, not just the first column.`,

  "where-filtering": `### Filtering Rows With \`WHERE\` (The Bouncer at the Door)
Think of **\`WHERE\`** as a club bouncer checking every single row one by one:
- Does this row pass the rule? **Keep it!**
- Fails the rule? **Drop it!**

### Common Comparison Operators
- \`=\` (equals) and \`<>\` or \`!=\` (not equals)
- \`>\`, \`>=\`, \`<\`, \`<=\` for numbers and dates (like \`hire_date >= '2023-01-01'\`)
- Text values **must** sit inside single quotes: \`WHERE status = 'active'\` (double quotes are for column names in PostgreSQL!).

> **Watch Out:** \`WHERE\` filters individual rows *before* grouping or column aliases are created.`,

  "and-or-not": `### Mixing Conditions With \`AND\`, \`OR\`, and \`NOT\`
Just like planning a weekend trip:
- **\`AND\`**: *Both* must be true (*"Sunny AND under $50"* — stricter, fewer rows).
- **\`OR\`**: *Either* one can be true (*"Pizza OR tacos"* — broader, more rows).
- **\`NOT\`**: Flips true to false (*"NOT cancelled"*).

### The Classic Parentheses Bug!
\`AND\` has higher priority than \`OR\` (just like multiplication beats addition in math!). Look at the difference:
\`\`\`text
-- BUGGY: gets ALL pending orders even if total_amount is $1!
WHERE status = 'completed' OR status = 'pending' AND total_amount > 500

-- SAFE: parentheses group the OR first!
WHERE (status = 'completed' OR status = 'pending') AND total_amount > 500
\`\`\`

> **Golden Rule:** Whenever you mix \`AND\` and \`OR\` in the same \`WHERE\` clause, **always wrap the \`OR\` part in parentheses**!`,

  "in-and-between": `### Cleaner Shortcuts: \`IN\` and \`BETWEEN\`
Nobody enjoys writing \`country = 'USA' OR country = 'Canada' OR country = 'UK' OR country = 'Germany'\`. SQL gives us two tidy shortcuts:

- **\`IN (...)\`**: Checks if a value matches *any* item in a list:
  \`WHERE country IN ('USA', 'Canada', 'UK', 'Germany')\`
- **\`BETWEEN a AND b\`**: Checks an **inclusive** range (meaning both endpoints count!):
  \`WHERE price BETWEEN 100 AND 500\` is identical to \`WHERE price >= 100 AND price <= 500\`.

> **Watch Out:** Because \`BETWEEN\` includes both ends, be careful with timestamps! \`'2026-01-31'\` means midnight \`00:00:00\`, which misses orders placed at \`14:30\` that afternoon.`,

  "like-pattern-matching": `### Searching Text Patterns With \`LIKE\`
Need to find every customer with a \`@gmail.com\` address or every product starting with \`"Pro"\`? Use **\`LIKE\`** with two wildcards:
- **\`%\`** matches **zero or more** of any character (\`'A%'\` matches \`"Alice"\`, \`"Aaron"\`, and \`"A"\`).
- **\`_\`** matches **exactly one** character (\`'_at'\` matches \`"cat"\` and \`"bat"\`, but not \`"chat"\`).

### PostgreSQL vs MySQL Case Sensitivity
- In **PostgreSQL**, \`LIKE\` is **case-sensitive** (\`'alice'\` won't match \`'Alice'\`). Use **\`ILIKE\`** for case-insensitive matching!
- In **MySQL**, \`LIKE\` is **case-insensitive** by default (thanks to its default collation).

> **Performance Tip:** \`'Ali%'\` (wildcard at the end) can use an index quickly; \`'%Ali%'\` forces a full scan.`,

  "order-by": `### Sorting Results With \`ORDER BY\`
Without **\`ORDER BY\`**, a database makes **zero promises** about row order—even if rows happened to look sorted yesterday! Always add \`ORDER BY\` whenever order matters:
- **\`ASC\`** (Ascending, A->Z, 1->9) — this is the default if you omit it.
- **\`DESC\`** (Descending, Z->A, 9->1, newest->oldest).

### Tie-Breaker Sorting
You can sort by multiple columns separated by commas:
\`ORDER BY department_id ASC, salary DESC, name ASC\`
First sorts by department; ties get broken by highest salary; identical salaries sort alphabetically by name!

> **Bonus Tip:** Unlike \`WHERE\`, \`ORDER BY\` executes *after* \`SELECT\`, so you CAN sort using output aliases!`,

  "limit-and-offset": `### Paging Through Results With \`LIMIT\` and \`OFFSET\`
Imagine showing 10 products per page in an online store instead of dumping 50,000 rows onto a phone screen!
- **\`LIMIT 10\`**: Keep only the first 10 rows.
- **\`OFFSET 20\`**: Skip the first 20 rows, then start taking rows (great for Page 3!).

### Why \`ORDER BY\` Is Mandatory With \`LIMIT\`
Using \`LIMIT 5\` without \`ORDER BY\` gives you 5 *arbitrary* rows—like grabbing 5 random cards out of a shuffled deck! Always sort first, then limit.

> **Dialect Note:** Standard \`LIMIT 5 OFFSET 10\` works in **both** PostgreSQL and MySQL! MySQL also allows shorthand \`LIMIT 10, 5\` (watch out—offset comes *first* there!).`,

  "null-values": `### The Mystery of \`NULL\` (Missing != Zero!)
In SQL, **\`NULL\`** does **not** mean \`0\`, \`false\`, or empty text \`""\`. \`NULL\` means **"Unknown / Missing"**—like a mystery envelope whose contents you haven't seen!

### Three-Valued Logic (\`TRUE\`, \`FALSE\`, \`UNKNOWN\`)
If I ask *"Does Mystery Envelope A equal $100?"*, the answer isn't true or false—it's **UNKNOWN**! Same if I ask *"Does Envelope A equal Envelope B?"*—still **UNKNOWN**!
- That's why \`WHERE manager_id = NULL\` returns **0 rows**!
- Always use **\`IS NULL\`** or **\`IS NOT NULL\`** to test for missing values!
- Use **\`COALESCE(col, fallback)\`** to turn \`NULL\` into a friendly default like \`0\` or \`'Unassigned'\`.

> **Interview Classic:** Always remember the three-word mantra: **Never \`= NULL\`!**`,

  "count-aggregate": `### Counting Rows Safely With \`COUNT\`
Aggregates squish many rows down into a single summary number. Meet the subtle differences between \`COUNT\` forms using a 4-row mini table \`[(1, 'Eng'), (2, 'Eng'), (3, NULL), (4, 'Sales')]\`:

1. **\`COUNT(*)\`** -> **4**: Counts *every* row, even if columns are \`NULL\`.
2. **\`COUNT(dept)\`** -> **3**: Skips \`NULL\` values automatically!
3. **\`COUNT(DISTINCT dept)\`** -> **2**: Counts unique non-NULL values (\`'Eng'\` and \`'Sales'\`).

> **Watch Out:** On a \`LEFT JOIN\`, using \`COUNT(*)\` returns **1** even for empty groups with no matches! Always count the right table's primary key (\`COUNT(orders.id)\`) so unmatched rows count as **0**!`,

  "sum-aggregate": `### Adding Numbers Up With \`SUM\`
**\`SUM(col)\`** adds all non-\`NULL\` numeric values together. Think of a cash register ringing up completed sales!

### Combining \`SUM\` With \`CASE WHEN\` (Conditional Counting/Summing)
Want total completed revenue *and* total refunded revenue in one single scan? Put \`CASE WHEN\` inside \`SUM\`:
\`SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END)\`

> **Gotcha:** If *every* matched row is \`NULL\` (or 0 rows match), \`SUM()\` returns **\`NULL\`**, NOT \`0\`! Wrap it in \`COALESCE(SUM(amount), 0)\` when reports need clean zeros.`,

  "avg-aggregate": `### Calculating Averages With \`AVG\` (Watch Out for \`NULL\`s!)
**\`AVG(col)\`** computes \`SUM(col) / COUNT(col)\` — meaning **\`NULL\` rows are ignored completely**, not treated as \`0\`!

### Fun Pizza Example
Suppose 3 friends rate a pizza \`[10, 8, NULL]\` (the 3rd friend hasn't voted yet):
- \`AVG(rating)\` = \`(10 + 8) / 2 = 9.0\` (fair!)
- \`AVG(COALESCE(rating, 0))\` = \`(10 + 8 + 0) / 3 = 6.0\` (treats missing vote as 0!).

> **Pro Tip:** Pick plain \`AVG(col)\` when missing values mean "didn't participate", and \`AVG(COALESCE(col, 0))\` when missing values genuinely mean zero!`,

  "min-and-max": `### Finding Extremes With \`MIN\` and \`MAX\`
**\`MIN()\`** and **\`MAX()\`** find the smallest and largest non-\`NULL\` values—and they work on way more than numbers!
- **Numbers**: Lowest price, highest salary
- **Dates / Timestamps**: Earliest signup (\`MIN(hire_date)\`), most recent order (\`MAX(order_date)\`)
- **Text**: First and last alphabetically!

> **Interview Trick:** Need the **name** of the highest-paid employee, not just the dollar figure? \`MAX(salary)\` won't tell you *who* owns it—combine with \`ORDER BY salary DESC LIMIT 1\` or \`RANK()\`!`,

  "group-by": `### Bucketing Rows With \`GROUP BY\`
Imagine sorting a giant laundry basket into piles by color, then counting how many socks are in each pile. That's **\`GROUP BY\`**!
1. SQL splits rows into groups sharing the exact same key(s) (e.g., \`department_id\`).
2. Aggregates (\`COUNT\`, \`SUM\`, \`AVG\`) run *inside* each pile independently.
3. Each pile collapses into **1 summary row**!

### The Golden Rule of \`GROUP BY\`
Every non-aggregated column in \`SELECT\` **must** also appear in \`GROUP BY\` (so SQL knows which single value represents the collapsed pile!).

> **Watch Out:** \`NULL\` values get their own group bucket together under \`GROUP BY\`!`,

  "having-clause": `### \`WHERE\` vs \`HAVING\` (The #1 Beginner Mix-Up!)
Think of making smoothies from fruit baskets:
- **\`WHERE\`** throws out rotten strawberries *before* blending (filters **individual rows**).
- **\`GROUP BY\`** blends each basket into a smoothie.
- **\`HAVING\`** throws out smoothies under 500ml *after* blending (filters **aggregated groups**)!

### Why \`WHERE COUNT(*) > 3\` Fails
When \`WHERE\` runs, SQL hasn't grouped or counted anything yet—so \`COUNT(*)\` doesn't even exist! Put aggregate conditions in **\`HAVING COUNT(*) > 3\`** instead.

> **Speed Tip:** Filter regular columns in \`WHERE\` whenever possible so \`GROUP BY\` has fewer rows to sort!`,

  "distinct-with-aggregates": `### Counting Unique Things Inside Groups
Suppose Alice ordered 5 items across 2 orders, and Bob ordered 1 item in 1 order.
- \`COUNT(order_id)\` tells you total order lines.
- **\`COUNT(DISTINCT customer_id)\`** tells you how many **unique buyers** placed orders!

### Common Pattern
In e-commerce analytics, \`COUNT(DISTINCT customer_id)\` vs \`COUNT(id)\` instantly separates *"total orders"* from *"unique active shoppers"*.

> **Watch Out:** \`SUM(DISTINCT price)\` is legal SQL too, though rarely what you want unless intentionally deduplicating identical values—use \`COUNT(DISTINCT ...)\` carefully with clear column names.`,

  "primary-keys": `### Primary Keys: Every Row's Unique ID Badge
Just like every student has a unique Student ID (even if two students are both named *Alex Rivera*), every relational table needs a **Primary Key (PK)**:
- **Unique**: Two rows can never share the same PK.
- **Never \`NULL\`**: Every row must have one.
- **Automatically Indexed**: Searching \`WHERE id = 42\` is instant, even in a 100-million-row table!

> **Pro Tip:** Never use changeable info like \`email\` or \`phone\` as a physical primary key if you can use a clean numeric/UUID \`id\`—emails change, immutable IDs don't!`,

  "foreign-keys": `### Foreign Keys: Connecting Tables Safely
If \`orders.customer_id\` points to \`customers.id\`, then \`customer_id\` is a **Foreign Key (FK)**. Think of it like a leash tying every order back to a real customer!

### Why Foreign Keys Protect Your Data (Referential Integrity)
- You **cannot** insert an order for \`customer_id = 99999\` if customer #99999 doesn't exist (no "orphan" orders!).
- You **cannot** accidentally delete a customer who still has orders unless \`ON DELETE CASCADE\` or cleanup is configured.

> **Fun Check:** One customer can have many orders -> **1-to-Many (1:N)** relationship, the bread and butter of SQL joins!`,

  "inner-join": `### \`INNER JOIN\`: Finding Matching Pairs
Imagine two guest lists: \`customers\` and \`orders\`. **\`INNER JOIN\`** (or just **\`JOIN\`**) returns **only** the rows where a match exists on **both** sides!
- Customer placed 3 orders? They appear 3 times (once per order).
- Customer never placed an order? They are **excluded** from \`INNER JOIN\`.

### Always Name Your Join Condition (\`ON\`)
\`FROM customers c INNER JOIN orders o ON o.customer_id = c.id\`
Giving tables short aliases (\`c\`, \`o\`) makes queries concise and prevents ambiguous column errors when both tables have an \`id\` column!

> **Watch Out:** Never omit \`ON\`! Without \`ON\`, you accidentally multiply every customer by every order (Cartesian explosion!).`,

  "left-join": `### \`LEFT JOIN\`: Keep Everyone on the Left!
Think of taking class attendance: every student in \`students\` (**left table**) stays on your sheet, even if they scored \`NULL\` on Friday's quiz (**right table**)!

### Two Superpowers of \`LEFT JOIN\`
1. **Zero-inclusive totals**: Keep empty departments with \`COUNT(e.id) = 0\` or \`COALESCE(SUM(e.salary), 0)\`.
2. **Finding missing items (Anti-Join)**: \`LEFT JOIN orders o ... WHERE o.id IS NULL\` finds customers who have **never ordered**!

> **The #1 \`LEFT JOIN\` Trap!** Never put a right-table filter like \`AND o.status = 'completed'\` inside \`WHERE\`—that turns your \`LEFT JOIN\` back into an \`INNER JOIN\`! Put it inside the **\`ON\`** clause instead!`,

  "right-join": `### \`RIGHT JOIN\`: Mirror Image of \`LEFT JOIN\`
**\`RIGHT JOIN\`** keeps every row from the **right** table and fills unmatched left columns with \`NULL\`.
- \`A RIGHT JOIN B\` returns the exact same data as \`B LEFT JOIN A\`!

### Why Developers Almost Always Prefer \`LEFT JOIN\`
Humans read left-to-right! Starting with your primary entity on the left and chaining \`LEFT JOIN\`s downward reads like a clean story, whereas mixing \`LEFT\` and \`RIGHT JOIN\` makes queries hard to follow.

> **Interview Note:** You might still use \`RIGHT JOIN\` when reading legacy SQL or emulating \`FULL OUTER JOIN\` in MySQL!`,

  "full-outer-join": `### \`FULL OUTER JOIN\`: Keep Everything From Both Sides!
Think of merging two guest lists (Bride's list + Groom's list):
- Appears on both lists? **Matched into 1 row**.
- Only on Left list? Kept with \`NULL\` on the right.
- Only on Right list? Kept with \`NULL\` on the left.

### PostgreSQL vs MySQL Difference!
- **PostgreSQL** supports \`FULL OUTER JOIN\` natively!
- **MySQL 8.0** does **not** have the \`FULL OUTER JOIN\` keyword—you emulate it cleanly by combining a \`LEFT JOIN\` and a \`RIGHT JOIN\` with \`UNION ALL ... WHERE left.id IS NULL\`!

> **Real Use Case:** Financial reconciliation—matching bank statements against internal ledger entries to spot missing records on *either* side!`,

  "cross-join": `### \`CROSS JOIN\`: Every Possible Combination
Suppose you sell T-shirts in **3 colors** (\`Red, Blue, Black\`) and **4 sizes** (\`S, M, L, XL\`). How many SKUs exist? **3 × 4 = 12**!
**\`CROSS JOIN\`** pairs every row of Table A with every row of Table B (no \`ON\` condition needed!).

### Cool Real-World Uses
- Generating a complete calendar grid of \`(every_store × every_day)\` before \`LEFT JOIN\`ing sales so zero-sale days still show \`0\`!
- Building color/size product variants or test fixtures.

> **Warning:** Two 10,000-row tables \`CROSS JOIN\`ed produce **100,000,000 rows**—use intentionally with small dimension tables!`,

  "self-join": `### \`SELF JOIN\`: Joining a Table to Itself!
Wait—why would a table join *itself*? Think of an \`employees\` table where Alice's \`manager_id\` is \`1\`, and row \`id = 1\` is *also* inside \`employees\` (her boss, Elena)!

### Give the Same Table Two Different Aliases!
\`\`\`text
FROM employees e                 -- Alias 'e' = Employee
JOIN employees m                 -- Alias 'm' = Manager
  ON e.manager_id = m.id
\`\`\`
Now \`e.salary > m.salary\` compares an employee's pay directly against their own boss's pay!

> **Another Classic Interview Use:** Finding mutual followers (\`f1.follower_id = f2.followee_id\`) or duplicate emails/events in the same table!`,

  "multiple-table-joins": `### Chaining 3+ Tables Like LEGO Bricks
Real databases normalize facts across several tables:
\`customers -> orders -> order_items -> products -> categories\`
You simply chain \`JOIN\` clauses one step at a time, each connecting to an earlier alias!

### Beware the Fan-Out (Double-Counting) Trap!
Suppose 1 order has **3 order_items** AND **2 payments**. If you join \`orders\` to *both* \`order_items\` and \`payments\` directly before summing, rows multiply \`3 × 2 = 6\` and \`SUM(payment_amount)\` triples!

> **Pro Architecture Rule:** When aggregating two separate 1-to-Many child tables, pre-aggregate each child inside its own **CTE** first, then \`JOIN\` the summaries cleanly!`,

  "subqueries": `### Subqueries: A Query Nested Inside Another Query
Imagine asking: *"Who earns more than the company average?"* Before checking who's above average, you first need to know *what the average is*! A **subquery** runs the inner question first:
\`WHERE salary > (SELECT AVG(salary) FROM employees)\`

### Three Places Subqueries Live
1. **In \`WHERE\`**: Scalar comparisons (\`=\`, \`>\`) or list checks (\`IN (...)\`).
2. **In \`FROM\` (Derived Table)**: Pre-aggregated table given an alias (\`FROM (SELECT ...) AS sub\`).
3. **In \`SELECT\`**: Single-value lookup columns (always return at most 1 row!).

> **Watch Out:** Never use \`=\` with a subquery that could return 2+ rows—SQL will throw a *cardinality* error!`,

  "correlated-subqueries": `### Correlated Subqueries: Row-by-Row Inner Lookups
In a normal subquery, the inner query runs **once** on its own. In a **correlated subquery**, the inner query references a column from the **outer** row (like \`WHERE e2.dept_id = e1.dept_id\`)—meaning it conceptually evaluates for each outer row!

### Example: Above *Your Own* Department's Average
\`WHERE e1.salary > (SELECT AVG(e2.salary) FROM employees e2 WHERE e2.department_id = e1.department_id)\`
Engineering gets compared against Engineering's average; Sales against Sales's average!

> **Performance Note:** Modern window functions (\`AVG(salary) OVER (PARTITION BY department_id)\`) often solve the same problem faster in a single pass—worth comparing in interviews!`,

  "exists-operator": `### \`EXISTS\`: Fast "Does At Least One Match Exist?" Check
Imagine checking if a store *has any* red shoes. With \`JOIN\`, you'd haul out all 500 red shoes just to see if there's > 0. With **\`EXISTS\`**, the database peeks inside the stockroom, sees the **very first** red shoe, shouts **"YES!"**, and stops immediately (**short-circuiting**)!

### Why \`EXISTS\` Beats \`JOIN\` for Filtering
- No duplicate rows even if a customer placed 50 orders!
- Usually written \`WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)\` (\`SELECT 1\` simply signals we only care whether a row exists).

> **Fun Tip:** Senior SQL engineers love \`EXISTS\` because it expresses *"filter A by presence in B"* cleanly without accidental row multiplication!`,

  "not-exists": `### \`NOT EXISTS\` vs \`NOT IN\` (Avoid the Famous \`NULL\` Bomb!)
Want to find customers with **zero** orders? Beginners write:
\`WHERE id NOT IN (SELECT customer_id FROM orders)\`
**DANGER!** If even **one single row** in that subquery is \`NULL\`, \`id NOT IN (1, 2, NULL)\` means \`id <> 1 AND id <> 2 AND id <> NULL\` -> evaluates to \`UNKNOWN\` -> returns **0 ROWS TOTAL**!!

### Why \`NOT EXISTS\` Is Always Safer
\`WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)\`
\`NOT EXISTS\` checks true/false per row and **never silently fails when \`NULL\`s exist**!

> **Interview Gold:** Explaining the **\`NOT IN\` + \`NULL\` trap** and recommending \`NOT EXISTS\` or \`LEFT JOIN ... WHERE ... IS NULL\` immediately sets you apart in SQL interviews!`,

  "any-and-all": `### Comparing Against Sets With \`ANY\` and \`ALL\`
Need to compare one number against an entire list of numbers returned by a subquery?
- **\`salary > ALL (SELECT salary FROM ...)\`**: Strictly bigger than **every single** value (i.e., bigger than the \`MAX\`).
- **\`salary > ANY (SELECT salary FROM ...)\`**: Bigger than **at least one** value (i.e., bigger than the \`MIN\`).

### Watch Out for Empty Lists & \`NULL\`s
If the subquery returns empty, \`> ALL (...)\` is \`TRUE\` while \`> ANY (...)\` is \`FALSE\`. And just like \`IN\`, \`ALL\` can trip over \`NULL\`s inside the subquery—filter \`IS NOT NULL\` inside!`,

  "common-table-expressions": `### CTEs (\`WITH\`): Readable Step-by-Step SQL Recipes
Ever read a 40-line query with subqueries nested 4 levels deep inside \`FROM\`? Brutal! **CTEs (Common Table Expressions)** let you write SQL from top to bottom like numbered recipe steps:

\`\`\`text
WITH high_earners AS (       -- Step 1: Prepare ingredient A
  SELECT * FROM employees WHERE salary > 120000
),
dept_counts AS (             -- Step 2: Summarize A
  SELECT department_id, COUNT(*) AS cnt FROM high_earners GROUP BY 1
)
SELECT * FROM dept_counts;   -- Step 3: Serve final dish!
\`\`\`

> **Why Teams Love CTEs:** You can read, test, and reuse each named step cleanly—and you can reference a CTE multiple times in the final \`SELECT\`!`,

  "recursive-ctes": `### Recursive CTEs: Walking Trees, Org Charts & Date Spines
How do you find *every* employee reporting under a VP—direct reports, their reports, *their* reports, all 5 levels deep—when you don't know how deep the tree goes? **\`WITH RECURSIVE\`**!

### Two Mandatory Parts Joined by \`UNION ALL\`
1. **Anchor Member (Base Case)**: Starting point (\`WHERE id = 1\`, \`depth = 0\`).
2. **Recursive Member**: Joins the table back to the CTE (\`JOIN tree t ON e.manager_id = t.id\`), adding \`depth + 1\`, stopping automatically when no new rows match!

> **Safety Tip:** Always include a stopping condition (or depth cap) so circular data never causes an infinite loop!`,

  "case-when": `### \`CASE WHEN\`: SQL's \`if / else\` Buckets & Pivots
Want to tag orders as \`'VIP'\`, \`'Mid'\`, or \`'Small'\`, or turn vertical statuses into side-by-side summary columns? Meet **\`CASE WHEN\`**:

- **Short-circuit order**: Conditions are checked top-to-bottom; the **first** \`WHEN\` that's true wins!
- **Don't forget \`ELSE\`**: Without \`ELSE\`, unmatched rows become \`NULL\`!
- **Pivot Trick**: Put \`CASE WHEN\` inside \`SUM\` or \`COUNT\`:
  \`COUNT(CASE WHEN status = 'completed' THEN 1 END) AS completed_cnt\`

> **Pro Tip:** Putting \`> 1000\` before \`> 500\` matters! If \`> 500\` comes first, \`1500\` stops at \`> 500\` and never reaches \`> 1000\`!`,
};
