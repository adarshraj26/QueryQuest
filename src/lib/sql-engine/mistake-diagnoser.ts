export interface MistakeDiagnosis {
  id: string;
  title: string;
  severity: "error" | "tip";
  explanation: string;
  badSnippet?: string;
  fixSnippet?: string;
}

/**
 * Inspects a user's SQL query + optional engine error message and returns
 * crisp, beginner-friendly visual diagnostic cards explaining WHAT went wrong and HOW to fix it.
 */
export function diagnoseSqlMistake(
  sql: string,
  errorMessage?: string | null,
  engine: "postgresql" | "mysql" = "postgresql"
): MistakeDiagnosis[] {
  const out: MistakeDiagnosis[] = [];
  const trimmed = sql.trim();
  const err = (errorMessage ?? "").toLowerCase();

  // 1. Comparing with = NULL or != NULL
  if (/(?:=|!=|<>)\s*null\b/i.test(trimmed)) {
    out.push({
      id: "null-equality",
      title: "Using = NULL instead of IS NULL",
      severity: "error",
      explanation:
        "In SQL, NULL means \"unknown\". Comparing anything with = NULL or != NULL always evaluates to UNKNOWN, never TRUE.",
      badSnippet: "WHERE department_id = NULL",
      fixSnippet: "WHERE department_id IS NULL",
    });
  }

  // 2. Aggregate function inside WHERE clause
  if (
    /aggregates are not allowed in where|invalid use of group function/i.test(err) ||
    /\bWHERE\b[\s\S]*\b(?:COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(trimmed)
  ) {
    out.push({
      id: "agg-in-where",
      title: "Aggregate function inside WHERE",
      severity: "error",
      explanation:
        "WHERE filters individual rows BEFORE grouping exists. Move aggregate checks like COUNT(*) > 2 or AVG(salary) > 90000 into a HAVING clause after GROUP BY.",
      badSnippet: "WHERE AVG(salary) > 90000",
      fixSnippet: "GROUP BY department_id\nHAVING AVG(salary) > 90000",
    });
  }

  // 3. Missing GROUP BY column
  if (
    /must appear in the group by clause/i.test(err) ||
    /not in group by clause|only_full_group_by/i.test(err)
  ) {
    out.push({
      id: "missing-group-by",
      title: "Un-grouped column in SELECT",
      severity: "error",
      explanation:
        "Every non-aggregated column listed in SELECT must also appear in your GROUP BY clause so SQL knows how to collapse rows into each bucket.",
      badSnippet: "SELECT department_id, name, COUNT(*)\nFROM employees\nGROUP BY department_id;",
      fixSnippet: "SELECT department_id, COUNT(*)\nFROM employees\nGROUP BY department_id;",
    });
  }

  // 4. Semicolon placed before FROM / WHERE / ORDER BY
  if (/;\s*(FROM|WHERE|GROUP\s+BY|HAVING|ORDER\s+BY|LIMIT|JOIN)\b/i.test(trimmed)) {
    out.push({
      id: "early-semicolon",
      title: "Semicolon ended the query too early",
      severity: "error",
      explanation:
        "A semicolon (;) tells the database your entire query is finished. Move it strictly to the very end after LIMIT/ORDER BY.",
      badSnippet: "SELECT name, salary;\nFROM employees;",
      fixSnippet: "SELECT name, salary\nFROM employees;",
    });
  }

  // 5. Using SELECT alias inside WHERE
  if (/column ".*" does not exist|unknown column/i.test(err) && /\bAS\s+\w+/i.test(trimmed) && /\bWHERE\b/i.test(trimmed)) {
    out.push({
      id: "alias-in-where",
      title: "Using a column alias inside WHERE",
      severity: "tip",
      explanation:
        "SQL runs WHERE before SELECT, so aliases created with AS do not exist yet during filtering. Repeat the expression in WHERE or wrap your query in a CTE.",
      badSnippet: "SELECT salary * 12 AS annual FROM employees WHERE annual > 100000;",
      fixSnippet: "SELECT salary * 12 AS annual FROM employees WHERE salary * 12 > 100000;",
    });
  }

  // 6. JOIN missing ON condition (accidental Cartesian fan-out)
  if (/\b(?:INNER|LEFT|RIGHT|FULL)\s+JOIN\s+\w+(?:\s+\w+)?\s*(?:WHERE|GROUP|ORDER|LIMIT|;|$)/i.test(trimmed)) {
    out.push({
      id: "join-missing-on",
      title: "JOIN is missing an ON condition",
      severity: "error",
      explanation:
        "Without ON table_a.fk = table_b.pk, SQL doesn't know how rows match across tables — risking an accidental Cartesian product.",
      badSnippet: "FROM employees e INNER JOIN departments d",
      fixSnippet: "FROM employees e INNER JOIN departments d ON e.department_id = d.id",
    });
  }

  // 7. Dialect mismatch hints (PostgreSQL vs MySQL)
  if (engine === "mysql" && (/\bILIKE\b/i.test(trimmed) || /::\w+/.test(trimmed))) {
    out.push({
      id: "pg-syntax-in-mysql",
      title: "PostgreSQL syntax used inside MySQL 8.0",
      severity: "error",
      explanation:
        "ILIKE and ::type casts are PostgreSQL-specific. In MySQL 8.0, use LIKE (case-insensitive by default collation) and CAST(expr AS type).",
      badSnippet: "WHERE name ILIKE '%a%'",
      fixSnippet: "WHERE LOWER(name) LIKE '%a%'",
    });
  }

  if (engine === "postgresql" && /\b(?:IFNULL|GROUP_CONCAT|DATE_FORMAT)\s*\(/i.test(trimmed)) {
    out.push({
      id: "mysql-syntax-in-pg",
      title: "MySQL function used inside PostgreSQL",
      severity: "error",
      explanation:
        "Switch IFNULL → COALESCE, GROUP_CONCAT → STRING_AGG, and DATE_FORMAT → TO_CHAR when running in PostgreSQL.",
      badSnippet: "SELECT IFNULL(department_id, 0)",
      fixSnippet: "SELECT COALESCE(department_id, 0)",
    });
  }

  // 8. Double-quoted string literal hint for PostgreSQL
  if (engine === "postgresql" && /WHERE\s+[\w.]+\s*=\s*"[^"]+"/i.test(trimmed)) {
    out.push({
      id: "double-quotes-string",
      title: "Use single quotes for text values",
      severity: "error",
      explanation:
        "In PostgreSQL, double quotes (\"active\") mean a column name, while single quotes ('active') mean a text value.",
      badSnippet: "WHERE status = \"active\"",
      fixSnippet: "WHERE status = 'active'",
    });
  }

  return out;
}
