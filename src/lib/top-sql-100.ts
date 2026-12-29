export type CommandSectionId =
  | "select"
  | "where"
  | "sorting"
  | "joins"
  | "aggregation"
  | "subqueries"
  | "ctes"
  | "window"
  | "functions"
  | "business";

export interface CommandSectionMeta {
  id: CommandSectionId;
  title: string;
  commandBadge: string;
  subtitle: string;
  accentColor: string;
}

export const COMMAND_SECTIONS: CommandSectionMeta[] = [
  {
    id: "select",
    title: "SELECT & Basic Projection",
    commandBadge: "SELECT",
    subtitle: "Column selection, DISTINCT, aliases, and foundational reads.",
    accentColor: "#38BDF8",
  },
  {
    id: "where",
    title: "WHERE & Filtering",
    commandBadge: "WHERE",
    subtitle: "Boolean predicates, NULL checks, IN, BETWEEN, and pattern matching.",
    accentColor: "#22D3EE",
  },
  {
    id: "sorting",
    title: "ORDER BY, LIMIT & Top-N",
    commandBadge: "ORDER BY",
    subtitle: "Sorting rules, tie-breakers, OFFSET pagination, and top-N slices.",
    accentColor: "#818CF8",
  },
  {
    id: "joins",
    title: "JOINs & Relationships",
    commandBadge: "JOIN",
    subtitle: "INNER, LEFT, SELF joins, multi-table links, and anti-join patterns.",
    accentColor: "#A78BFA",
  },
  {
    id: "aggregation",
    title: "GROUP BY, HAVING & Aggregates",
    commandBadge: "GROUP BY",
    subtitle: "COUNT, SUM, AVG, MIN/MAX, group bucketing, and HAVING filters.",
    accentColor: "#34D399",
  },
  {
    id: "subqueries",
    title: "Subqueries & EXISTS",
    commandBadge: "EXISTS",
    subtitle: "Scalar, correlated, IN, NOT IN, and short-circuiting EXISTS checks.",
    accentColor: "#FBBF24",
  },
  {
    id: "ctes",
    title: "Common Table Expressions",
    commandBadge: "WITH CTE",
    subtitle: "Readable multi-stage pipelines and recursive hierarchy queries.",
    accentColor: "#FB923C",
  },
  {
    id: "window",
    title: "Window Functions",
    commandBadge: "OVER ()",
    subtitle: "ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD, moving averages, and running totals.",
    accentColor: "#F472B6",
  },
  {
    id: "functions",
    title: "String & Date Functions",
    commandBadge: "DATE / STR",
    subtitle: "Text manipulation, formatting, date math, intervals, and dialect differences.",
    accentColor: "#2DD4BF",
  },
  {
    id: "business",
    title: "Business Cases & Advanced SQL",
    commandBadge: "CASE LAB",
    subtitle: "End-to-end stakeholder analytics, KPIs, and query optimization.",
    accentColor: "#F87171",
  },
];

export interface Top100ItemInput {
  slug: string;
  title: string;
  questionType: string;
  topicTags: string[];
  solutionSqlPg: string | null;
}

/**
 * Classifies a SQL challenge into its primary SQL command section so all 100
 * study-plan questions are cleanly segregated by command (just like a curated
 * SQL 50/100 study plan).
 */
export function classifySqlCommandSection(item: Top100ItemInput): CommandSectionId {
  const tags = new Set(item.topicTags.map((t) => t.toLowerCase()));
  const sql = (item.solutionSqlPg ?? "").toUpperCase();
  const text = `${item.slug} ${item.title}`.toLowerCase();

  // 1. Business Case multi-step problems
  if (item.questionType === "BUSINESS_CASE") {
    return "business";
  }

  // 2. Window Functions (strongest signature)
  if (
    tags.has("window functions") ||
    /\b(ROW_NUMBER|DENSE_RANK|RANK|LAG|LEAD|NTILE|FIRST_VALUE|LAST_VALUE)\s*\(/.test(sql) ||
    /\bOVER\s*\(/.test(sql)
  ) {
    return "window";
  }

  // 3. CTEs (when not primarily a window function problem)
  if (tags.has("ctes") || /\bWITH\s+(RECURSIVE\s+)?[A-Z0-9_]+\s+AS\s*\(/i.test(sql)) {
    return "ctes";
  }

  // 4. String & Date Functions
  if (
    tags.has("string functions") ||
    tags.has("date functions") ||
    /\b(LIKE|ILIKE|SUBSTRING|CONCAT|LOWER|UPPER|LENGTH|DATE_TRUNC|EXTRACT|AGE|INTERVAL|TO_CHAR|REGEXP)\b/.test(sql) &&
      !tags.has("joins") &&
      !tags.has("aggregation")
  ) {
    if (!tags.has("joins") && !tags.has("aggregation")) {
      return "functions";
    }
    if (text.includes("string") || text.includes("email") || text.includes("format") || text.includes("month")) {
      return "functions";
    }
  }

  // 5. Subqueries & EXISTS
  if (
    tags.has("subqueries") ||
    /\b(NOT\s+EXISTS|EXISTS\s*\()\b/.test(sql)
  ) {
    // Classic anti-joins explicitly about "without" + JOIN stay in JOINs if tagged JOINs & no EXISTS
    if (tags.has("joins") && /\bLEFT\s+(OUTER\s+)?JOIN\b/.test(sql) && !/\bEXISTS\b/.test(sql)) {
      return "joins";
    }
    return "subqueries";
  }

  // 6. JOINs (multi-table, self-join, left join, inner join)
  if (tags.has("joins") || /\b(INNER|LEFT|RIGHT|FULL|CROSS)?\s*JOIN\b/.test(sql)) {
    // Pure heavy GROUP BY + HAVING challenges stay in aggregation when explicitly tagged GROUP BY
    if (tags.has("group by") && /\bHAVING\b/.test(sql)) {
      return "aggregation";
    }
    return "joins";
  }

  // 7. Aggregation & GROUP BY / HAVING
  if (
    tags.has("aggregation") ||
    tags.has("group by") ||
    /\bGROUP\s+BY\b/.test(sql) ||
    /\b(COUNT|SUM|AVG|MIN|MAX)\s*\(/.test(sql)
  ) {
    return "aggregation";
  }

  // 8. Sorting & LIMIT / Top-N
  if (/\bLIMIT\s+\d+/i.test(sql) || text.includes("top-") || text.includes("top ")) {
    return "sorting";
  }

  // 9. WHERE & Filtering
  if (tags.has("filtering") && !tags.has("select")) {
    return "where";
  }

  // 10. SELECT & Basic Projection (and remaining SELECT + Filtering basics)
  if (tags.has("select")) {
    return "select";
  }

  if (tags.has("sorting")) {
    return "sorting";
  }

  if (tags.has("filtering")) {
    return "where";
  }

  return "business";
}
