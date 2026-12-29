import type { SqlExecutionProvider, SqlExecutionResult } from "./types";

export type PipelineStageType =
  | "FROM"
  | "JOIN"
  | "WHERE"
  | "GROUP BY"
  | "HAVING"
  | "WINDOW"
  | "SELECT"
  | "DISTINCT"
  | "ORDER BY"
  | "LIMIT";

export interface AnimatedRow {
  data: Record<string, unknown>;
  status?: "kept" | "filtered" | "matched" | "unmatched" | "highlighted";
  groupKey?: string;
}

export interface GroupBucket {
  groupKey: string;
  members: Record<string, unknown>[];
  aggregateRow: Record<string, unknown>;
  kept: boolean;
}

export interface ExecutionStage {
  stepNumber: number;
  stage: PipelineStageType;
  title: string;
  explanation: string;
  sqlHighlight: string;
  columns: string[];
  rows: AnimatedRow[];
  groups?: GroupBucket[];
  stats: {
    inputCount: number;
    outputCount: number;
  };
}

export interface PipelineTraceResult {
  visualizable: boolean;
  reason?: string;
  stages: ExecutionStage[];
  finalResult: SqlExecutionResult;
}

interface ParsedClauses {
  distinct: boolean;
  selectExpr: string;
  fromClause: string;
  baseTable: string;
  baseAlias: string;
  joins: Array<{
    type: string;
    table: string;
    alias: string;
    onCondition: string;
    raw: string;
  }>;
  whereExpr?: string;
  groupByExpr?: string;
  havingExpr?: string;
  orderByExpr?: string;
  limitExpr?: string;
  hasWindow: boolean;
}

function stripTrailingSemicolon(sql: string): string {
  return sql.trim().replace(/;+\s*$/, "").trim();
}

