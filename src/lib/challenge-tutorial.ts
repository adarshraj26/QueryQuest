import type {
  AlternativeApproach,
  ChallengeEngineSupport,
  ChallengeQuestionType,
} from "@/data/challenges/types";

export interface TutorialStep {
  stepNumber: number;
  title: string;
  detail: string;
}

export interface ChallengeSolutionOption {
  title: string;
  engineLabel: "PostgreSQL & MySQL" | "PostgreSQL" | "MySQL 8.0";
  sql: string;
  notes: string;
  isPrimary?: boolean;
}

export interface ChallengeTutorialPayload {
  summary: string;
  steps: TutorialStep[];
  solutions: ChallengeSolutionOption[];
  brokenSqlComparison?: {
    pg?: string | null;
    mysql?: string | null;
    note: string;
  };
  choiceBreakdown?: {
    correctChoiceIndex: number;
    correctLabel: string;
    correctText: string;
    choices: Array<{ label: string; text: string; isCorrect: boolean }>;
  };
}

export interface ChallengeTutorialInput {
  title: string;
  description: string;
  questionType: ChallengeQuestionType;
  supportedEngines: ChallengeEngineSupport;
  topicTags: string[];
  datasetName?: string;
  expectedColumns?: string[] | null;
  explanationMd: string;
  hints?: string[];
  brokenSqlPg?: string | null;
  brokenSqlMysql?: string | null;
  predictPromptSql?: string | null;
  choices?: string[] | null;
  expectedChoiceIndex?: number | null;
  solutionSqlPg?: string | null;
  solutionSqlMysql?: string | null;
  alternativeApproaches?: AlternativeApproach[] | null;
}

function normalizeSqlForCompare(sql: string): string {
  return sql.replace(/\s+/g, " ").trim().replace(/;+$/, "").toLowerCase();
}

function ensureSemicolon(sql: string): string {
  const trimmed = sql.trim();
  return trimmed.endsWith(";") ? trimmed : `${trimmed};`;
}

/**
 * Finds the index of the first top-level occurrence of a SQL keyword (outside
 * parentheses and single-quoted string literals).
 */
function findTopLevelKeyword(sql: string, keyword: string): number {
  const upper = sql.toUpperCase();
  const target = keyword.toUpperCase();
  let depth = 0;
  let inSingleQuote = false;

  for (let i = 0; i <= sql.length - target.length; i++) {
    const ch = sql[i];
    if (ch === "'" && sql[i - 1] !== "\\") {
      inSingleQuote = !inSingleQuote;
      continue;
    }
    if (inSingleQuote) continue;
    if (ch === "(") {
      depth++;
      continue;
    }
    if (ch === ")") {
      depth = Math.max(0, depth - 1);
      continue;
    }
    if (depth === 0 && upper.startsWith(target, i)) {
      const before = i === 0 ? " " : sql[i - 1];
      const after = i + target.length >= sql.length ? " " : sql[i + target.length];
      if (/[\s);]/.test(before) && /[\s(;]/.test(after)) {
        return i;
      }
    }
  }
  return -1;
}

/**
 * Attempts a safe CTE refactor (`WITH step_result AS (...) SELECT * FROM step_result ...`)
 * only when ORDER BY columns are all present in `expectedColumns` (so sorting stays valid).
 */
