import type { LessonDefinition, ModuleDefinition } from "./types";

function makeLesson(
  orderIndex: number,
  slug: string,
  title: string,
  summary: string,
  datasetSlug: string,
  explanationMd: string,
  interactiveSqlPg: string,
  interactiveSqlMysql: string,
  syntaxExamples: LessonDefinition["syntaxExamples"],
  guided: LessonDefinition["guidedExercises"],
  quiz: LessonDefinition["assessmentQuestions"],
  opts?: { isFreePreview?: boolean; supportedEngines?: "BOTH" | "POSTGRESQL" | "MYSQL" }
): LessonDefinition {
  return {
    slug,
    orderIndex,
    title,
    summary,
    datasetSlug,
    supportedEngines: opts?.supportedEngines ?? "BOTH",
    isFreePreview: Boolean(opts?.isFreePreview),
    xpReward: 15,
    estimatedMinutes: 10,
    explanationMd,
    syntaxExamples,
    interactiveSqlPg,
    interactiveSqlMysql,
    guidedExercises: guided,
    assessmentQuestions: quiz,
  };
}

export const MODULES_1_TO_4: ModuleDefinition[] = [
  {
    slug: "sql-fundamentals",
    orderIndex: 1,
    title: "SQL Fundamentals",
    description:
      "Master relational tables, filtering rows, logical operators, sorting, pagination, and NULL semantics from first principles.",
    icon: "Database",
    isDialectComparison: false,
    estimatedMinutes: 110,
    lessons: [
      makeLesson(
        1,
        "what-is-sql",
        "What is SQL?",
        "Understand declarative querying and how databases retrieve structured data.",
        "company_hr",
        `SQL (**Structured Query Language**) is a declarative language used to define, query, and manipulate relational databases. Rather than describing *how* to loop through files on disk, you describe *what* rows and columns you want, and the database planner determines the fastest execution plan.`,
        `SELECT name, role_title, salary\nFROM employees\nLIMIT 5;`,
        `SELECT name, role_title, salary\nFROM employees\nLIMIT 5;`,
        [
          {
            label: "Basic declarative query",
            postgresql: "SELECT name, salary FROM employees LIMIT 5;",
            mysql: "SELECT name, salary FROM employees LIMIT 5;",
          },
        ],
        [
          {
            prompt: "Retrieve the name and location of every department.",
            starterSqlPg: "SELECT ... FROM departments;",
            starterSqlMysql: "SELECT ... FROM departments;",
            hint: "Select columns name and location from departments.",
            solutionPg: "SELECT name, location FROM departments;",
            solutionMysql: "SELECT name, location FROM departments;",
          },
        ],
        [
          {
            prompt: "Why is SQL described as a declarative language?",
            choices: [
              "You specify what result you want, and the query planner chooses the execution path.",
              "You write step-by-step memory pointers for every disk read.",
              "SQL can only run inside web browsers.",
              "SQL requires declaring variable types before every SELECT.",
            ],
            correctIndex: 0,
            explanation: "Declarative languages describe desired outputs while the optimizer handles physical access paths.",
          },
        ],
        { isFreePreview: true }
      ),
      makeLesson(
        2,
        "databases-and-relational-tables",
        "Databases and Relational Tables",
        "Inspect schemas, rows, columns, and table relationships.",
        "company_hr",
        `Relational databases organize records into **tables** (relations) made of **columns** (typed attributes) and **rows** (records). Tables connect via keys so facts aren't duplicated across rows.`,
        `SELECT id, name, location, budget\nFROM departments\nORDER BY id;`,
        `SELECT id, name, location, budget\nFROM departments\nORDER BY id;`,
        [
          {
            label: "Inspecting table rows",
            postgresql: "SELECT * FROM departments;",
            mysql: "SELECT * FROM departments;",
          },
        ],
        [
          {
            prompt: "List all columns from the departments table where location is 'San Francisco'.",
            starterSqlPg: "SELECT *\nFROM departments\nWHERE location = 'San Francisco';",
            starterSqlMysql: "SELECT *\nFROM departments\nWHERE location = 'San Francisco';",
            hint: "Use WHERE location = 'San Francisco'.",
            solutionPg: "SELECT * FROM departments WHERE location = 'San Francisco';",
            solutionMysql: "SELECT * FROM departments WHERE location = 'San Francisco';",
          },
        ],
        [
          {
            prompt: "In a relational table, what does each row represent?",
            choices: [
              "A single entity or record",
              "A database server configuration",
              "A foreign key index",
              "A column data type",
            ],
            correctIndex: 0,
            explanation: "Each row represents one entity instance while columns define its typed attributes.",
          },
        ],
        { isFreePreview: true }
      ),
      makeLesson(
        3,
        "select-columns",
        "SELECT & Column Aliases",
        "Project specific columns, compute inline expressions, and rename outputs with AS.",
        "company_hr",
        `Use **SELECT** to pick the exact columns your report needs instead of pulling every column with \`*\`. Use \`AS\` to assign clear output names to computed expressions.`,
        `SELECT\n  name AS employee_name,\n  salary,\n  ROUND(salary / 12.0, 2) AS monthly_salary\nFROM employees\nLIMIT 6;`,
        `SELECT\n  name AS employee_name,\n  salary,\n  ROUND(salary / 12.0, 2) AS monthly_salary\nFROM employees\nLIMIT 6;`,
        [
          {
            label: "Computed expression with alias",
            postgresql: "SELECT name, salary * 1.1 AS adjusted_salary FROM employees;",
            mysql: "SELECT name, salary * 1.1 AS adjusted_salary FROM employees;",
          },
        ],
        [
          {
            prompt: "Return name and annual_bonus_estimate (10% of salary) for all employees.",
            starterSqlPg: "SELECT name, salary * 0.10 AS annual_bonus_estimate\nFROM employees;",
            starterSqlMysql: "SELECT name, salary * 0.10 AS annual_bonus_estimate\nFROM employees;",
            hint: "Multiply salary by 0.10 and alias it AS annual_bonus_estimate.",
            solutionPg: "SELECT name, salary * 0.10 AS annual_bonus_estimate FROM employees;",
            solutionMysql: "SELECT name, salary * 0.10 AS annual_bonus_estimate FROM employees;",
          },
        ],
        [
          {
            prompt: "Which keyword assigns a readable name to a result column?",
            choices: ["AS", "RENAME", "ALIAS", "WITH"],
            correctIndex: 0,
            explanation: "The AS keyword defines a column or table alias.",
          },
        ],
        { isFreePreview: true }
      ),
      makeLesson(
        4,
        "select-distinct",
        "SELECT DISTINCT",
        "Eliminate duplicate values or row combinations from query output.",
        "company_hr",
        `**SELECT DISTINCT** removes duplicate rows from the final projection. When multiple columns follow \`DISTINCT\`, SQL deduplicates based on the unique combination of all listed columns.`,
        `SELECT DISTINCT work_mode\nFROM attendance\nORDER BY work_mode;`,
        `SELECT DISTINCT work_mode\nFROM attendance\nORDER BY work_mode;`,
        [
          {
            label: "Deduplicating column values",
            postgresql: "SELECT DISTINCT status FROM employees;",
            mysql: "SELECT DISTINCT status FROM employees;",
          },
        ],
        [
          {
            prompt: "List each unique department location once.",
            starterSqlPg: "SELECT DISTINCT location FROM departments;",
            starterSqlMysql: "SELECT DISTINCT location FROM departments;",
            hint: "Apply DISTINCT to the location column.",
            solutionPg: "SELECT DISTINCT location FROM departments;",
            solutionMysql: "SELECT DISTINCT location FROM departments;",
          },
        ],
        [
          {
            prompt: "What does SELECT DISTINCT city, country FROM customers return?",
            choices: [
              "Unique pairs of (city, country)",
              "Only unique cities ignoring country",
              "Only rows where city equals country",
              "A count of distinct rows",
            ],
            correctIndex: 0,
            explanation: "DISTINCT applies across the entire tuple of selected columns.",
          },
        ]
      ),
      makeLesson(
        5,
        "where-filtering",
        "WHERE Filtering",
        "Filter rows using comparison operators before grouping or projection.",
        "company_hr",
        `The **WHERE** clause filters rows using predicates (\`=\`, \`<>\`, \`>\`, \`>=\`, \`<\`, \`<=\`). Remember that WHERE executes *before* SELECT, so column aliases defined in SELECT cannot be referenced in WHERE.`,
        `SELECT name, role_title, salary\nFROM employees\nWHERE salary >= 140000\nORDER BY salary DESC;`,
        `SELECT name, role_title, salary\nFROM employees\nWHERE salary >= 140000\nORDER BY salary DESC;`,
        [
          {
            label: "Numeric and string predicates",
            postgresql: "SELECT name, salary FROM employees WHERE status = 'active' AND salary > 100000;",
            mysql: "SELECT name, salary FROM employees WHERE status = 'active' AND salary > 100000;",
          },
        ],
        [
          {
            prompt: "Find all departed employees.",
            starterSqlPg: "SELECT name, role_title\nFROM employees\nWHERE status = 'departed';",
            starterSqlMysql: "SELECT name, role_title\nFROM employees\nWHERE status = 'departed';",
            hint: "Filter where status = 'departed'.",
            solutionPg: "SELECT name, role_title FROM employees WHERE status = 'departed';",
            solutionMysql: "SELECT name, role_title FROM employees WHERE status = 'departed';",
          },
        ],
        [
          {
            prompt: "Why does WHERE annual_pay > 100000 fail if annual_pay is a SELECT alias?",
            choices: [
              "WHERE is evaluated before SELECT in SQL's logical execution order.",
              "Aliases only work with ORDER BY in MySQL.",
              "Numbers cannot be aliased.",
              "WHERE only accepts boolean columns.",
            ],
            correctIndex: 0,
            explanation: "SQL evaluates FROM -> WHERE before SELECT creates output aliases.",
          },
        ]
      ),
      makeLesson(
        6,
        "and-or-not",
        "AND, OR, NOT",
        "Combine compound boolean predicates safely with parentheses.",
        "company_hr",
        `Logical operators combine conditions: \`AND\` has higher precedence than \`OR\`, and \`NOT\` negates a predicate. Always wrap \`OR\` branches in parentheses when mixing with \`AND\` to avoid subtle logic bugs.`,
        `SELECT name, department_id, salary\nFROM employees\nWHERE (department_id = 1 OR department_id = 3)\n  AND salary >= 130000;`,
        `SELECT name, department_id, salary\nFROM employees\nWHERE (department_id = 1 OR department_id = 3)\n  AND salary >= 130000;`,
        [
          {
            label: "Parenthesized OR with AND",
            postgresql: "SELECT * FROM employees WHERE (department_id = 1 OR department_id = 2) AND status = 'active';",
            mysql: "SELECT * FROM employees WHERE (department_id = 1 OR department_id = 2) AND status = 'active';",
          },
        ],
        [
          {
            prompt: "Find active employees NOT in department 5 earning over 120000.",
            starterSqlPg: "SELECT name, salary FROM employees WHERE status = 'active' AND NOT (department_id = 5) AND salary > 120000;",
            starterSqlMysql: "SELECT name, salary FROM employees WHERE status = 'active' AND NOT (department_id = 5) AND salary > 120000;",
            hint: "Note: if department_id is NULL, NOT (department_id = 5) evaluates to UNKNOWN!",
            solutionPg: "SELECT name, salary FROM employees WHERE status = 'active' AND department_id <> 5 AND salary > 120000;",
            solutionMysql: "SELECT name, salary FROM employees WHERE status = 'active' AND department_id <> 5 AND salary > 120000;",
          },
        ],
        [
          {
            prompt: "Which operator has higher precedence if parentheses are omitted?",
            choices: ["AND evaluates before OR", "OR evaluates before AND", "Left-to-right regardless", "Neither is valid without parens"],
            correctIndex: 0,
            explanation: "Standard SQL gives NOT highest, then AND, then OR.",
          },
        ]
      ),
      makeLesson(
        7,
        "in-and-between",
        "IN and BETWEEN",
        "Write concise membership and inclusive range filters.",
        "ecommerce",
        `**IN** tests membership in a list (or subquery). **BETWEEN a AND b** is *inclusive* of both endpoints (\`>= a AND <= b\`). Be careful using BETWEEN on timestamp columns where midnight cutoffs can miss afternoon events.`,
        `SELECT id, customer_id, order_date, total_amount\nFROM orders\nWHERE status IN ('completed', 'pending')\n  AND total_amount BETWEEN 500 AND 1600;`,
        `SELECT id, customer_id, order_date, total_amount\nFROM orders\nWHERE status IN ('completed', 'pending')\n  AND total_amount BETWEEN 500 AND 1600;`,
        [
          {
            label: "Inclusive range + set check",
            postgresql: "SELECT name, price FROM products WHERE category_id IN (1, 2) AND price BETWEEN 100 AND 800;",
            mysql: "SELECT name, price FROM products WHERE category_id IN (1, 2) AND price BETWEEN 100 AND 800;",
          },
        ],
        [
          {
            prompt: "Select products priced between 100 and 500 inclusive.",
            starterSqlPg: "SELECT name, price FROM products WHERE price BETWEEN 100 AND 500;",
            starterSqlMysql: "SELECT name, price FROM products WHERE price BETWEEN 100 AND 500;",
            hint: "Use price BETWEEN 100 AND 500.",
            solutionPg: "SELECT name, price FROM products WHERE price BETWEEN 100 AND 500;",
            solutionMysql: "SELECT name, price FROM products WHERE price BETWEEN 100 AND 500;",
          },
        ],
        [
          {
            prompt: "Does price BETWEEN 100 AND 500 include products priced at exactly 500?",
            choices: ["Yes, BETWEEN is inclusive on both bounds", "No, upper bound is exclusive", "Only in MySQL", "Only for integers"],
            correctIndex: 0,
            explanation: "x BETWEEN a AND b is equivalent to x >= a AND x <= b.",
          },
        ]
      ),
      makeLesson(
        8,
        "like-pattern-matching",
        "LIKE Pattern Matching",
        "Match text prefixes, suffixes, and substrings with % and _ wildcards.",
        "ecommerce",
        `**LIKE** matches text patterns using \`%\` (zero or more characters) and \`_\` (exactly one character). Note a critical dialect difference: PostgreSQL \`LIKE\` is case-sensitive (use \`ILIKE\` for case-insensitive), while default MySQL collations make \`LIKE\` case-insensitive!`,
        `SELECT name, email\nFROM customers\nWHERE name ILIKE 'a%';`,
        `SELECT name, email\nFROM customers\nWHERE name LIKE 'a%';`,
        [
          {
            label: "Case-insensitive prefix search",
            postgresql: "SELECT name FROM customers WHERE name ILIKE 'a%';",
            mysql: "SELECT name FROM customers WHERE name LIKE 'a%';",
            note: "PostgreSQL LIKE is case-sensitive; ILIKE ignores case.",
          },
        ],
        [
          {
            prompt: "Find products whose name contains 'Desk'.",
            starterSqlPg: "SELECT name, price FROM products WHERE name LIKE '%Desk%';",
            starterSqlMysql: "SELECT name, price FROM products WHERE name LIKE '%Desk%';",
            hint: "Wrap Desk with % wildcards on both sides.",
            solutionPg: "SELECT name, price FROM products WHERE name LIKE '%Desk%';",
            solutionMysql: "SELECT name, price FROM products WHERE name LIKE '%Desk%';",
          },
        ],
        [
          {
            prompt: "What does the underscore _ wildcard match in LIKE?",
            choices: ["Exactly one character", "Zero or more characters", "Digits only", "Whitespace only"],
            correctIndex: 0,
            explanation: "_ matches a single character while % matches any sequence of zero or more characters.",
          },
        ]
      ),
      makeLesson(
        9,
        "order-by",
        "ORDER BY Sorting",
        "Sort results by single or multiple columns and control NULL placement.",
        "company_hr",
        `**ORDER BY** sorts output rows ascending (\`ASC\`, default) or descending (\`DESC\`). You can sort by multiple columns and reference SELECT aliases because ORDER BY executes after SELECT. PostgreSQL sorts NULLs last on ASC by default (or use \`NULLS FIRST/LAST\`), whereas MySQL sorts NULLs smallest (first on ASC).`,
        `SELECT name, department_id, salary\nFROM employees\nORDER BY department_id ASC NULLS LAST, salary DESC;`,
        `SELECT name, department_id, salary\nFROM employees\nORDER BY department_id IS NULL, department_id ASC, salary DESC;`,
        [
          {
            label: "Multi-column sort with explicit NULL placement",
            postgresql: "SELECT name, department_id, salary FROM employees ORDER BY department_id ASC NULLS LAST, salary DESC;",
            mysql: "SELECT name, department_id, salary FROM employees ORDER BY department_id IS NULL, department_id ASC, salary DESC;",
          },
        ],
        [
          {
            prompt: "List products sorted by price from highest to lowest, then name alphabetically.",
            starterSqlPg: "SELECT name, price FROM products ORDER BY price DESC, name ASC;",
            starterSqlMysql: "SELECT name, price FROM products ORDER BY price DESC, name ASC;",
            hint: "Separate multiple sort expressions with commas.",
            solutionPg: "SELECT name, price FROM products ORDER BY price DESC, name ASC;",
            solutionMysql: "SELECT name, price FROM products ORDER BY price DESC, name ASC;",
          },
        ],
        [
          {
            prompt: "Where do NULL values sort by default in MySQL ORDER BY col ASC?",
            choices: ["First (lowest)", "Last (highest)", "They are omitted", "Query errors out"],
            correctIndex: 0,
            explanation: "MySQL treats NULL as smaller than non-NULL values in ASC order; PostgreSQL puts NULLs last in ASC.",
          },
        ]
      ),
      makeLesson(
        10,
        "limit-and-offset",
        "LIMIT and OFFSET",
        "Cap returned row counts and implement pagination deterministically.",
        "company_hr",
        `**LIMIT** restricts how many rows are returned, and **OFFSET** skips an initial number of rows. Always pair LIMIT/OFFSET with a deterministic \`ORDER BY\` (including a unique tie-breaker like \`id\`), otherwise row order is undefined.`,
        `SELECT id, name, salary\nFROM employees\nORDER BY salary DESC, id ASC\nLIMIT 5 OFFSET 2;`,
        `SELECT id, name, salary\nFROM employees\nORDER BY salary DESC, id ASC\nLIMIT 5 OFFSET 2;`,
        [
          {
            label: "Standard vs MySQL shorthand pagination",
            postgresql: "SELECT id, name FROM employees ORDER BY id LIMIT 5 OFFSET 5;",
            mysql: "SELECT id, name FROM employees ORDER BY id LIMIT 5 OFFSET 5; -- or LIMIT 5, 5",
          },
        ],
        [
          {
            prompt: "Return the 3 highest-paid employees.",
            starterSqlPg: "SELECT name, salary FROM employees ORDER BY salary DESC LIMIT 3;",
            starterSqlMysql: "SELECT name, salary FROM employees ORDER BY salary DESC LIMIT 3;",
            hint: "Sort descending and LIMIT 3.",
            solutionPg: "SELECT name, salary FROM employees ORDER BY salary DESC LIMIT 3;",
            solutionMysql: "SELECT name, salary FROM employees ORDER BY salary DESC LIMIT 3;",
          },
        ],
        [
          {
            prompt: "Why should LIMIT always be paired with an ORDER BY clause?",
            choices: [
              "Without ORDER BY, database row order is not guaranteed across runs.",
              "LIMIT throws a syntax error without ORDER BY.",
              "ORDER BY disables OFFSET.",
              "LIMIT only works on indexed columns.",
            ],
            correctIndex: 0,
            explanation: "Relational tables are unordered sets; ORDER BY guarantees deterministic top-N results.",
          },
        ]
      ),
      makeLesson(
        11,
        "null-values",
        "NULL Values & Three-Valued Logic",
        "Handle missing data safely with IS NULL, IS NOT NULL, and COALESCE.",
        "company_hr",
        `In SQL, \`NULL\` means **unknown or missing**, not zero or empty string. Comparing \`col = NULL\` always yields \`UNKNOWN\` (never true). Always use \`IS NULL\` or \`IS NOT NULL\`, and substitute defaults with \`COALESCE(a, b)\`.`,
        `SELECT\n  name,\n  department_id,\n  COALESCE(CAST(department_id AS TEXT), 'Unassigned') AS dept_label\nFROM employees\nWHERE manager_id IS NULL OR department_id IS NULL;`,
        `SELECT\n  name,\n  department_id,\n  COALESCE(CAST(department_id AS CHAR), 'Unassigned') AS dept_label\nFROM employees\nWHERE manager_id IS NULL OR department_id IS NULL;`,
        [
          {
            label: "Checking NULL and providing fallback",
            postgresql: "SELECT name, COALESCE(manager_id, 0) AS mgr FROM employees WHERE manager_id IS NULL;",
            mysql: "SELECT name, COALESCE(manager_id, 0) AS mgr FROM employees WHERE manager_id IS NULL;",
          },
        ],
        [
          {
            prompt: "Find employees who have no department assigned (department_id is NULL).",
            starterSqlPg: "SELECT name, role_title FROM employees WHERE department_id IS NULL;",
            starterSqlMysql: "SELECT name, role_title FROM employees WHERE department_id IS NULL;",
            hint: "Use IS NULL, never = NULL.",
            solutionPg: "SELECT name, role_title FROM employees WHERE department_id IS NULL;",
            solutionMysql: "SELECT name, role_title FROM employees WHERE department_id IS NULL;",
          },
        ],
        [
          {
            prompt: "What does NULL = NULL evaluate to in SQL?",
            choices: ["UNKNOWN (falsy in WHERE)", "TRUE", "FALSE", "0"],
            correctIndex: 0,
            explanation: "SQL uses three-valued logic (TRUE, FALSE, UNKNOWN); NULL = NULL is UNKNOWN.",
          },
        ]
      ),
    ],
  },
  {
    slug: "aggregation",
    orderIndex: 2,
    title: "Aggregation & Grouping",
    description:
      "Summarize metrics with COUNT, SUM, AVG, MIN, MAX, GROUP BY, HAVING, and DISTINCT aggregates.",
    icon: "BarChart3",
    isDialectComparison: false,
    estimatedMinutes: 70,
    lessons: [
      makeLesson(1, "count-aggregate", "COUNT", "Count rows vs non-NULL column values accurately.", "company_hr",
        `**COUNT(*)** counts all rows including NULLs, whereas **COUNT(column)** ignores rows where \`column\` is NULL.`,
        `SELECT COUNT(*) AS total_employees, COUNT(department_id) AS assigned_dept, COUNT(manager_id) AS has_manager\nFROM employees;`,
        `SELECT COUNT(*) AS total_employees, COUNT(department_id) AS assigned_dept, COUNT(manager_id) AS has_manager\nFROM employees;`,
        [{ label: "COUNT(*) vs COUNT(col)", postgresql: "SELECT COUNT(*), COUNT(department_id) FROM employees;", mysql: "SELECT COUNT(*), COUNT(department_id) FROM employees;" }],
        [{ prompt: "Count how many reviews have a non-NULL comment.", starterSqlPg: "SELECT COUNT(comment) AS non_null_comments FROM reviews;", starterSqlMysql: "SELECT COUNT(comment) AS non_null_comments FROM reviews;", hint: "Switch dataset or test COUNT(manager_id) on employees.", solutionPg: "SELECT COUNT(manager_id) AS non_null_managers FROM employees;", solutionMysql: "SELECT COUNT(manager_id) AS non_null_managers FROM employees;" }],
        [{ prompt: "What is the difference between COUNT(*) and COUNT(col)?", choices: ["COUNT(*) counts all rows; COUNT(col) skips rows where col IS NULL.", "COUNT(*) fails on tables without a primary key.", "They are identical.", "COUNT(col) counts unique values only."], correctIndex: 0, explanation: "COUNT(expression) only increments for non-NULL values." }]
      ),
      makeLesson(2, "sum-aggregate", "SUM", "Total numeric values across filtered rows and cohorts.", "ecommerce",
        `**SUM(expr)** adds all non-NULL values in a column or expression. Always filter out cancelled orders when computing realized revenue!`,
        `SELECT SUM(total_amount) AS completed_revenue\nFROM orders\nWHERE status = 'completed';`,
        `SELECT SUM(total_amount) AS completed_revenue\nFROM orders\nWHERE status = 'completed';`,
        [{ label: "Conditional SUM", postgresql: "SELECT SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END) AS rev FROM orders;", mysql: "SELECT SUM(CASE WHEN status = 'completed' THEN total_amount ELSE 0 END) AS rev FROM orders;" }],
        [{ prompt: "Compute total completed order revenue.", starterSqlPg: "SELECT SUM(total_amount) AS revenue FROM orders WHERE status = 'completed';", starterSqlMysql: "SELECT SUM(total_amount) AS revenue FROM orders WHERE status = 'completed';", hint: "Filter WHERE status = 'completed'.", solutionPg: "SELECT SUM(total_amount) AS revenue FROM orders WHERE status = 'completed';", solutionMysql: "SELECT SUM(total_amount) AS revenue FROM orders WHERE status = 'completed';" }],
        [{ prompt: "What does SUM return if all input rows match 0 rows?", choices: ["NULL", "0", "-1", "An error"], correctIndex: 0, explanation: "Standard SQL aggregates over empty sets return NULL (except COUNT which returns 0); wrap with COALESCE(SUM(x), 0) if 0 is desired." }]
      ),
      makeLesson(3, "avg-aggregate", "AVG", "Calculate arithmetic means and beware integer/NULL pitfalls.", "company_hr",
        `**AVG(expr)** computes \`SUM(expr) / COUNT(expr)\`, automatically ignoring NULLs. If you want NULLs treated as 0 in an average, wrap the column in \`COALESCE(col, 0)\`.`,
        `SELECT ROUND(AVG(salary)::numeric, 2) AS avg_salary\nFROM employees\nWHERE status = 'active';`,
        `SELECT ROUND(AVG(salary), 2) AS avg_salary\nFROM employees\nWHERE status = 'active';`,
        [{ label: "Rounded AVG", postgresql: "SELECT ROUND(AVG(salary)::numeric, 2) FROM employees;", mysql: "SELECT ROUND(AVG(salary), 2) FROM employees;" }],
        [{ prompt: "Find the average salary of active Engineering employees (department_id = 1).", starterSqlPg: "SELECT ROUND(AVG(salary)::numeric, 2) AS avg_eng_salary FROM employees WHERE department_id = 1 AND status = 'active';", starterSqlMysql: "SELECT ROUND(AVG(salary), 2) AS avg_eng_salary FROM employees WHERE department_id = 1 AND status = 'active';", hint: "Filter department_id = 1 and status = 'active'.", solutionPg: "SELECT ROUND(AVG(salary)::numeric, 2) AS avg_eng_salary FROM employees WHERE department_id = 1 AND status = 'active';", solutionMysql: "SELECT ROUND(AVG(salary), 2) AS avg_eng_salary FROM employees WHERE department_id = 1 AND status = 'active';" }],
        [{ prompt: "How does AVG(bonus) treat rows where bonus IS NULL?", choices: ["Ignores NULL rows in both numerator and denominator", "Treats NULL as 0", "Returns NULL for the whole query", "Throws an error"], correctIndex: 0, explanation: "Aggregates skip NULL values unless wrapped in COALESCE." }]
      ),
      makeLesson(4, "min-and-max", "MIN and MAX", "Find extreme numeric, date, and alphabetical values.", "company_hr",
        `**MIN** and **MAX** work on numbers, dates, timestamps, and strings! They are fast when backed by B-tree indexes.`,
        `SELECT MIN(salary) AS min_sal, MAX(salary) AS max_sal, MIN(hire_date) AS earliest_hire\nFROM employees;`,
        `SELECT MIN(salary) AS min_sal, MAX(salary) AS max_sal, MIN(hire_date) AS earliest_hire\nFROM employees;`,
        [{ label: "Date & numeric extremes", postgresql: "SELECT MIN(hire_date), MAX(hire_date) FROM employees;", mysql: "SELECT MIN(hire_date), MAX(hire_date) FROM employees;" }],
        [{ prompt: "Find the lowest and highest salaries in the company.", starterSqlPg: "SELECT MIN(salary) AS lowest, MAX(salary) AS highest FROM employees;", starterSqlMysql: "SELECT MIN(salary) AS lowest, MAX(salary) AS highest FROM employees;", hint: "Combine MIN(salary) and MAX(salary).", solutionPg: "SELECT MIN(salary) AS lowest, MAX(salary) AS highest FROM employees;", solutionMysql: "SELECT MIN(salary) AS lowest, MAX(salary) AS highest FROM employees;" }],
        [{ prompt: "Can MIN() and MAX() be used on DATE and VARCHAR columns?", choices: ["Yes, both chronologically and lexicographically", "No, only numeric columns", "Only in PostgreSQL", "Only with GROUP BY"], correctIndex: 0, explanation: "MIN/MAX support any orderable data type." }]
      ),
      makeLesson(5, "group-by", "GROUP BY", "Split rows into summary buckets by category.", "company_hr",
        `**GROUP BY** partitions rows into groups with identical key values and collapses each group to one summary row. Both PostgreSQL and MySQL (with default \`ONLY_FULL_GROUP_BY\`) require every unaggregated SELECT column to appear in GROUP BY.`,
        `SELECT department_id, COUNT(*) AS headcount, MAX(salary) AS top_salary\nFROM employees\nWHERE department_id IS NOT NULL\nGROUP BY department_id\nORDER BY top_salary DESC;`,
        `SELECT department_id, COUNT(*) AS headcount, MAX(salary) AS top_salary\nFROM employees\nWHERE department_id IS NOT NULL\nGROUP BY department_id\nORDER BY top_salary DESC;`,
        [{ label: "Grouping by department", postgresql: "SELECT status, COUNT(*) FROM employees GROUP BY status;", mysql: "SELECT status, COUNT(*) FROM employees GROUP BY status;" }],
        [{ prompt: "Count employees per status ('active' vs 'departed').", starterSqlPg: "SELECT status, COUNT(*) AS cnt FROM employees GROUP BY status;", starterSqlMysql: "SELECT status, COUNT(*) AS cnt FROM employees GROUP BY status;", hint: "Group by status.", solutionPg: "SELECT status, COUNT(*) AS cnt FROM employees GROUP BY status;", solutionMysql: "SELECT status, COUNT(*) AS cnt FROM employees GROUP BY status;" }],
        [{ prompt: "Why does SELECT department_id, name, COUNT(*) FROM employees GROUP BY department_id fail?", choices: ["name is neither aggregated nor listed in GROUP BY", "COUNT(*) cannot follow two columns", "employees has NULLs", "GROUP BY requires HAVING"], correctIndex: 0, explanation: "Each non-grouped column has multiple values per bucket and is ambiguous without an aggregate." }]
      ),
      makeLesson(6, "having-clause", "HAVING Clause", "Filter aggregated groups after GROUP BY completes.", "company_hr",
        `Use **WHERE** to filter raw rows *before* grouping, and **HAVING** to filter group buckets *after* aggregation (e.g. \`HAVING COUNT(*) >= 3\`).`,
        `SELECT department_id, COUNT(*) AS staff_count, ROUND(AVG(salary)::numeric, 0) AS avg_sal\nFROM employees\nWHERE status = 'active'\nGROUP BY department_id\nHAVING COUNT(*) >= 2\nORDER BY avg_sal DESC;`,
        `SELECT department_id, COUNT(*) AS staff_count, ROUND(AVG(salary), 0) AS avg_sal\nFROM employees\nWHERE status = 'active'\nGROUP BY department_id\nHAVING COUNT(*) >= 2\nORDER BY avg_sal DESC;`,
        [{ label: "WHERE + GROUP BY + HAVING", postgresql: "SELECT department_id, AVG(salary) FROM employees WHERE salary > 60000 GROUP BY department_id HAVING AVG(salary) > 100000;", mysql: "SELECT department_id, AVG(salary) FROM employees WHERE salary > 60000 GROUP BY department_id HAVING AVG(salary) > 100000;" }],
        [{ prompt: "Find departments with at least 3 employees.", starterSqlPg: "SELECT department_id, COUNT(*) AS emp_count FROM employees GROUP BY department_id HAVING COUNT(*) >= 3;", starterSqlMysql: "SELECT department_id, COUNT(*) AS emp_count FROM employees GROUP BY department_id HAVING COUNT(*) >= 3;", hint: "Put COUNT(*) >= 3 inside HAVING.", solutionPg: "SELECT department_id, COUNT(*) AS emp_count FROM employees GROUP BY department_id HAVING COUNT(*) >= 3;", solutionMysql: "SELECT department_id, COUNT(*) AS emp_count FROM employees GROUP BY department_id HAVING COUNT(*) >= 3;" }],
        [{ prompt: "When should a filter go in WHERE instead of HAVING?", choices: ["Whenever it filters individual row attributes prior to grouping", "Whenever it references COUNT() or SUM()", "Never, HAVING is always faster", "Only when using ORDER BY"], correctIndex: 0, explanation: "Row-level predicates belong in WHERE so fewer rows enter the grouping step." }]
      ),
      makeLesson(7, "distinct-with-aggregates", "DISTINCT Inside Aggregates", "Compute unique counts and deduplicated sums like COUNT(DISTINCT customer_id).", "ecommerce",
        `Putting **DISTINCT** inside an aggregate function like \`COUNT(DISTINCT customer_id)\` deduplicates values *within each group* before aggregating.`,
        `SELECT\n  status,\n  COUNT(*) AS total_orders,\n  COUNT(DISTINCT customer_id) AS unique_customers\nFROM orders\nGROUP BY status;`,
        `SELECT\n  status,\n  COUNT(*) AS total_orders,\n  COUNT(DISTINCT customer_id) AS unique_customers\nFROM orders\nGROUP BY status;`,
        [{ label: "Unique buyer count", postgresql: "SELECT COUNT(DISTINCT customer_id) FROM orders WHERE status = 'completed';", mysql: "SELECT COUNT(DISTINCT customer_id) FROM orders WHERE status = 'completed';" }],
        [{ prompt: "Count total completed orders and unique customers who completed orders.", starterSqlPg: "SELECT COUNT(*) AS orders_cnt, COUNT(DISTINCT customer_id) AS unique_buyers FROM orders WHERE status = 'completed';", starterSqlMysql: "SELECT COUNT(*) AS orders_cnt, COUNT(DISTINCT customer_id) AS unique_buyers FROM orders WHERE status = 'completed';", hint: "Use COUNT(DISTINCT customer_id).", solutionPg: "SELECT COUNT(*) AS orders_cnt, COUNT(DISTINCT customer_id) AS unique_buyers FROM orders WHERE status = 'completed';", solutionMysql: "SELECT COUNT(*) AS orders_cnt, COUNT(DISTINCT customer_id) AS unique_buyers FROM orders WHERE status = 'completed';" }],
        [{ prompt: "What does COUNT(DISTINCT customer_id) compute?", choices: ["Number of unique non-NULL customer IDs", "Total rows in orders", "Only customers with 1 order", "Number of NULL customer IDs"], correctIndex: 0, explanation: "DISTINCT inside COUNT counts unique non-NULL values." }]
      ),
    ],
  },
  {
    slug: "joins",
    orderIndex: 3,
    title: "Relational Joins",
    description:
      "Connect normalized tables using primary/foreign keys, INNER, LEFT, RIGHT, FULL OUTER, CROSS, SELF, and multi-table joins.",
    icon: "GitMerge",
    isDialectComparison: false,
    estimatedMinutes: 90,
    lessons: [
      makeLesson(1, "primary-keys", "Primary Keys", "Enforce entity uniqueness and fast row lookups.", "company_hr",
        `A **PRIMARY KEY** uniquely identifies every row in a table and implicitly forbids NULLs and duplicates.`,
        `SELECT id, name, email FROM employees ORDER BY id LIMIT 5;`,
        `SELECT id, name, email FROM employees ORDER BY id LIMIT 5;`,
        [{ label: "Primary key declaration", postgresql: "CREATE TABLE t (id INTEGER PRIMARY KEY);", mysql: "CREATE TABLE t (id INT PRIMARY KEY);" }],
        [{ prompt: "Query employee id and name for id = 3.", starterSqlPg: "SELECT id, name FROM employees WHERE id = 3;", starterSqlMysql: "SELECT id, name FROM employees WHERE id = 3;", hint: "Filter by primary key id = 3.", solutionPg: "SELECT id, name FROM employees WHERE id = 3;", solutionMysql: "SELECT id, name FROM employees WHERE id = 3;" }],
        [{ prompt: "Can a primary key column contain NULL?", choices: ["No, primary keys must be UNIQUE and NOT NULL", "Yes, once per table", "Only in MySQL", "Only for composite keys"], correctIndex: 0, explanation: "Primary key constraints enforce both uniqueness and NOT NULL." }]
      ),
      makeLesson(2, "foreign-keys", "Foreign Keys", "Link child records to parent tables with referential integrity.", "company_hr",
        `A **FOREIGN KEY** references a parent table's primary or unique key, ensuring child rows point to valid parent entities.`,
        `SELECT e.name, e.department_id, d.name AS department_name\nFROM employees e\nJOIN departments d ON e.department_id = d.id\nLIMIT 6;`,
        `SELECT e.name, e.department_id, d.name AS department_name\nFROM employees e\nJOIN departments d ON e.department_id = d.id\nLIMIT 6;`,
        [{ label: "Foreign key constraint", postgresql: "dept_id INTEGER REFERENCES departments(id)", mysql: "FOREIGN KEY (dept_id) REFERENCES departments(id)" }],
        [{ prompt: "Find employees whose department_id is NULL (no parent department).", starterSqlPg: "SELECT name FROM employees WHERE department_id IS NULL;", starterSqlMysql: "SELECT name FROM employees WHERE department_id IS NULL;", hint: "Check department_id IS NULL.", solutionPg: "SELECT name FROM employees WHERE department_id IS NULL;", solutionMysql: "SELECT name FROM employees WHERE department_id IS NULL;" }],
        [{ prompt: "What does a foreign key guarantee?", choices: ["Non-NULL values in the child column exist in the referenced parent key", "Child tables cannot have more than 1 row per parent", "Automatic LEFT JOINs", "Auto-incrementing IDs"], correctIndex: 0, explanation: "Referential integrity ensures every non-NULL FK points to an existing parent row." }]
      ),
      makeLesson(3, "inner-join", "INNER JOIN", "Keep only rows that match across both tables.", "company_hr",
        `**INNER JOIN** emits a row only when the \`ON\` join predicate matches between both tables. Unmatched rows (like Nadia with \`department_id IS NULL\` or Research with 0 employees) are excluded.`,
        `SELECT e.name, d.name AS department, e.salary\nFROM employees e\nINNER JOIN departments d ON e.department_id = d.id\nORDER BY e.salary DESC;`,
        `SELECT e.name, d.name AS department, e.salary\nFROM employees e\nINNER JOIN departments d ON e.department_id = d.id\nORDER BY e.salary DESC;`,
        [{ label: "INNER JOIN syntax", postgresql: "SELECT e.name, d.name FROM employees e INNER JOIN departments d ON e.department_id = d.id;", mysql: "SELECT e.name, d.name FROM employees e INNER JOIN departments d ON e.department_id = d.id;" }],
        [{ prompt: "Join orders and customers to show order id, customer name, and total_amount for completed orders.", starterSqlPg: "SELECT o.id, c.name, o.total_amount FROM orders o INNER JOIN customers c ON o.customer_id = c.id WHERE o.status = 'completed';", starterSqlMysql: "SELECT o.id, c.name, o.total_amount FROM orders o INNER JOIN customers c ON o.customer_id = c.id WHERE o.status = 'completed';", hint: "Join on o.customer_id = c.id.", solutionPg: "SELECT o.id, c.name, o.total_amount FROM orders o INNER JOIN customers c ON o.customer_id = c.id WHERE o.status = 'completed';", solutionMysql: "SELECT o.id, c.name, o.total_amount FROM orders o INNER JOIN customers c ON o.customer_id = c.id WHERE o.status = 'completed';" }],
        [{ prompt: "In employees INNER JOIN departments, what happens to an employee with department_id = NULL?", choices: ["Excluded from results", "Included with NULL department name", "Matched to every department", "Raises an error"], correctIndex: 0, explanation: "NULL = id evaluates to UNKNOWN, so INNER JOIN excludes the row." }]
      ),
      makeLesson(4, "left-join", "LEFT JOIN", "Preserve every row from the left table, filling unmatched right columns with NULL.", "company_hr",
        `**LEFT JOIN** preserves all rows from the left table even when no matching row exists on the right. Crucial tip: filtering right-table columns in \`WHERE\` silently turns a LEFT JOIN into an INNER JOIN—put optional right-table conditions inside \`ON\` instead!`,
        `SELECT d.name AS department, COUNT(e.id) AS headcount\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.id\nGROUP BY d.id, d.name\nORDER BY headcount DESC;`,
        `SELECT d.name AS department, COUNT(e.id) AS headcount\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.id\nGROUP BY d.id, d.name\nORDER BY headcount DESC;`,
        [{ label: "Preserving 0-count departments", postgresql: "SELECT d.name, COUNT(e.id) FROM departments d LEFT JOIN employees e ON e.department_id = d.id GROUP BY d.name;", mysql: "SELECT d.name, COUNT(e.id) FROM departments d LEFT JOIN employees e ON e.department_id = d.id GROUP BY d.name;" }],
        [{ prompt: "Find departments that currently have zero employees.", starterSqlPg: "SELECT d.name FROM departments d LEFT JOIN employees e ON e.department_id = d.id WHERE e.id IS NULL;", starterSqlMysql: "SELECT d.name FROM departments d LEFT JOIN employees e ON e.department_id = d.id WHERE e.id IS NULL;", hint: "Use LEFT JOIN and check WHERE e.id IS NULL.", solutionPg: "SELECT d.name FROM departments d LEFT JOIN employees e ON e.department_id = d.id WHERE e.id IS NULL;", solutionMysql: "SELECT d.name FROM departments d LEFT JOIN employees e ON e.department_id = d.id WHERE e.id IS NULL;" }],
        [{ prompt: "Why use COUNT(e.id) instead of COUNT(*) after a LEFT JOIN?", choices: ["COUNT(e.id) returns 0 for unmatched left rows, while COUNT(*) returns 1.", "COUNT(*) fails after LEFT JOIN.", "COUNT(e.id) is only supported in PostgreSQL.", "They return the exact same number."], correctIndex: 0, explanation: "Unmatched left rows still produce 1 row with NULL right columns, so COUNT(*) counts 1 whereas COUNT(e.id) counts 0." }]
      ),
      makeLesson(5, "right-join", "RIGHT JOIN", "Preserve all rows from the right table.", "company_hr",
        `**RIGHT JOIN** is the mirror of LEFT JOIN: every row from the right table is preserved. Most SQL teams prefer rewriting RIGHT JOINs as LEFT JOINs for top-to-bottom readability.`,
        `SELECT e.name AS employee, d.name AS department\nFROM employees e\nRIGHT JOIN departments d ON e.department_id = d.id\nORDER BY d.name;`,
        `SELECT e.name AS employee, d.name AS department\nFROM employees e\nRIGHT JOIN departments d ON e.department_id = d.id\nORDER BY d.name;`,
        [{ label: "RIGHT JOIN", postgresql: "SELECT e.name, d.name FROM employees e RIGHT JOIN departments d ON e.department_id = d.id;", mysql: "SELECT e.name, d.name FROM employees e RIGHT JOIN departments d ON e.department_id = d.id;" }],
        [{ prompt: "Use RIGHT JOIN so all departments appear even without employees.", starterSqlPg: "SELECT d.name, e.name AS emp FROM employees e RIGHT JOIN departments d ON e.department_id = d.id;", starterSqlMysql: "SELECT d.name, e.name AS emp FROM employees e RIGHT JOIN departments d ON e.department_id = d.id;", hint: "Place departments on the right side of RIGHT JOIN.", solutionPg: "SELECT d.name, e.name AS emp FROM employees e RIGHT JOIN departments d ON e.department_id = d.id;", solutionMysql: "SELECT d.name, e.name AS emp FROM employees e RIGHT JOIN departments d ON e.department_id = d.id;" }],
        [{ prompt: "A RIGHT JOIN B is logically equivalent to:", choices: ["B LEFT JOIN A", "A INNER JOIN B", "B CROSS JOIN A", "A EXCEPT B"], correctIndex: 0, explanation: "Swapping table order turns RIGHT JOIN into LEFT JOIN." }]
      ),
      makeLesson(6, "full-outer-join", "FULL OUTER JOIN", "Combine all rows from both tables (and emulate it in MySQL).", "company_hr",
        `**FULL OUTER JOIN** preserves unmatched rows from *both* sides! PostgreSQL supports \`FULL OUTER JOIN\` natively; MySQL 8.0 does not have a \`FULL OUTER JOIN\` keyword—you emulate it with \`LEFT JOIN ... UNION ALL ... RIGHT JOIN ... WHERE left.key IS NULL\`.`,
        `SELECT e.name AS employee, d.name AS department\nFROM employees e\nFULL OUTER JOIN departments d ON e.department_id = d.id\nORDER BY d.name NULLS LAST, e.name;`,
        `SELECT e.name AS employee, d.name AS department\nFROM employees e LEFT JOIN departments d ON e.department_id = d.id\nUNION ALL\nSELECT e.name AS employee, d.name AS department\nFROM employees e RIGHT JOIN departments d ON e.department_id = d.id\nWHERE e.id IS NULL;`,
        [
          {
            label: "FULL OUTER JOIN (PG vs MySQL)",
            postgresql: "SELECT e.name, d.name FROM employees e FULL OUTER JOIN departments d ON e.department_id = d.id;",
            mysql: "SELECT e.name, d.name FROM employees e LEFT JOIN departments d ON e.department_id = d.id UNION ALL SELECT e.name, d.name FROM employees e RIGHT JOIN departments d ON e.department_id = d.id WHERE e.id IS NULL;",
            note: "MySQL 8.0 requires UNION emulation for FULL OUTER JOIN.",
          },
        ],
        [{ prompt: "Write a FULL OUTER JOIN (or MySQL UNION equivalent) between employees and departments.", starterSqlPg: "SELECT e.name, d.name AS department FROM employees e FULL OUTER JOIN departments d ON e.department_id = d.id;", starterSqlMysql: "SELECT e.name, d.name AS department FROM employees e LEFT JOIN departments d ON e.department_id = d.id UNION ALL SELECT e.name, d.name AS department FROM employees e RIGHT JOIN departments d ON e.department_id = d.id WHERE e.id IS NULL;", hint: "Watch for both Nadia (no department) and Research (no employees).", solutionPg: "SELECT e.name, d.name AS department FROM employees e FULL OUTER JOIN departments d ON e.department_id = d.id;", solutionMysql: "SELECT e.name, d.name AS department FROM employees e LEFT JOIN departments d ON e.department_id = d.id UNION ALL SELECT e.name, d.name AS department FROM employees e RIGHT JOIN departments d ON e.department_id = d.id WHERE e.id IS NULL;" }],
        [{ prompt: "How do you write a FULL OUTER JOIN in MySQL 8.0?", choices: ["Combine LEFT JOIN and an anti-joined RIGHT JOIN using UNION / UNION ALL", "Use FULL OUTER JOIN directly", "Use CROSS JOIN", "It is impossible in MySQL"], correctIndex: 0, explanation: "MySQL lacks FULL OUTER JOIN syntax and uses LEFT JOIN UNION RIGHT JOIN WHERE left.id IS NULL." }]
      ),
      makeLesson(7, "cross-join", "CROSS JOIN", "Compute Cartesian products intentionally for matrices and calendars.", "ecommerce",
        `**CROSS JOIN** pairs every row of table A with every row of table B ($M \\times N$ rows), useful for building dimension grids (e.g., all months $\\times$ all categories before left-joining sales).`,
        `SELECT c.name AS category, s.segment\nFROM categories c\nCROSS JOIN (SELECT DISTINCT segment FROM customers) s\nORDER BY c.name, s.segment;`,
        `SELECT c.name AS category, s.segment\nFROM categories c\nCROSS JOIN (SELECT DISTINCT segment FROM customers) s\nORDER BY c.name, s.segment;`,
        [{ label: "Cartesian grid", postgresql: "SELECT c.name, p.name FROM categories c CROSS JOIN products p;", mysql: "SELECT c.name, p.name FROM categories c CROSS JOIN products p;" }],
        [{ prompt: "Pair every department with every work_mode ('onsite', 'remote').", starterSqlPg: "SELECT d.name, m.mode FROM departments d CROSS JOIN (SELECT 'onsite' AS mode UNION ALL SELECT 'remote') m;", starterSqlMysql: "SELECT d.name, m.mode FROM departments d CROSS JOIN (SELECT 'onsite' AS mode UNION ALL SELECT 'remote') m;", hint: "Use CROSS JOIN without an ON clause.", solutionPg: "SELECT d.name, m.mode FROM departments d CROSS JOIN (SELECT 'onsite' AS mode UNION ALL SELECT 'remote') m;", solutionMysql: "SELECT d.name, m.mode FROM departments d CROSS JOIN (SELECT 'onsite' AS mode UNION ALL SELECT 'remote') m;" }],
        [{ prompt: "If Table A has 4 rows and Table B has 5 rows, how many rows does A CROSS JOIN B return?", choices: ["20", "9", "4", "5"], correctIndex: 0, explanation: "Cartesian product produces 4 * 5 = 20 combinations." }]
      ),
      makeLesson(8, "self-join", "SELF JOIN", "Join a table to itself for hierarchies, managers, and peer comparisons.", "company_hr",
        `A **SELF JOIN** aliases the same table twice (e.g., \`employees e\` and \`employees m\`) to traverse organizational hierarchies or compare pairs of rows.`,
        `SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS manager_salary\nFROM employees e\nJOIN employees m ON e.manager_id = m.id\nORDER BY e.name;`,
        `SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS manager_salary\nFROM employees e\nJOIN employees m ON e.manager_id = m.id\nORDER BY e.name;`,
        [{ label: "Employee-Manager comparison", postgresql: "SELECT e.name FROM employees e JOIN employees m ON e.manager_id = m.id WHERE e.salary > m.salary;", mysql: "SELECT e.name FROM employees e JOIN employees m ON e.manager_id = m.id WHERE e.salary > m.salary;" }],
        [{ prompt: "Find employees who earn strictly more than their direct manager.", starterSqlPg: "SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS mgr_salary FROM employees e JOIN employees m ON e.manager_id = m.id WHERE e.salary > m.salary;", starterSqlMysql: "SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS mgr_salary FROM employees e JOIN employees m ON e.manager_id = m.id WHERE e.salary > m.salary;", hint: "Join employees e to employees m ON e.manager_id = m.id.", solutionPg: "SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS mgr_salary FROM employees e JOIN employees m ON e.manager_id = m.id WHERE e.salary > m.salary;", solutionMysql: "SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS mgr_salary FROM employees e JOIN employees m ON e.manager_id = m.id WHERE e.salary > m.salary;" }],
        [{ prompt: "Why must table aliases be used in a SELF JOIN?", choices: ["To distinguish column references between the two instances of the same table", "Because SQL forbids joins on primary keys", "Only MySQL requires aliases", "To disable indexes"], correctIndex: 0, explanation: "Distinct aliases prevent ambiguous column errors." }]
      ),
      makeLesson(9, "multiple-table-joins", "Multiple Table Joins", "Chain 3+ tables cleanly while watching join fan-out.", "ecommerce",
        `Joining 3+ tables lets you connect customers -> orders -> order_items -> products -> categories. Beware **join fan-out**: joining an order header to multiple \`order_items\` duplicates \`orders.total_amount\` if you sum header totals after joining line items!`,
        `SELECT\n  cat.name AS category,\n  SUM(oi.quantity * oi.unit_price) AS line_revenue\nFROM categories cat\nJOIN products p ON p.category_id = cat.id\nJOIN order_items oi ON oi.product_id = p.id\nJOIN orders o ON o.id = oi.order_id\nWHERE o.status = 'completed'\nGROUP BY cat.id, cat.name\nORDER BY line_revenue DESC;`,
        `SELECT\n  cat.name AS category,\n  SUM(oi.quantity * oi.unit_price) AS line_revenue\nFROM categories cat\nJOIN products p ON p.category_id = cat.id\nJOIN order_items oi ON oi.product_id = p.id\nJOIN orders o ON o.id = oi.order_id\nWHERE o.status = 'completed'\nGROUP BY cat.id, cat.name\nORDER BY line_revenue DESC;`,
        [{ label: "4-table analytical join", postgresql: "SELECT c.name, o.id, p.name FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id;", mysql: "SELECT c.name, o.id, p.name FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id;" }],
        [{ prompt: "List customer name, product name, and quantity for completed orders.", starterSqlPg: "SELECT c.name AS customer, p.name AS product, oi.quantity FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.status = 'completed';", starterSqlMysql: "SELECT c.name AS customer, p.name AS product, oi.quantity FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.status = 'completed';", hint: "Chain customers -> orders -> order_items -> products.", solutionPg: "SELECT c.name AS customer, p.name AS product, oi.quantity FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.status = 'completed';", solutionMysql: "SELECT c.name AS customer, p.name AS product, oi.quantity FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.status = 'completed';" }],
        [{ prompt: "What is join fan-out?", choices: ["Row multiplication when a 1-to-many join duplicates parent columns", "A query optimizer crash", "An index scan optimization", "Sorting across partitions"], correctIndex: 0, explanation: "Joining parent totals to child line items multiplies parent amounts; aggregate line items or pre-aggregate before joining." }]
      ),
    ],
  },
  {
    slug: "advanced-queries",
    orderIndex: 4,
    title: "Advanced Queries & CTEs",
    description:
      "Write nested subqueries, correlated filters, EXISTS/NOT EXISTS, ANY/ALL, CTEs, recursive hierarchies, and CASE WHEN logic.",
    icon: "Layers",
    isDialectComparison: false,
    estimatedMinutes: 85,
    lessons: [
      makeLesson(1, "subqueries", "Subqueries", "Nest scalar, column, and derived-table queries inside SELECT/WHERE/FROM.", "company_hr",
        `A **subquery** is a query nested inside another query. Scalar subqueries return a single value, whereas derived tables in \`FROM\` act like inline temporary views.`,
        `SELECT name, salary\nFROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees)\nORDER BY salary DESC;`,
        `SELECT name, salary\nFROM employees\nWHERE salary > (SELECT AVG(salary) FROM employees)\nORDER BY salary DESC;`,
        [{ label: "Scalar subquery in WHERE", postgresql: "SELECT name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees);", mysql: "SELECT name, salary FROM employees WHERE salary > (SELECT AVG(salary) FROM employees);" }],
        [{ prompt: "Find products priced above the average product price.", starterSqlPg: "SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);", starterSqlMysql: "SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);", hint: "Compare price > (SELECT AVG(price) FROM products).", solutionPg: "SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);", solutionMysql: "SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products);" }],
        [{ prompt: "When does a scalar subquery fail at runtime?", choices: ["When it returns more than one row", "When it returns 0 rows", "When used inside WHERE", "When used with AVG()"], correctIndex: 0, explanation: "A scalar subquery must return at most 1 row and 1 column." }]
      ),
      makeLesson(2, "correlated-subqueries", "Correlated Subqueries", "Reference outer-row attributes inside inner queries.", "company_hr",
        `A **correlated subquery** references a column from the outer query (e.g. \`e2.department_id = e1.department_id\`), evaluating per outer row (often optimized to a semi-join or window function by the planner).`,
        `SELECT e1.name, e1.department_id, e1.salary\nFROM employees e1\nWHERE e1.salary > (\n  SELECT AVG(e2.salary)\n  FROM employees e2\n  WHERE e2.department_id = e1.department_id\n)\nORDER BY e1.department_id, e1.salary DESC;`,
        `SELECT e1.name, e1.department_id, e1.salary\nFROM employees e1\nWHERE e1.salary > (\n  SELECT AVG(e2.salary)\n  FROM employees e2\n  WHERE e2.department_id = e1.department_id\n)\nORDER BY e1.department_id, e1.salary DESC;`,
        [{ label: "Per-department benchmark", postgresql: "SELECT e1.name FROM employees e1 WHERE e1.salary > (SELECT AVG(e2.salary) FROM employees e2 WHERE e2.department_id = e1.department_id);", mysql: "SELECT e1.name FROM employees e1 WHERE e1.salary > (SELECT AVG(e2.salary) FROM employees e2 WHERE e2.department_id = e1.department_id);" }],
        [{ prompt: "Find employees earning the maximum salary in their own department.", starterSqlPg: "SELECT e1.name, e1.department_id, e1.salary FROM employees e1 WHERE e1.salary = (SELECT MAX(e2.salary) FROM employees e2 WHERE e2.department_id = e1.department_id);", starterSqlMysql: "SELECT e1.name, e1.department_id, e1.salary FROM employees e1 WHERE e1.salary = (SELECT MAX(e2.salary) FROM employees e2 WHERE e2.department_id = e1.department_id);", hint: "Compare e1.salary = (SELECT MAX(e2.salary) ... WHERE e2.department_id = e1.department_id).", solutionPg: "SELECT e1.name, e1.department_id, e1.salary FROM employees e1 WHERE e1.salary = (SELECT MAX(e2.salary) FROM employees e2 WHERE e2.department_id = e1.department_id);", solutionMysql: "SELECT e1.name, e1.department_id, e1.salary FROM employees e1 WHERE e1.salary = (SELECT MAX(e2.salary) FROM employees e2 WHERE e2.department_id = e1.department_id);" }],
        [{ prompt: "What distinguishes a correlated subquery from a regular subquery?", choices: ["It references at least one column from the outer query.", "It must use LIMIT 1.", "It always runs faster than JOINs.", "It cannot use aggregates."], correctIndex: 0, explanation: "A correlated subquery depends on values from each outer row." }]
      ),
      makeLesson(3, "exists-operator", "EXISTS Semi-Joins", "Check existence efficiently without row duplication.", "ecommerce",
        `**EXISTS** stops scanning as soon as one matching inner row is found and avoids duplicate outer rows when multiple child matches exist!`,
        `SELECT c.id, c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id AND o.status = 'completed'\n);`,
        `SELECT c.id, c.name\nFROM customers c\nWHERE EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id AND o.status = 'completed'\n);`,
        [{ label: "Semi-join with EXISTS", postgresql: "SELECT name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);", mysql: "SELECT name FROM customers c WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);" }],
        [{ prompt: "Find departments that have at least one active employee earning over 150000.", starterSqlPg: "SELECT d.name FROM departments d WHERE EXISTS (SELECT 1 FROM employees e WHERE e.department_id = d.id AND e.salary > 150000);", starterSqlMysql: "SELECT d.name FROM departments d WHERE EXISTS (SELECT 1 FROM employees e WHERE e.department_id = d.id AND e.salary > 150000);", hint: "Correlate e.department_id = d.id inside EXISTS.", solutionPg: "SELECT d.name FROM departments d WHERE EXISTS (SELECT 1 FROM employees e WHERE e.department_id = d.id AND e.salary > 150000);", solutionMysql: "SELECT d.name FROM departments d WHERE EXISTS (SELECT 1 FROM employees e WHERE e.department_id = d.id AND e.salary > 150000);" }],
        [{ prompt: "Why is EXISTS often safer than JOIN when checking if a customer has orders?", choices: ["EXISTS won't duplicate customer rows if a customer has multiple orders.", "JOIN cannot filter boolean values.", "EXISTS sorts automatically.", "JOIN doesn't support WHERE."], correctIndex: 0, explanation: "EXISTS is a semi-join that returns at most one copy of each outer row." }]
      ),
      makeLesson(4, "not-exists", "NOT EXISTS vs NOT IN", "Write NULL-safe anti-joins using NOT EXISTS.", "ecommerce",
        `Never use \`NOT IN (SELECT col ...)\` when \`col\` can contain NULLs—a single NULL causes \`NOT IN\` to return **0 rows**! **NOT EXISTS** is immune to NULL traps.`,
        `SELECT c.id, c.name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id AND o.status = 'completed'\n);`,
        `SELECT c.id, c.name\nFROM customers c\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders o\n  WHERE o.customer_id = c.id AND o.status = 'completed'\n);`,
        [{ label: "NULL-safe anti-join", postgresql: "SELECT c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);", mysql: "SELECT c.name FROM customers c WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id);" }],
        [{ prompt: "Find products that have never been reviewed.", starterSqlPg: "SELECT p.name FROM products p WHERE NOT EXISTS (SELECT 1 FROM reviews r WHERE r.product_id = p.id);", starterSqlMysql: "SELECT p.name FROM products p WHERE NOT EXISTS (SELECT 1 FROM reviews r WHERE r.product_id = p.id);", hint: "Check NOT EXISTS against reviews r WHERE r.product_id = p.id.", solutionPg: "SELECT p.name FROM products p WHERE NOT EXISTS (SELECT 1 FROM reviews r WHERE r.product_id = p.id);", solutionMysql: "SELECT p.name FROM products p WHERE NOT EXISTS (SELECT 1 FROM reviews r WHERE r.product_id = p.id);" }],
        [{ prompt: "What happens if SELECT id FROM employees WHERE id NOT IN (SELECT manager_id FROM employees) runs and manager_id has a NULL?", choices: ["It returns 0 rows!", "It ignores the NULL", "It returns all rows", "It raises a type error"], correctIndex: 0, explanation: "x NOT IN (1, NULL) expands to x <> 1 AND x <> NULL, which evaluates to UNKNOWN." }]
      ),
      makeLesson(5, "any-and-all", "ANY and ALL", "Compare a value against every or any value returned by a subquery.", "company_hr",
        `**> ALL (subquery)** means strictly greater than the maximum non-empty subquery value; **= ANY (subquery)** behaves like \`IN\`.`,
        `SELECT name, salary\nFROM employees\nWHERE salary > ALL (\n  SELECT salary FROM employees WHERE department_id = 5\n)\nORDER BY salary;`,
        `SELECT name, salary\nFROM employees\nWHERE salary > ALL (\n  SELECT salary FROM employees WHERE department_id = 5\n)\nORDER BY salary;`,
        [{ label: "Comparing against ALL", postgresql: "SELECT name FROM employees WHERE salary > ALL (SELECT salary FROM employees WHERE department_id = 5);", mysql: "SELECT name FROM employees WHERE salary > ALL (SELECT salary FROM employees WHERE department_id = 5);" }],
        [{ prompt: "Find employees earning more than ANY employee in Engineering (department_id = 1).", starterSqlPg: "SELECT name, salary FROM employees WHERE salary > ANY (SELECT salary FROM employees WHERE department_id = 1);", starterSqlMysql: "SELECT name, salary FROM employees WHERE salary > ANY (SELECT salary FROM employees WHERE department_id = 1);", hint: "Use > ANY (subquery).", solutionPg: "SELECT name, salary FROM employees WHERE salary > ANY (SELECT salary FROM employees WHERE department_id = 1);", solutionMysql: "SELECT name, salary FROM employees WHERE salary > ANY (SELECT salary FROM employees WHERE department_id = 1);" }],
        [{ prompt: "Which expression is equivalent to x = ANY (SELECT y FROM t)?", choices: ["x IN (SELECT y FROM t)", "x NOT IN (SELECT y FROM t)", "x = (SELECT MAX(y) FROM t)", "EXISTS (SELECT 1 FROM t)"], correctIndex: 0, explanation: "= ANY matches if x equals at least one value returned by the subquery." }]
      ),
      makeLesson(6, "common-table-expressions", "Common Table Expressions (CTEs)", "Structure readable multi-step SQL pipelines with WITH.", "ecommerce",
        `A **CTE** (\`WITH cte_name AS (...)\`) breaks complex nested subqueries into clean, readable sequential blocks you can inspect and reuse within one query.`,
        `WITH customer_spend AS (\n  SELECT customer_id, SUM(total_amount) AS spent\n  FROM orders\n  WHERE status = 'completed'\n  GROUP BY customer_id\n)\nSELECT c.name, COALESCE(cs.spent, 0) AS total_spent\nFROM customers c\nLEFT JOIN customer_spend cs ON cs.customer_id = c.id\nORDER BY total_spent DESC;`,
        `WITH customer_spend AS (\n  SELECT customer_id, SUM(total_amount) AS spent\n  FROM orders\n  WHERE status = 'completed'\n  GROUP BY customer_id\n)\nSELECT c.name, COALESCE(cs.spent, 0) AS total_spent\nFROM customers c\nLEFT JOIN customer_spend cs ON cs.customer_id = c.id\nORDER BY total_spent DESC;`,
        [{ label: "Chained CTEs", postgresql: "WITH a AS (SELECT ...), b AS (SELECT ... FROM a) SELECT * FROM b;", mysql: "WITH a AS (SELECT ...), b AS (SELECT ... FROM a) SELECT * FROM b;" }],
        [{ prompt: "Use a CTE to calculate department averages, then join back to departments.", starterSqlPg: "WITH dept_avg AS (SELECT department_id, ROUND(AVG(salary)::numeric, 0) AS avg_sal FROM employees GROUP BY department_id) SELECT d.name, da.avg_sal FROM departments d JOIN dept_avg da ON da.department_id = d.id;", starterSqlMysql: "WITH dept_avg AS (SELECT department_id, ROUND(AVG(salary), 0) AS avg_sal FROM employees GROUP BY department_id) SELECT d.name, da.avg_sal FROM departments d JOIN dept_avg da ON da.department_id = d.id;", hint: "Define WITH dept_avg AS (...) first.", solutionPg: "WITH dept_avg AS (SELECT department_id, ROUND(AVG(salary)::numeric, 0) AS avg_sal FROM employees GROUP BY department_id) SELECT d.name, da.avg_sal FROM departments d JOIN dept_avg da ON da.department_id = d.id;", solutionMysql: "WITH dept_avg AS (SELECT department_id, ROUND(AVG(salary), 0) AS avg_sal FROM employees GROUP BY department_id) SELECT d.name, da.avg_sal FROM departments d JOIN dept_avg da ON da.department_id = d.id;" }],
        [{ prompt: "Does a CTE persist in the database after the query finishes?", choices: ["No, it exists only for that single statement", "Yes, like a permanent view", "Only in MySQL", "Only if COMMIT is called"], correctIndex: 0, explanation: "CTEs are statement-scoped temporary named result sets." }]
      ),
      makeLesson(7, "recursive-ctes", "Recursive CTEs", "Traverse trees, org charts, and generate number/date series.", "company_hr",
        `A **WITH RECURSIVE** CTE has an *anchor member* and a *recursive member* joined by \`UNION ALL\`. It repeats until the recursive step yields 0 rows—ideal for org hierarchies and date spines!`,
        `WITH RECURSIVE org_tree AS (\n  SELECT id, name, manager_id, 0 AS depth\n  FROM employees\n  WHERE id = 1\n  UNION ALL\n  SELECT e.id, e.name, e.manager_id, t.depth + 1\n  FROM employees e\n  JOIN org_tree t ON e.manager_id = t.id\n)\nSELECT id, name, depth FROM org_tree ORDER BY depth, id;`,
        `WITH RECURSIVE org_tree AS (\n  SELECT id, name, manager_id, 0 AS depth\n  FROM employees\n  WHERE id = 1\n  UNION ALL\n  SELECT e.id, e.name, e.manager_id, t.depth + 1\n  FROM employees e\n  JOIN org_tree t ON e.manager_id = t.id\n)\nSELECT id, name, depth FROM org_tree ORDER BY depth, id;`,
        [{ label: "Generate sequence 1..5", postgresql: "WITH RECURSIVE nums AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM nums WHERE n < 5) SELECT * FROM nums;", mysql: "WITH RECURSIVE nums AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM nums WHERE n < 5) SELECT * FROM nums;" }],
        [{ prompt: "Use WITH RECURSIVE to generate numbers 1 through 10.", starterSqlPg: "WITH RECURSIVE seq AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM seq WHERE n < 10) SELECT * FROM seq;", starterSqlMysql: "WITH RECURSIVE seq AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM seq WHERE n < 10) SELECT * FROM seq;", hint: "Always include a termination condition (WHERE n < 10).", solutionPg: "WITH RECURSIVE seq AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM seq WHERE n < 10) SELECT * FROM seq;", solutionMysql: "WITH RECURSIVE seq AS (SELECT 1 AS n UNION ALL SELECT n + 1 FROM seq WHERE n < 10) SELECT * FROM seq;" }],
        [{ prompt: "What happens if a recursive CTE lacks a termination condition?", choices: ["Infinite loop until max recursion depth / timeout aborts it", "SQL automatically stops at 10 rows", "It returns 0 rows", "It skips the UNION ALL"], correctIndex: 0, explanation: "Always cap recursion with a WHERE clause or cycle check." }]
      ),
      makeLesson(8, "case-when", "CASE WHEN Conditional Logic", "Bucket values and compute conditional aggregations (pivots).", "company_hr",
        `**CASE WHEN ... THEN ... ELSE ... END** brings conditional branching into SELECT, WHERE, ORDER BY, and inside \`SUM(CASE WHEN ...)\` for pivoting rows into columns!`,
        `SELECT\n  name,\n  salary,\n  CASE\n    WHEN salary >= 150000 THEN 'Executive'\n    WHEN salary >= 100000 THEN 'Senior'\n    ELSE 'Core'\n  END AS compensation_band\nFROM employees\nORDER BY salary DESC;`,
        `SELECT\n  name,\n  salary,\n  CASE\n    WHEN salary >= 150000 THEN 'Executive'\n    WHEN salary >= 100000 THEN 'Senior'\n    ELSE 'Core'\n  END AS compensation_band\nFROM employees\nORDER BY salary DESC;`,
        [{ label: "Conditional count pivot", postgresql: "SELECT COUNT(CASE WHEN status='active' THEN 1 END) AS active_cnt, COUNT(CASE WHEN status='departed' THEN 1 END) AS departed_cnt FROM employees;", mysql: "SELECT COUNT(CASE WHEN status='active' THEN 1 END) AS active_cnt, COUNT(CASE WHEN status='departed' THEN 1 END) AS departed_cnt FROM employees;" }],
        [{ prompt: "Count completed vs cancelled orders in a single row using CASE WHEN.", starterSqlPg: "SELECT SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_cnt, SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_cnt FROM orders;", starterSqlMysql: "SELECT SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_cnt, SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_cnt FROM orders;", hint: "Sum 1 when condition matches, else 0.", solutionPg: "SELECT SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_cnt, SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_cnt FROM orders;", solutionMysql: "SELECT SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_cnt, SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_cnt FROM orders;" }],
        [{ prompt: "What does CASE WHEN return if no WHEN branch matches and ELSE is omitted?", choices: ["NULL", "FALSE", "0", "An error"], correctIndex: 0, explanation: "Omitted ELSE clauses default to NULL." }]
      ),
    ],
  },
];
