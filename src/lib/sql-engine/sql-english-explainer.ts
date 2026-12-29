export interface PlainEnglishStep {
  clause: string;
  summary: string;
  detail: string;
}

/**
 * Generates a friendly, clause-by-clause plain-English breakdown of any SQL query
 * in logical execution order (CTEs → FROM → JOIN → WHERE → GROUP BY → HAVING → WINDOW → SELECT → ORDER BY → LIMIT).
 */
export function explainSqlInPlainEnglish(rawSql: string): PlainEnglishStep[] {
  const clean = rawSql
    .replace(/--.*$/gm, " ")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return [];

  const steps: PlainEnglishStep[] = [];

  const cteMatch = clean.match(/^WITH\s+([a-zA-Z_][\w]*)\s+AS\s*\(/i);
  if (cteMatch) {
    steps.push({
      clause: "WITH (CTE)",
      summary: `Build a temporary named step called "${cteMatch[1]}" first`,
      detail:
        "Common Table Expressions break complex logic into readable, reusable building blocks before the main query runs.",
    });
  }

  const fromMatch = clean.match(/\bFROM\s+([a-zA-Z_][\w."`]*)(?:\s+(?:AS\s+)?([a-zA-Z_][\w]*))?/i);
  if (fromMatch) {
    const alias =
      fromMatch[2] && !/^(INNER|LEFT|RIGHT|FULL|CROSS|JOIN|WHERE|GROUP|HAVING|ORDER|LIMIT)$/i.test(fromMatch[2])
        ? ` (nicknamed "${fromMatch[2]}")`
        : "";
    steps.push({
      clause: "FROM",
      summary: `Load rows from table "${fromMatch[1]}"${alias}`,
      detail: "SQL always begins by gathering the base table rows before filtering or picking columns.",
    });
  }

  const joins = Array.from(
    clean.matchAll(/\b((?:INNER|LEFT|RIGHT|FULL|CROSS)?(?:\s+OUTER)?\s*JOIN)\s+([a-zA-Z_][\w."`]*)(?:\s+(?:AS\s+)?([a-zA-Z_][\w]*))?(?:\s+ON\s+([^)]+?(?=\s+(?:INNER|LEFT|RIGHT|FULL|CROSS|JOIN|WHERE|GROUP|HAVING|ORDER|LIMIT|;|$))))?/gi)
  );
  for (const j of joins) {
    const jType = j[1].replace(/\s+/g, " ").trim().toUpperCase();
    const target = j[2];
    const cond = j[4]?.trim();
    steps.push({
      clause: jType,
      summary: `Combine with "${target}"${cond ? ` where ${cond}` : ""}`,
      detail:
        /LEFT/i.test(jType)
          ? "Keeps every row from the left table and fills unmatched right columns with NULL."
          : /INNER|^JOIN$/i.test(jType)
          ? "Keeps only rows that find a matching partner in both tables."
          : "Combines matching records across both tables according to the join rule.",
    });
  }

  const whereMatch = clean.match(/\bWHERE\s+([\s\S]*?)(?=\s+\b(?:GROUP\s+BY|HAVING|ORDER\s+BY|LIMIT|;|$))/i);
  if (whereMatch) {
    steps.push({
      clause: "WHERE",
      summary: `Keep only individual rows where ${whereMatch[1].trim()}`,
      detail: "Runs before grouping or aggregates — rows failing this test are dropped immediately.",
    });
  }

  const groupMatch = clean.match(/\bGROUP\s+BY\s+([\s\S]*?)(?=\s+\b(?:HAVING|ORDER\s+BY|LIMIT|;|$))/i);
  if (groupMatch) {
    steps.push({
      clause: "GROUP BY",
      summary: `Fold rows into buckets sharing the same ${groupMatch[1].trim()}`,
      detail: "Collapses multiple rows per group so COUNT/SUM/AVG/MIN/MAX can summarize each bucket.",
    });
  }

  const havingMatch = clean.match(/\bHAVING\s+([\s\S]*?)(?=\s+\b(?:ORDER\s+BY|LIMIT|;|$))/i);
  if (havingMatch) {
    steps.push({
      clause: "HAVING",
      summary: `Drop groups that fail ${havingMatch[1].trim()}`,
      detail: "Like WHERE, but runs AFTER GROUP BY so it can filter on aggregated totals and averages.",
    });
  }

  if (/\bOVER\s*\(/i.test(clean)) {
    steps.push({
      clause: "WINDOW (OVER)",
      summary: "Calculate ranking, running totals, or LAG/LEAD across row frames",
      detail: "Unlike GROUP BY, window functions add calculated metrics while keeping every individual row visible.",
    });
  }

  const selectMatch = clean.match(/\bSELECT\s+(DISTINCT\s+)?([\s\S]*?)(?=\s+\bFROM\b)/i);
  if (selectMatch) {
    const isDistinct = Boolean(selectMatch[1]);
    const expr = selectMatch[2].trim();
    steps.push({
      clause: isDistinct ? "SELECT DISTINCT" : "SELECT",
      summary: isDistinct
        ? `Return unique combinations of: ${expr}`
        : `Pick output columns/calculations: ${expr === "*" ? "all columns (*)" : expr}`,
      detail: isDistinct
        ? "Removes duplicate rows from the projected output columns."
        : "Computes aliases (AS), math, strings, and chooses exactly which columns appear in the final result.",
    });
  }

  const orderMatch = clean.match(/\bORDER\s+BY\s+([\s\S]*?)(?=\s+\b(?:LIMIT|OFFSET|;|$))/i);
  if (orderMatch) {
    const expr = orderMatch[1].trim();
    steps.push({
      clause: "ORDER BY",
      summary: `Sort final rows by ${expr}`,
      detail: /\bDESC\b/i.test(expr)
        ? "Sorts highest to lowest (DESC) at the very end so order is guaranteed."
        : "Sorts lowest to highest (ASC) at the very end so order is guaranteed.",
    });
  }

  const limitMatch = clean.match(/\bLIMIT\s+(\d+)(?:\s+OFFSET\s+(\d+))?/i);
  if (limitMatch) {
    steps.push({
      clause: limitMatch[2] ? "LIMIT / OFFSET" : "LIMIT",
      summary: limitMatch[2]
        ? `Skip the first ${limitMatch[2]} row(s), then return up to ${limitMatch[1]}`
        : `Return only the first ${limitMatch[1]} row(s)`,
      detail: "Controls page size and top-N cutoffs after sorting is complete.",
    });
  }

  if (steps.length === 0) {
    steps.push({
      clause: "SQL STATEMENT",
      summary: "Executes your SQL statement directly on the sandbox engine",
      detail: "Try a SELECT query with FROM, WHERE, JOIN, GROUP BY, or ORDER BY to get a full pipeline walkthrough.",
    });
  }

  return steps;
}
