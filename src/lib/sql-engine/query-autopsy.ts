export interface AutopsyReport {
  headline: string;
  culpritClause: string;
  severity: "critical" | "high" | "medium";
  userExpected: string;
  actualBehavior: string;
  rootCause: string;
  correctedSql: string;
  patternTag: string;
}

/**
 * Performs a structured SQL Query Autopsy comparing a user's failing query
 * against optional engine error messages and classic semantic SQL traps.
 */
export function runQueryAutopsy(
  sql: string,
  errorMessage?: string | null,
  expectedHint?: string
): AutopsyReport {
  const clean = sql.trim();
  const err = (errorMessage ?? "").toLowerCase();

  // Trap 1: LEFT JOIN silently turned into INNER JOIN by a WHERE filter on the right table
  const leftJoinMatch = clean.match(/\bLEFT\s+(?:OUTER\s+)?JOIN\s+[\w."`]+\s+(?:AS\s+)?([a-zA-Z_][\w]*)\s+ON\b/i);
  if (leftJoinMatch) {
    const rightAlias = leftJoinMatch[1];
    const whereBlock = clean.match(/\bWHERE\b([\s\S]*?)(?:\bGROUP\b|\bHAVING\b|\bORDER\b|\bLIMIT\b|;|$)/i)?.[1] ?? "";
    const rightFilterRegex = new RegExp(`\\b${rightAlias}\\.[a-zA-Z_][\\w]*\\s*(?:=|!=|<>|>|<|IN|LIKE)`, "i");
    if (rightFilterRegex.test(whereBlock) && !new RegExp(`\\b${rightAlias}\\.[a-zA-Z_][\\w]*\\s+IS\\s+NULL`, "i").test(whereBlock)) {
      return {
        headline: "LEFT JOIN accidentally behaved like an INNER JOIN",
        culpritClause: `WHERE (filtering right table alias "${rightAlias}")`,
        severity: "critical",
        userExpected: "Keep all left-table rows, showing NULL where no right-table match existed.",
        actualBehavior: `Every unmatched row had ${rightAlias}.* = NULL, so your WHERE condition rejected them and dropped those left-table rows!`,
        rootCause:
          "Filtering a right-side column inside WHERE eliminates NULL-padded outer rows after the join completes.",
        correctedSql: clean.replace(
          new RegExp(`(\\bWHERE\\b[\\s\\S]*?)(${rightAlias}\\.[\\w]+\\s*(?:=|!=|<>|>|<)\\s*[^\\s;]+)`, "i"),
          "-- Move right-table condition into the LEFT JOIN ... ON clause:\n-- ON ... AND $2\n$1"
        ),
        patternTag: "LEFT JOIN vs WHERE",
      };
    }
  }

  // Trap 2: = NULL / != NULL
  if (/(?:=|!=|<>)\s*null\b/i.test(clean)) {
    return {
      headline: "NULL equality comparison always returns zero rows",
      culpritClause: "WHERE (= NULL / != NULL)",
      severity: "critical",
      userExpected: "Match rows whose column value is empty/missing (NULL).",
      actualBehavior: "SQL evaluates `col = NULL` to UNKNOWN for every row — even when `col` IS NULL.",
      rootCause: "In three-valued SQL logic (TRUE, FALSE, UNKNOWN), NULL is never equal to anything, including itself.",
      correctedSql: clean
        .replace(/(!=|<>)\s*null\b/gi, "IS NOT NULL")
        .replace(/=\s*null\b/gi, "IS NULL"),
      patternTag: "NULL Handling",
    };
  }

  // Trap 3: Aggregate function inside WHERE
  if (
    /aggregates are not allowed in where|invalid use of group function/i.test(err) ||
    /\bWHERE\b[\s\S]*\b(?:COUNT|SUM|AVG|MIN|MAX)\s*\(/i.test(clean)
  ) {
    return {
      headline: "Aggregate check placed inside WHERE instead of HAVING",
      culpritClause: "WHERE",
      severity: "high",
      userExpected: "Keep only groups whose SUM/AVG/COUNT passes the threshold.",
      actualBehavior: "The database rejected the query because aggregates don't exist yet during the WHERE step.",
      rootCause: "Logical execution order runs WHERE before GROUP BY. Group-level conditions must run in HAVING.",
      correctedSql: clean.replace(
        /\bWHERE\s+([\s\S]*?)(\bGROUP\s+BY\b[\s\S]*?)(;|$)/i,
        "$2\nHAVING $1$3"
      ),
      patternTag: "WHERE vs HAVING",
    };
  }

  // Trap 4: Non-aggregated column missing from GROUP BY
  if (/must appear in the group by|not in group by|only_full_group_by/i.test(err)) {
    return {
      headline: "SELECT references a column not inside GROUP BY",
      culpritClause: "SELECT / GROUP BY",
      severity: "high",
      userExpected: "Display summary metrics alongside a descriptive column.",
      actualBehavior: "SQL threw a grouping error because multiple row values cannot collapse into one cell ambiguously.",
      rootCause: "Every non-aggregated column in SELECT must be listed in GROUP BY (or wrapped in MIN/MAX/ANY_VALUE).",
      correctedSql: `${clean}\n-- Ensure every non-aggregated SELECT column appears in GROUP BY!`,
      patternTag: "GROUP BY Rules",
    };
  }

  // Trap 5: Missing ON condition on JOIN
  if (/\b(?:INNER|LEFT|RIGHT|FULL)\s+JOIN\s+\w+(?:\s+\w+)?\s*(?:WHERE|GROUP|ORDER|LIMIT|;|$)/i.test(clean)) {
    return {
      headline: "JOIN missing an ON matching condition",
      culpritClause: "JOIN",
      severity: "critical",
      userExpected: "Combine related rows from both tables using their foreign key.",
      actualBehavior: "Without ON table_a.fk = table_b.pk, SQL multiplies rows (Cartesian fan-out) or throws a syntax error.",
      rootCause: "Relational joins require an explicit key-matching predicate.",
      correctedSql: `${clean.replace(/;\s*$/, "")}\n  ON a.foreign_key_id = b.id;`,
      patternTag: "JOIN Cardinality",
    };
  }

  // Default semantic autopsy
  return {
    headline: errorMessage ? "Execution / Logic Mismatch Detected" : "Result Set Differs From Expected",
    culpritClause: /syntax/i.test(err)
      ? "SQL Syntax / Clause Order"
      : /column/i.test(err)
      ? "SELECT / WHERE Column Reference"
      : "Filtering, Grouping, or Sorting Logic",
    severity: "medium",
    userExpected: expectedHint || "Match all expected rows, column names, NULL handling, and ordering.",
    actualBehavior: errorMessage || "The query executed, but its output rows/values did not match the target dataset.",
    rootCause: "Review clause execution order: FROM → JOIN → WHERE → GROUP BY → HAVING → WINDOW → SELECT → ORDER BY → LIMIT.",
    correctedSql: clean || "SELECT ... FROM ... WHERE ...;",
    patternTag: "Query Logic",
  };
}