function splitTopLevelKeywords(sql: string): ParsedClauses | null {
  const clean = stripTrailingSemicolon(sql)
    .replace(/--.*$/gm, " ")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (!/^SELECT\b/i.test(clean)) return null;
  if (/\bUNION\b|\bINTERSECT\b|\bEXCEPT\b/i.test(clean)) return null;

  // Locate top-level keyword indices (outside parentheses and single quotes)
  const keywords = [
    "SELECT",
    "FROM",
    "WHERE",
    "GROUP BY",
    "HAVING",
    "ORDER BY",
    "LIMIT",
  ];
  const positions: Array<{ kw: string; start: number; end: number }> = [];

  let depth = 0;
  let inQuote = false;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch === "'" && clean[i - 1] !== "\\") {
      inQuote = !inQuote;
      continue;
    }
    if (inQuote) continue;
    if (ch === "(") depth++;
    else if (ch === ")") depth = Math.max(0, depth - 1);

    if (depth === 0) {
      for (const kw of keywords) {
        const slice = clean.slice(i, i + kw.length).toUpperCase();
        const prevOk = i === 0 || /[\s)]/.test(clean[i - 1]);
        const nextOk =
          i + kw.length === clean.length || /[\s(]/.test(clean[i + kw.length]);
        if (slice === kw && prevOk && nextOk) {
          positions.push({ kw, start: i, end: i + kw.length });
          i += kw.length - 1;
          break;
        }
      }
    }
  }

  const fromPos = positions.find((p) => p.kw === "FROM");
  const selectPos = positions.find((p) => p.kw === "SELECT");
  if (!selectPos || !fromPos) return null;

  const sliceBetween = (kw: string): string | undefined => {
    const idx = positions.findIndex((p) => p.kw === kw);
    if (idx === -1) return undefined;
    const start = positions[idx].end;
    const end = positions[idx + 1]?.start ?? clean.length;
    return clean.slice(start, end).trim();
  };

  let selectExpr = sliceBetween("SELECT") || "*";
  let distinct = false;
  if (/^DISTINCT\b/i.test(selectExpr)) {
    distinct = true;
    selectExpr = selectExpr.replace(/^DISTINCT\b\s*/i, "").trim();
  }

  const fromClause = sliceBetween("FROM") || "";
  if (!fromClause || fromClause.startsWith("(")) return null;

  const joinRegex =
    /\b((?:INNER|LEFT(?:\s+OUTER)?|RIGHT(?:\s+OUTER)?|FULL(?:\s+OUTER)?|CROSS)?\s*JOIN)\s+([a-zA-Z_][\w."`]*)(?:\s+(?:AS\s+)?([a-zA-Z_][\w]*))?(?:\s+ON\s+([\s\S]*?))?(?=\s+\b(?:INNER|LEFT|RIGHT|FULL|CROSS)?\s*JOIN\b|$)/gi;

  const firstJoinIdx = fromClause.search(
    /\b(?:(?:INNER|LEFT(?:\s+OUTER)?|RIGHT(?:\s+OUTER)?|FULL(?:\s+OUTER)?|CROSS)\s+)?JOIN\b/i
  );

  const basePart =
    firstJoinIdx === -1 ? fromClause : fromClause.slice(0, firstJoinIdx).trim();
  if (basePart.includes(",")) return null;

  const baseTokens = basePart.split(/\s+/);
  const baseTable = baseTokens[0];
  const baseAlias =
    baseTokens[1]?.toUpperCase() === "AS" ? baseTokens[2] : baseTokens[1] || baseTable;

  const joins: ParsedClauses["joins"] = [];
  if (firstJoinIdx !== -1) {
    const joinStr = fromClause.slice(firstJoinIdx);
    let m: RegExpExecArray | null;
    while ((m = joinRegex.exec(joinStr)) !== null) {
      joins.push({
        type: m[1].replace(/\s+/g, " ").trim().toUpperCase(),
        table: m[2],
        alias: m[3] || m[2],
        onCondition: (m[4] || "").trim(),
        raw: m[0].trim(),
      });
    }
  }

  const whereExpr = sliceBetween("WHERE");
  const groupByExpr = sliceBetween("GROUP BY");
  const havingExpr = sliceBetween("HAVING");
  const orderByExpr = sliceBetween("ORDER BY");
  const limitExpr = sliceBetween("LIMIT");
  const hasWindow = /\bOVER\s*\(/i.test(selectExpr);

  return {
    distinct,
    selectExpr,
    fromClause,
    baseTable,
    baseAlias,
    joins,
    whereExpr,
    groupByExpr,
    havingExpr,
    orderByExpr,
    limitExpr,
    hasWindow,
  };
}

export async function traceSqlPipeline(
  provider: SqlExecutionProvider,
  rawSql: string
): Promise<PipelineTraceResult> {
  const finalResult = await provider.executeQuery(rawSql);
  if (!finalResult.ok) {
    return {
      visualizable: false,
      reason: finalResult.error?.message || "Fix the SQL syntax error to visualize execution.",
      stages: [],
      finalResult,
    };
  }

  const parsed = splitTopLevelKeywords(rawSql);
  if (!parsed) {
    return {
      visualizable: false,
      reason:
        "This statement uses multi-query, CTE, DML/DDL, or set operations (UNION/INTERSECT). Execution succeeded—displaying final result table.",
      stages: [],
      finalResult,
    };
  }

  try {
    const stages: ExecutionStage[] = [];
    let step = 1;

    // Stage 1: FROM base table
    const fromAliasPart =
      parsed.baseAlias !== parsed.baseTable
        ? `${parsed.baseTable} ${parsed.baseAlias}`
        : parsed.baseTable;
    const baseRes = await provider.executeQuery(
      `SELECT * FROM ${fromAliasPart} LIMIT 50;`
    );
    if (!baseRes.ok) {
      return {
        visualizable: false,
        reason: "Unable to isolate base FROM table; displaying final execution result.",
        stages: [],
        finalResult,
      };
    }

    let currentRows: AnimatedRow[] = baseRes.rows.map((r) => ({
      data: r,
      status: "kept",
    }));
    let currentCols = baseRes.columns.map((c) => c.name);

    stages.push({
      stepNumber: step++,
      stage: "FROM",
      title: `Load base table "${parsed.baseTable}"`,
      explanation: `SQL always starts at FROM, reading the ${baseRes.rows.length} row(s) from ${parsed.baseTable} before any filtering or projection.`,
      sqlHighlight: `FROM ${fromAliasPart}`,
      columns: currentCols,
      rows: currentRows,
      stats: { inputCount: baseRes.rows.length, outputCount: baseRes.rows.length },
    });

    // Stage 2: JOINs
    if (parsed.joins.length > 0) {
      const joinedRes = await provider.executeQuery(
        `SELECT * FROM ${parsed.fromClause} LIMIT 60;`
      );
      if (joinedRes.ok) {
        const joinCols = joinedRes.columns.map((c) => c.name);
        const mappedJoined: AnimatedRow[] = joinedRes.rows.map((r) => {
          const hasNullRight = Object.values(r).some((v) => v === null);
          return {
            data: r,
            status: hasNullRight ? "unmatched" : "matched",
          };
        });
        stages.push({
          stepNumber: step++,
          stage: "JOIN",
          title: `Combine rows with ${parsed.joins.map((j) => j.type).join(", ")}`,
          explanation: `Matches rows across tables using the ON condition(s). Matched pairs are highlighted; unmatched outer rows retain NULL values.`,
          sqlHighlight: parsed.joins.map((j) => j.raw).join(" "),
          columns: joinCols,
          rows: mappedJoined,
          stats: {
            inputCount: currentRows.length,
            outputCount: mappedJoined.length,
          },
        });
        currentRows = mappedJoined;
        currentCols = joinCols;
      }
    }

    // Stage 3: WHERE
    if (parsed.whereExpr) {
      const whereProbe = await provider.executeQuery(
        `SELECT *, CASE WHEN (${parsed.whereExpr}) THEN 1 ELSE 0 END AS __qq_keep FROM ${parsed.fromClause} LIMIT 60;`
      );
      if (whereProbe.ok) {
        const colsNoFlag = whereProbe.columns
          .map((c) => c.name)
          .filter((n) => n !== "__qq_keep");
        const annotated: AnimatedRow[] = whereProbe.rows.map((r) => {
          const keep = Number(r.__qq_keep) === 1;
          const cleanRow: Record<string, unknown> = {};
          for (const c of colsNoFlag) cleanRow[c] = r[c];
          return {
            data: cleanRow,
            status: keep ? "kept" : "filtered",
          };
        });
        const keptRows = annotated.filter((r) => r.status === "kept");
        stages.push({
          stepNumber: step++,
          stage: "WHERE",
          title: "Filter individual rows with WHERE",
          explanation: `Evaluates (${parsed.whereExpr}) on every row. ${keptRows.length} row(s) pass; ${annotated.length - keptRows.length} row(s) are eliminated before grouping.`,
          sqlHighlight: `WHERE ${parsed.whereExpr}`,
          columns: colsNoFlag,
          rows: annotated,
          stats: {
            inputCount: annotated.length,
            outputCount: keptRows.length,
          },
        });
        currentRows = keptRows;
        currentCols = colsNoFlag;
      }
    }

    // Stage 4: GROUP BY
    let groupBuckets: GroupBucket[] = [];
    if (parsed.groupByExpr) {
      const whereSql = parsed.whereExpr ? `WHERE ${parsed.whereExpr}` : "";
      const groupKeys = parsed.groupByExpr.split(",").map((s) => s.trim());

      // Fetch pre-group rows tagged with group key
      const memberRes = await provider.executeQuery(
        `SELECT * FROM ${parsed.fromClause} ${whereSql} LIMIT 60;`
      );
      const aggRes = await provider.executeQuery(
        `SELECT ${parsed.selectExpr} FROM ${parsed.fromClause} ${whereSql} GROUP BY ${parsed.groupByExpr} LIMIT 60;`
      );

      if (memberRes.ok && aggRes.ok) {
        const keyCols = groupKeys.map((k) => k.split(".").pop()!.trim());
        const membersByGroup = new Map<string, Record<string, unknown>[]>();
        for (const m of memberRes.rows) {
          const gk = keyCols
            .map((kc) => String(m[kc] ?? "NULL"))
            .join(" | ");
          if (!membersByGroup.has(gk)) membersByGroup.set(gk, []);
          membersByGroup.get(gk)!.push(m);
        }

        groupBuckets = aggRes.rows.map((aggRow) => {
          const gk = keyCols
            .map((kc) => {
              const foundKey = Object.keys(aggRow).find(
                (rk) => rk.toLowerCase() === kc.toLowerCase()
              );
              return foundKey ? String(aggRow[foundKey] ?? "NULL") : String(Object.values(aggRow)[0] ?? "");
            })
            .join(" | ");
          return {
            groupKey: gk || "Group",
            members: membersByGroup.get(gk) ?? [],
            aggregateRow: aggRow,
            kept: true,
          };
        });

        stages.push({
          stepNumber: step++,
          stage: "GROUP BY",
          title: `Collapse rows into groups (${parsed.groupByExpr})`,
          explanation: `Rows sharing identical values for ${parsed.groupByExpr} are grouped into ${groupBuckets.length} bucket(s) so aggregate functions (COUNT, SUM, AVG, MIN, MAX) can compute one value per group.`,
          sqlHighlight: `GROUP BY ${parsed.groupByExpr}`,
          columns: aggRes.columns.map((c) => c.name),
          rows: aggRes.rows.map((r) => ({ data: r, status: "kept" })),
          groups: groupBuckets,
          stats: {
            inputCount: memberRes.rows.length,
            outputCount: groupBuckets.length,
          },
        });
      }
    }

    // Stage 5: HAVING
    if (parsed.havingExpr && parsed.groupByExpr) {
      const whereSql = parsed.whereExpr ? `WHERE ${parsed.whereExpr}` : "";
      const havingProbe = await provider.executeQuery(
        `SELECT ${parsed.selectExpr}, CASE WHEN (${parsed.havingExpr}) THEN 1 ELSE 0 END AS __qq_having FROM ${parsed.fromClause} ${whereSql} GROUP BY ${parsed.groupByExpr} LIMIT 60;`
      );
      if (havingProbe.ok) {
        const colsNoFlag = havingProbe.columns
          .map((c) => c.name)
          .filter((n) => n !== "__qq_having");
        const annotated: AnimatedRow[] = havingProbe.rows.map((r) => {
          const keep = Number(r.__qq_having) === 1;
          const cleanRow: Record<string, unknown> = {};
          for (const c of colsNoFlag) cleanRow[c] = r[c];
          return { data: cleanRow, status: keep ? "kept" : "filtered" };
        });
        const keptCount = annotated.filter((a) => a.status === "kept").length;
        stages.push({
          stepNumber: step++,
          stage: "HAVING",
          title: "Filter grouped buckets with HAVING",
          explanation: `Applies (${parsed.havingExpr}) after aggregation. ${keptCount} group(s) survive; ${annotated.length - keptCount} group(s) are dropped.`,
          sqlHighlight: `HAVING ${parsed.havingExpr}`,
          columns: colsNoFlag,
          rows: annotated,
          stats: { inputCount: annotated.length, outputCount: keptCount },
        });
      }
    }

    // Stage 6: WINDOW (if OVER detected)
    if (parsed.hasWindow) {
      const whereSql = parsed.whereExpr ? `WHERE ${parsed.whereExpr}` : "";
      const groupSql = parsed.groupByExpr ? `GROUP BY ${parsed.groupByExpr}` : "";
      const havingSql = parsed.havingExpr ? `HAVING ${parsed.havingExpr}` : "";
      const winRes = await provider.executeQuery(
        `SELECT ${parsed.selectExpr} FROM ${parsed.fromClause} ${whereSql} ${groupSql} ${havingSql} LIMIT 60;`
      );
      if (winRes.ok) {
        stages.push({
          stepNumber: step++,
          stage: "WINDOW",
          title: "Compute Window Functions (OVER)",
          explanation:
            "Evaluates OVER (PARTITION BY ... ORDER BY ...) across row frames without collapsing individual rows like GROUP BY does.",
          sqlHighlight: "SELECT ... OVER (...)",
          columns: winRes.columns.map((c) => c.name),
          rows: winRes.rows.map((r) => ({ data: r, status: "highlighted" })),
          stats: { inputCount: winRes.rows.length, outputCount: winRes.rows.length },
        });
      }
    }

    // Stage 7: SELECT projection (+ DISTINCT)
    const whereSql = parsed.whereExpr ? `WHERE ${parsed.whereExpr}` : "";
    const groupSql = parsed.groupByExpr ? `GROUP BY ${parsed.groupByExpr}` : "";
    const havingSql = parsed.havingExpr ? `HAVING ${parsed.havingExpr}` : "";
    const selectOnlyRes = await provider.executeQuery(
      `SELECT ${parsed.distinct ? "DISTINCT " : ""}${parsed.selectExpr} FROM ${parsed.fromClause} ${whereSql} ${groupSql} ${havingSql} LIMIT 60;`
    );
    if (selectOnlyRes.ok) {
      stages.push({
        stepNumber: step++,
        stage: parsed.distinct ? "DISTINCT" : "SELECT",
        title: parsed.distinct
          ? "Project columns & deduplicate with DISTINCT"
          : "Project SELECT expressions & aliases",
        explanation: parsed.distinct
          ? "Evaluates SELECT expressions and removes duplicate output rows."
          : "Picks the final columns, aliases, and computed expressions for the result set.",
        sqlHighlight: `SELECT ${parsed.distinct ? "DISTINCT " : ""}${parsed.selectExpr}`,
        columns: selectOnlyRes.columns.map((c) => c.name),
        rows: selectOnlyRes.rows.map((r) => ({ data: r, status: "kept" })),
        stats: {
          inputCount: selectOnlyRes.rows.length,
          outputCount: selectOnlyRes.rows.length,
        },
      });
    }

    // Stage 8: ORDER BY / LIMIT
    if (parsed.orderByExpr || parsed.limitExpr) {
      stages.push({
        stepNumber: step++,
        stage: parsed.orderByExpr ? "ORDER BY" : "LIMIT",
        title: [
          parsed.orderByExpr ? `Sort by ${parsed.orderByExpr}` : "",
          parsed.limitExpr ? `Restrict to LIMIT ${parsed.limitExpr}` : "",
        ]
          .filter(Boolean)
          .join(" & "),
        explanation:
          "Sorting (ORDER BY) and pagination (LIMIT/OFFSET) execute last, after all SELECT aliases and window calculations are complete.",
        sqlHighlight: [
          parsed.orderByExpr ? `ORDER BY ${parsed.orderByExpr}` : "",
          parsed.limitExpr ? `LIMIT ${parsed.limitExpr}` : "",
        ]
          .filter(Boolean)
          .join(" "),
        columns: finalResult.columns.map((c) => c.name),
        rows: finalResult.rows.map((r) => ({ data: r, status: "highlighted" })),
        stats: {
          inputCount: selectOnlyRes.ok ? selectOnlyRes.rows.length : finalResult.rows.length,
          outputCount: finalResult.rows.length,
        },
      });
    }

    return {
      visualizable: true,
      stages,
      finalResult,
    };
  } catch {
    return {
      visualizable: false,
      reason: "Could not decompose this query automatically; showing final execution output.",
      stages: [],
      finalResult,
    };
  }
}