function tryBuildCteVariant(
  sql: string,
  expectedColumns?: string[] | null
): string | null {
  const clean = sql.trim().replace(/;+$/, "").trim();
  if (!/^SELECT\b/i.test(clean) || /^SELECT\s+DISTINCT\b/i.test(clean)) {
    return null;
  }
  if (/\bINTO\b|\bINSERT\b|\bUPDATE\b|\bDELETE\b/i.test(clean)) {
    return null;
  }

  // Require unique expected columns so SELECT * FROM cte has unambiguous column names
  if (!expectedColumns || expectedColumns.length === 0) return null;
  const colSet = new Set(expectedColumns.map((c) => c.toLowerCase()));
  if (colSet.size !== expectedColumns.length) return null;

  const orderIdx = findTopLevelKeyword(clean, "ORDER BY");
  const limitIdx = findTopLevelKeyword(clean, "LIMIT");

  let splitIdx = -1;
  if (orderIdx !== -1 && (limitIdx === -1 || orderIdx < limitIdx)) {
    splitIdx = orderIdx;
  } else if (limitIdx !== -1) {
    splitIdx = limitIdx;
  }

  const innerCore = splitIdx === -1 ? clean : clean.slice(0, splitIdx).trim();
  let outerTail = splitIdx === -1 ? "" : clean.slice(splitIdx).trim();

  if (orderIdx !== -1) {
    const hasJoin = /\bJOIN\b/i.test(innerCore);
    const orderEnd = limitIdx !== -1 && limitIdx > orderIdx ? limitIdx : clean.length;
    const orderBody = clean.slice(orderIdx + "ORDER BY".length, orderEnd).trim();
    const terms = orderBody.split(",").map((t) => t.trim());
    const rewrittenTerms: string[] = [];

    for (const term of terms) {
      const m = term.match(/^([a-zA-Z_][\w.]*)(\s+(?:ASC|DESC))?(?:\s+NULLS\s+(?:FIRST|LAST))?$/i);
      if (!m) return null;
      if (hasJoin && m[1].includes(".")) {
        // Qualified ORDER BY on a JOIN (e.g. o.id while SELECT returns c.id) cannot be safely stripped
        return null;
      }
      const ident = m[1].split(".").pop()!.toLowerCase();
      if (!colSet.has(ident)) {
        // ORDER BY uses an unprojected column (e.g. ORDER BY id), skip CTE wrapper
        return null;
      }
      const suffix = term.slice(m[1].length);
      rewrittenTerms.push(`${ident}${suffix}`);
    }

    const limitPart = limitIdx !== -1 && limitIdx > orderIdx ? clean.slice(limitIdx).trim() : "";
    outerTail = `ORDER BY ${rewrittenTerms.join(", ")}${limitPart ? ` ${limitPart}` : ""}`;
  }

  return `WITH result_set AS (${innerCore}) SELECT * FROM result_set${outerTail ? ` ${outerTail}` : ""};`;
}

/**
 * Generates clean, valid SQL operator/syntax variants when fewer than 2 approaches exist.
 */
