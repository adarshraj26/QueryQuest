import type { ExecutionStage, PipelineTraceResult } from "./animator";
import type { SqlExecutionResult } from "./types";

export interface LineWalkthroughStep {
  stepNumber: number;
  badge: string;
  title: string;
  lineNumbers: number[];
  lineText: string;
  explanation: string;
  stageData?: ExecutionStage;
}

export interface WalkthroughPlan {
  sqlLines: Array<{ lineNumber: number; text: string }>;
  steps: LineWalkthroughStep[];
  finalResult: SqlExecutionResult;
}

function explainSingleSqlLine(line: string): { badge: string; title: string; explanation: string } {
  const trimmed = line.trim();
  const upper = trimmed.toUpperCase();

  if (upper.startsWith("--") || upper.startsWith("/*")) {
    return {
      badge: "COMMENT",
      title: "SQL Comment",
      explanation: `Ignored by the database engine: \`${trimmed}\`. Comments document intent for teammates.`,
    };
  }
  if (/^WITH\s+RECURSIVE\b/i.test(upper)) {
    return {
      badge: "RECURSIVE CTE",
      title: "Define a Recursive Common Table Expression",
      explanation: `\`WITH RECURSIVE\` creates a temporary self-referencing result set that iterates from an anchor query until no new rows are produced.`,
    };
  }
  if (/^WITH\b/i.test(upper)) {
    return {
      badge: "CTE (WITH)",
      title: "Define Named Temporary Result Set",
      explanation: `\`WITH ... AS (...)\` breaks complex SQL into a readable named step (\`CTE\`) evaluated before the outer query.`,
    };
  }
  if (/^SELECT\s+DISTINCT\b/i.test(upper)) {
    return {
      badge: "SELECT DISTINCT",
      title: "Project & Deduplicate Columns",
      explanation: `\`SELECT DISTINCT\` chooses the requested output columns/expressions and removes duplicate output rows.`,
    };
  }
  if (/^SELECT\b/i.test(upper)) {
    return {
      badge: "SELECT",
      title: "Choose Output Columns & Expressions",
      explanation: `Projects the listed columns, expressions, or aliases (\`${trimmed}\`) for the result table.`,
    };
  }
  if (/\bOVER\s*\(/i.test(upper)) {
    const fnMatch = trimmed.match(/\b(ROW_NUMBER|DENSE_RANK|RANK|LAG|LEAD|SUM|AVG|COUNT|MIN|MAX)\s*\(/i);
    const fnName = fnMatch ? fnMatch[1].toUpperCase() : "Window Function";
    return {
      badge: "WINDOW (OVER)",
      title: `Compute \`${fnName}\` Across Window Frame`,
      explanation: /\bPARTITION BY\b/i.test(upper)
        ? `\`${fnName} OVER (PARTITION BY ...)\` groups rows into independent window frames and computes a value **without collapsing rows**.`
        : `\`${fnName} OVER (...)\` evaluates across the ordered window frame while keeping every individual row intact.`,
    };
  }
  if (/^FROM\b/i.test(upper)) {
    return {
      badge: "FROM",
      title: "Read Base Table",
      explanation: `\`${trimmed}\` loads the starting rows from the source table—SQL always begins execution at \`FROM\`.`,
    };
  }
  if (/^(INNER|LEFT|RIGHT|FULL|CROSS)?\s*(OUTER\s+)?JOIN\b/i.test(upper)) {
    return {
      badge: "JOIN",
      title: "Combine Related Table Rows",
      explanation: `\`${trimmed}\` matches rows from another table according to the \`ON\` join condition.`,
    };
  }
  if (/^WHERE\b/i.test(upper)) {
    return {
      badge: "WHERE",
      title: "Filter Individual Rows",
      explanation: `\`${trimmed}\` keeps only rows where the predicate evaluates to TRUE (dropping FALSE or NULL rows before grouping).`,
    };
  }
  if (/^(AND|OR)\b/i.test(upper)) {
    return {
      badge: upper.startsWith("AND") ? "AND FILTER" : "OR FILTER",
      title: "Additional Filter Condition",
      explanation: `Combines the condition \`${trimmed}\` into the active row filter.`,
    };
  }
  if (/^GROUP BY\b/i.test(upper)) {
    return {
      badge: "GROUP BY",
      title: "Group Rows Into Buckets",
      explanation: `\`${trimmed}\` collapses rows with matching key values into summary groups for aggregate functions (\`COUNT\`, \`SUM\`, \`AVG\`).`,
    };
  }
  if (/^HAVING\b/i.test(upper)) {
    return {
      badge: "HAVING",
      title: "Filter Aggregated Groups",
      explanation: `\`${trimmed}\` filters out entire groups *after* \`GROUP BY\` and aggregation have run.`,
    };
  }
  if (/^ORDER BY\b/i.test(upper)) {
    return {
      badge: "ORDER BY",
      title: "Sort Final Results",
      explanation: `\`${trimmed}\` sorts the output rows near the very end of query execution.`,
    };
  }
  if (/^(LIMIT|OFFSET|FETCH)\b/i.test(upper)) {
    return {
      badge: "LIMIT / OFFSET",
      title: "Paginate Output Rows",
      explanation: `\`${trimmed}\` restricts how many sorted rows are returned to the caller.`,
    };
  }
  if (/^(UNION|INTERSECT|EXCEPT)\b/i.test(upper)) {
    return {
      badge: "SET OP",
      title: "Combine Query Result Sets",
      explanation: `\`${trimmed}\` merges or compares rows across multiple \`SELECT\` queries.`,
    };
  }
  if (/^CREATE\b/i.test(upper)) {
    return {
      badge: "DDL (CREATE)",
      title: "Define Database Object",
      explanation: `\`${trimmed}\` creates a schema object (table, index, or view) in the isolated sandbox.`,
    };
  }
  if (/^(INSERT|UPDATE|DELETE|ALTER|EXPLAIN)\b/i.test(upper)) {
    const kw = upper.split(/\s+/)[0];
    return {
      badge: kw,
      title: `Execute ${kw} Statement`,
      explanation: `Runs \`${trimmed}\` directly against the isolated sandbox dataset.`,
    };
  }

  return {
    badge: "SQL LINE",
    title: "Evaluate Clause / Expression",
    explanation: `Evaluates \`${trimmed}\` as part of the current statement.`,
  };
}

function findMatchingLinesForStage(
  stage: ExecutionStage,
  sqlLines: Array<{ lineNumber: number; text: string }>
): number[] {
  const nonEmpty = sqlLines.filter((l) => l.text.trim().length > 0 && !l.text.trim().startsWith("--"));
  const matched: number[] = [];

  if (stage.stage === "FROM") {
    for (let i = 0; i < nonEmpty.length; i++) {
      if (/\bFROM\b/i.test(nonEmpty[i].text)) {
        matched.push(nonEmpty[i].lineNumber);
        // Include continuation if FROM was bare on its own line
        if (/^FROM\s*$/i.test(nonEmpty[i].text.trim()) && nonEmpty[i + 1]) {
          matched.push(nonEmpty[i + 1].lineNumber);
        }
        break;
      }
    }
  } else if (stage.stage === "JOIN") {
    for (const l of nonEmpty) {
      if (/\bJOIN\b/i.test(l.text)) matched.push(l.lineNumber);
    }
  } else if (stage.stage === "WHERE") {
    let inWhere = false;
    for (const l of nonEmpty) {
      if (/^\s*WHERE\b/i.test(l.text) || /\bWHERE\b/i.test(l.text)) {
        inWhere = true;
        matched.push(l.lineNumber);
      } else if (inWhere && /^\s*(AND|OR)\b/i.test(l.text)) {
        matched.push(l.lineNumber);
      } else if (inWhere && /^\s*(GROUP BY|HAVING|ORDER BY|LIMIT|OFFSET)\b/i.test(l.text)) {
        inWhere = false;
      }
    }
  } else if (stage.stage === "GROUP BY") {
    for (const l of nonEmpty) {
      if (/\bGROUP BY\b/i.test(l.text)) matched.push(l.lineNumber);
    }
  } else if (stage.stage === "HAVING") {
    for (const l of nonEmpty) {
      if (/\bHAVING\b/i.test(l.text)) matched.push(l.lineNumber);
    }
  } else if (stage.stage === "WINDOW") {
    for (const l of nonEmpty) {
      if (/\bOVER\s*\(/i.test(l.text) || /\bPARTITION BY\b/i.test(l.text)) {
        matched.push(l.lineNumber);
      }
    }
  } else if (stage.stage === "SELECT" || stage.stage === "DISTINCT") {
    let inSelect = false;
    for (const l of nonEmpty) {
      if (/^\s*SELECT\b/i.test(l.text)) {
        inSelect = true;
        matched.push(l.lineNumber);
      } else if (inSelect) {
        if (/^\s*(FROM|WHERE|GROUP BY|HAVING|ORDER BY|LIMIT)\b/i.test(l.text)) {
          break;
        }
        matched.push(l.lineNumber);
      }
    }
  } else if (stage.stage === "ORDER BY" || stage.stage === "LIMIT") {
    for (const l of nonEmpty) {
      if (/\b(ORDER BY|LIMIT|OFFSET|FETCH)\b/i.test(l.text)) {
        matched.push(l.lineNumber);
      }
    }
  }

  return matched.length > 0 ? matched : nonEmpty.slice(0, 1).map((l) => l.lineNumber);
}

/**
 * Builds an animated step-by-step walkthrough from a traced SQL pipeline,
 * automatically falling back to clean line-by-line walkthrough steps for CTEs/DDL/DML.
 */
export function buildLessonWalkthrough(
  sql: string,
  trace: PipelineTraceResult
): WalkthroughPlan {
  const rawLines = sql.split(/\r?\n/);
  const sqlLines = rawLines.map((text, idx) => ({
    lineNumber: idx + 1,
    text,
  }));

  if (trace.visualizable && trace.stages.length > 0) {
    const steps: LineWalkthroughStep[] = trace.stages.map((st, idx) => {
      const lineNums = findMatchingLinesForStage(st, sqlLines);
      const snippet = lineNums
        .map((ln) => rawLines[ln - 1]?.trim() ?? "")
        .filter(Boolean)
        .join(" ");

      return {
        stepNumber: idx + 1,
        badge: st.stage,
        title: st.title,
        lineNumbers: lineNums,
        lineText: snippet || st.sqlHighlight,
        explanation: st.explanation,
        stageData: st,
      };
    });

    return {
      sqlLines,
      steps,
      finalResult: trace.finalResult,
    };
  }

  // Fallback line-by-line walkthrough for CTEs, DML, DDL, UNION, EXPLAIN, etc.
  const activeLines = sqlLines.filter(
    (l) => l.text.trim().length > 0 && !l.text.trim().startsWith("--")
  );
  const steps: LineWalkthroughStep[] = activeLines.map((l, idx) => {
    const info = explainSingleSqlLine(l.text);
    return {
      stepNumber: idx + 1,
      badge: info.badge,
      title: info.title,
      lineNumbers: [l.lineNumber],
      lineText: l.text.trim(),
      explanation: info.explanation,
    };
  });

  return {
    sqlLines,
    steps,
    finalResult: trace.finalResult,
  };
}