function deriveSqlAlternatives(
  baseSql: string,
  supportedEngines: ChallengeEngineSupport,
  expectedColumns?: string[] | null
): ChallengeSolutionOption[] {
  const candidates: ChallengeSolutionOption[] = [];
  const engineLabel: ChallengeSolutionOption["engineLabel"] =
    supportedEngines === "POSTGRESQL"
      ? "PostgreSQL"
      : supportedEngines === "MYSQL"
      ? "MySQL 8.0"
      : "PostgreSQL & MySQL";

  // 1. Single-equality WHERE -> IN ('literal')
  const eqWhereMatch = baseSql.match(
    /\bWHERE\b([\s\S]*?)(\b[a-zA-Z_][\w.]*)\s*=\s*('[^'\n]*')/i
  );
  if (eqWhereMatch) {
    const col = eqWhereMatch[2];
    const lit = eqWhereMatch[3];
    const replaced = baseSql.replace(
      `${eqWhereMatch[2]} = ${lit}`,
      `${col} IN (${lit})`
    );
    if (replaced !== baseSql) {
      candidates.push({
        title: "Using IN (...) Membership Check",
        engineLabel,
        sql: ensureSemicolon(replaced),
        notes:
          "Replaces a single-value equality check with `IN (...)`, making it trivial to expand to multiple accepted values later.",
      });
    }
  }

  // 2. BETWEEN a AND b -> explicit >= AND <=
  const betweenMatch = baseSql.match(
    /(\b[a-zA-Z_][\w.]*)\s+BETWEEN\s+('[^'\n]*'|\d+(?:\.\d+)?)\s+AND\s+('[^'\n]*'|\d+(?:\.\d+)?)/i
  );
  if (betweenMatch) {
    const [full, col, low, high] = betweenMatch;
    const replaced = baseSql.replace(full, `(${col} >= ${low} AND ${col} <= ${high})`);
    candidates.push({
      title: "Explicit Range Comparisons (>= and <=)",
      engineLabel,
      sql: ensureSemicolon(replaced),
      notes:
        "`BETWEEN` is inclusive on both endpoints. Writing explicit `>=` and `<=` bounds makes boundary inclusion crystal clear.",
    });
  }

  // 3. Multi-value IN ('a', 'b') -> explicit OR conditions (when not NOT IN)
  const inMatch = baseSql.match(
    /(?<!\bNOT\s)(\b[a-zA-Z_][\w.]*)\s+IN\s*\(\s*('[^'\n]*'(?:\s*,\s*'[^'\n]*')+|\d+(?:\s*,\s*\d+)+)\s*\)/i
  );
  if (inMatch) {
    const [full, col, listStr] = inMatch;
    const items = listStr.split(",").map((s) => s.trim());
    const orExpr = `(${items.map((item) => `${col} = ${item}`).join(" OR ")})`;
    const replaced = baseSql.replace(full, orExpr);
    candidates.push({
      title: "Explicit Boolean OR Conditions",
      engineLabel,
      sql: ensureSemicolon(replaced),
      notes:
        "`col IN (a, b)` is shorthand for `(col = a OR col = b)`. Both compile to equivalent filter plans.",
    });
  }

  // 4. Explicit comparison range (>= x AND <= y) -> BETWEEN x AND y
  const rangeMatch = baseSql.match(
    /(\b[a-zA-Z_][\w.]*)\s*>=\s*('[^'\n]*'|\d+(?:\.\d+)?)\s+AND\s+\1\s*<=\s*('[^'\n]*'|\d+(?:\.\d+)?)/i
  );
  if (rangeMatch) {
    const [full, col, low, high] = rangeMatch;
    const replaced = baseSql.replace(full, `${col} BETWEEN ${low} AND ${high}`);
    candidates.push({
      title: "Range Shorthand with BETWEEN",
      engineLabel,
      sql: ensureSemicolon(replaced),
      notes:
        "Uses inclusive `BETWEEN` syntax as a concise equivalent to `>=` combined with `<=`.",
    });
  }

  // 5. LIMIT n (without OFFSET) -> ANSI FETCH FIRST n ROWS ONLY (PostgreSQL)
  if (supportedEngines !== "MYSQL") {
    const limitOnly = baseSql.match(/\bLIMIT\s+(\d+)\s*;?\s*$/i);
    if (limitOnly && !/\bOFFSET\b/i.test(baseSql)) {
      const n = limitOnly[1];
      const replaced = baseSql.replace(
        limitOnly[0],
        `FETCH FIRST ${n} ROWS ONLY;`
      );
      candidates.push({
        title: "ANSI SQL Standard (FETCH FIRST)",
        engineLabel: "PostgreSQL",
        sql: ensureSemicolon(replaced),
        notes:
          "PostgreSQL supports the SQL:2008 standard `FETCH FIRST n ROWS ONLY` clause as an alternative to `LIMIT n`.",
      });
    }
  }

  // 6. Clean CTE decomposition when ORDER BY only depends on projected columns
  const cteVariant = tryBuildCteVariant(baseSql, expectedColumns);
  if (cteVariant) {
    candidates.push({
      title: "Modular CTE (WITH Clause) Structure",
      engineLabel,
      sql: ensureSemicolon(cteVariant),
      notes:
        "Separates row filtering/aggregation inside a named CTE (`result_set`) from final presentation (`ORDER BY` / `LIMIT`), making complex pipelines easier to extend.",
    });
  }

  // 7. Derived subquery wrapper for simple queries if CTE wasn't already added
  if (
    candidates.length === 0 &&
    /^WITH\s+(?!RECURSIVE\b)([a-zA-Z_][\w]*)\s+AS\s*\(/i.test(baseSql.trim())
  ) {
    // Strip semicolon and explain CTE structure
    const singleCte = baseSql
      .trim()
      .match(/^WITH\s+([a-zA-Z_][\w]*)\s+AS\s*\(([\s\S]+)\)\s+(SELECT[\s\S]+)$/i);
    if (singleCte && !/\),\s*[a-zA-Z_][\w]*\s+AS\s*\(/i.test(singleCte[2])) {
      // Keep simple CTE vs inline check safe: skip if nested CTEs exist inside match
    }
  }

  // 8. Non-equality <> <-> !=
  if (baseSql.includes("<>")) {
    candidates.push({
      title: "Using != Inequality Operator",
      engineLabel,
      sql: ensureSemicolon(baseSql.replace(/<>/g, "!=")),
      notes:
        "Both PostgreSQL and MySQL support `!=` alongside ANSI SQL `<>` for inequality comparisons.",
    });
  } else if (baseSql.includes("!=")) {
    candidates.push({
      title: "Using ANSI <> Inequality Operator",
      engineLabel,
      sql: ensureSemicolon(baseSql.replace(/!=/g, "<>")),
      notes:
        "`<>` is the ANSI SQL standard inequality operator, equivalent to `!=` in PostgreSQL and MySQL.",
    });
  }

  return candidates;
}

function buildSteps(input: ChallengeTutorialInput): TutorialStep[] {
  const tags = input.topicTags.length > 0 ? input.topicTags.join(", ") : "SQL";
  const cols =
    input.expectedColumns && input.expectedColumns.length > 0
      ? input.expectedColumns.map((c) => `\`${c}\``).join(", ")
      : "the requested columns";

  if (input.questionType === "MULTIPLE_CHOICE") {
    return [
      {
        stepNumber: 1,
        title: "Identify the Core SQL Concept",
        detail: `This question focuses on ${tags}. Read the prompt carefully for keywords around execution order, NULL semantics, or dialect rules.`,
      },
      {
        stepNumber: 2,
        title: "Eliminate Invalid Options",
        detail: `Check each choice against standard SQL behavior (for example: WHERE runs before GROUP BY, NULL comparisons require IS NULL, and aggregates ignore NULL inputs).`,
      },
      {
        stepNumber: 3,
        title: "Confirm the Best Answer",
        detail: input.explanationMd,
      },
    ];
  }

  if (input.questionType === "PREDICT_OUTPUT") {
    return [
      {
        stepNumber: 1,
        title: "Trace Logical Clause Order",
        detail: `Evaluate the query in SQL's actual execution order: FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY -> LIMIT.`,
      },
      {
        stepNumber: 2,
        title: "Watch Edge Cases & NULLs",
        detail: `Pay close attention to NULL values in comparisons, aggregates (COUNT(*) vs COUNT(col)), and tie-breaking in rankings.`,
      },
      {
        stepNumber: 3,
        title: "Verify Predicted Result",
        detail: input.explanationMd,
      },
    ];
  }

  if (input.questionType === "DEBUG_SQL") {
    return [
      {
        stepNumber: 1,
        title: "Diagnose the Broken Query",
        detail: `Inspect the starter query for syntax errors, invalid clause placement (such as aggregates in WHERE), missing GROUP BY columns, or faulty NULL checks (= NULL).`,
      },
      {
        stepNumber: 2,
        title: "Align Output & Sorting",
        detail: `Ensure the repaired query outputs ${cols} in the exact order required by "${input.title}".`,
      },
      {
        stepNumber: 3,
        title: "Apply the Fix",
        detail: input.explanationMd,
      },
    ];
  }

  const dialectNote =
    input.supportedEngines === "POSTGRESQL"
      ? "PostgreSQL-specific syntax applies here."
      : input.supportedEngines === "MYSQL"
      ? "MySQL 8.0-specific syntax applies here."
      : "Remember SQL clause order: SELECT -> FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> ORDER BY -> LIMIT (never put semicolons between clauses!).";

  return [
    {
      stepNumber: 1,
      title: "Inspect Schema & Output Columns",
      detail: `Open the Schema tab${input.datasetName ? ` (${input.datasetName})` : ""} to confirm exact table/column names. Your final SELECT must return ${cols}.`,
    },
    {
      stepNumber: 2,
      title: `Apply ${tags} Logic`,
      detail: `${dialectNote} Build your query incrementally: start with FROM, add WHERE/JOIN conditions, then GROUP BY / window functions, and finish with ORDER BY.`,
    },
    {
      stepNumber: 3,
      title: "Key Solution Takeaway",
      detail: input.explanationMd,
    },
  ];
}

export function buildChallengeTutorial(
  input: ChallengeTutorialInput
): ChallengeTutorialPayload {
  const solutions: ChallengeSolutionOption[] = [];
  const seenSql = new Set<string>();

  const pushSolution = (opt: ChallengeSolutionOption) => {
    const key = normalizeSqlForCompare(opt.sql);
    if (!key || seenSql.has(key)) return;
    seenSql.add(key);
    solutions.push(opt);
  };

  const pg = input.solutionSqlPg?.trim();
  const my = input.solutionSqlMysql?.trim();

  if (pg && my) {
    if (normalizeSqlForCompare(pg) === normalizeSqlForCompare(my)) {
      pushSolution({
        title: "Standard Solution (Cross-Engine)",
        engineLabel: "PostgreSQL & MySQL",
        sql: ensureSemicolon(pg),
        notes: input.explanationMd,
        isPrimary: true,
      });
    } else {
      pushSolution({
        title: "PostgreSQL Solution",
        engineLabel: "PostgreSQL",
        sql: ensureSemicolon(pg),
        notes: `${input.explanationMd} Uses PostgreSQL-compatible expressions.`,
        isPrimary: true,
      });
      pushSolution({
        title: "MySQL 8.0 Solution",
        engineLabel: "MySQL 8.0",
        sql: ensureSemicolon(my),
        notes: `${input.explanationMd} Uses MySQL 8.0-compatible expressions.`,
        isPrimary: true,
      });
    }
  } else if (pg) {
    pushSolution({
      title: "PostgreSQL Solution",
      engineLabel: "PostgreSQL",
      sql: ensureSemicolon(pg),
      notes: input.explanationMd,
      isPrimary: true,
    });
  } else if (my) {
    pushSolution({
      title: "MySQL 8.0 Solution",
      engineLabel: "MySQL 8.0",
      sql: ensureSemicolon(my),
      notes: input.explanationMd,
      isPrimary: true,
    });
  }

  // Add authored alternative approaches
  if (Array.isArray(input.alternativeApproaches)) {
    for (const alt of input.alternativeApproaches) {
      pushSolution({
        title: alt.title,
        engineLabel:
          input.supportedEngines === "POSTGRESQL"
            ? "PostgreSQL"
            : input.supportedEngines === "MYSQL"
            ? "MySQL 8.0"
            : "PostgreSQL & MySQL",
        sql: ensureSemicolon(alt.sql),
        notes: alt.notes,
      });
    }
  }

  // Derive additional equivalent answers if we still have fewer than 2 SQL approaches
  const primarySeed = pg || my;
  if (primarySeed && solutions.length < 2) {
    const derived = deriveSqlAlternatives(
      primarySeed,
      input.supportedEngines,
      input.expectedColumns
    );
    for (const cand of derived) {
      pushSolution(cand);
      if (solutions.length >= 3) break;
    }
  }

  // For PREDICT_OUTPUT, include the analyzed SQL snippet as runnable reference
  if (input.questionType === "PREDICT_OUTPUT" && input.predictPromptSql?.trim()) {
    pushSolution({
      title: "Executed Query Under Analysis",
      engineLabel: "PostgreSQL & MySQL",
      sql: ensureSemicolon(input.predictPromptSql),
      notes: input.explanationMd,
      isPrimary: true,
    });
  }

  let choiceBreakdown: ChallengeTutorialPayload["choiceBreakdown"];
  if (
    (input.questionType === "MULTIPLE_CHOICE" ||
      input.questionType === "PREDICT_OUTPUT") &&
    Array.isArray(input.choices) &&
    input.choices.length > 0
  ) {
    const idx = input.expectedChoiceIndex ?? 0;
    const mapped = input.choices.map((text, i) => ({
      label: String.fromCharCode(65 + i),
      text,
      isCorrect: i === idx,
    }));
    choiceBreakdown = {
      correctChoiceIndex: idx,
      correctLabel: String.fromCharCode(65 + idx),
      correctText: input.choices[idx] ?? "",
      choices: mapped,
    };
  }

  const brokenSqlComparison =
    input.questionType === "DEBUG_SQL" && (input.brokenSqlPg || input.brokenSqlMysql)
      ? {
          pg: input.brokenSqlPg,
          mysql: input.brokenSqlMysql,
          note: "Compare the buggy query above with the fixed solutions below.",
        }
      : undefined;

  return {
    summary: input.explanationMd,
    steps: buildSteps(input),
    solutions,
    brokenSqlComparison,
    choiceBreakdown,
  };
}
