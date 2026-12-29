export interface ExplainPlanNode {
  id: string;
  nodeType: string;
  relationName?: string;
  alias?: string;
  indexName?: string;
  joinType?: string;
  filter?: string;
  indexCond?: string;
  sortKey?: string[];
  groupKey?: string[];
  startupCost: number;
  totalCost: number;
  planRows: number;
  actualRows?: number;
  actualTimeMs?: number;
  /** Percentage of root total cost (0–100) */
  costSharePct: number;
  severity: "optimal" | "neutral" | "warn" | "bottleneck";
  hint?: string;
  children: ExplainPlanNode[];
}

export interface ParsedExplainResult {
  ok: boolean;
  engine: "postgresql" | "mysql";
  rawText: string;
  root?: ExplainPlanNode;
  planningTimeMs?: number;
  executionTimeMs?: number;
  warnings: string[];
  error?: string;
}

interface PgPlanJson {
  "Node Type": string;
  "Relation Name"?: string;
  Alias?: string;
  "Index Name"?: string;
  "Join Type"?: string;
  Filter?: string;
  "Index Cond"?: string;
  "Sort Key"?: string[];
  "Group Key"?: string[];
  "Startup Cost"?: number;
  "Total Cost"?: number;
  "Plan Rows"?: number;
  "Actual Rows"?: number;
  "Actual Total Time"?: number;
  Plans?: PgPlanJson[];
}

function classifyNode(
  node: PgPlanJson,
  costSharePct: number
): { severity: ExplainPlanNode["severity"]; hint?: string } {
  const type = node["Node Type"];
  if (/Seq Scan/i.test(type) && node.Filter && (node["Plan Rows"] ?? 0) >= 1) {
    return {
      severity: costSharePct >= 50 ? "bottleneck" : "warn",
      hint: `Sequential scan reads every row in "${node["Relation Name"] ?? "table"}" before filtering. On large tables, consider adding an index on the WHERE column.`,
    };
  }
  if (/Index Scan|Index Only Scan/i.test(type)) {
    return {
      severity: "optimal",
      hint: `Fast indexed lookup${node["Index Name"] ? ` using ${node["Index Name"]}` : ""}.`,
    };
  }
  if (/Nested Loop/i.test(type) && costSharePct >= 60) {
    return {
      severity: "warn",
      hint: "Nested Loop dominates total cost — ensure join keys are indexed for large tables.",
    };
  }
  if (/Sort/i.test(type) && costSharePct >= 45) {
    return {
      severity: "warn",
      hint: "Sorting takes a large slice of plan cost. An index matching ORDER BY can avoid explicit sorting.",
    };
  }
  if (/Hash Join|Merge Join/i.test(type)) {
    return {
      severity: "optimal",
      hint: `${type} efficiently combines large relational sets in memory/sorted order.`,
    };
  }
  if (costSharePct >= 75) {
    return {
      severity: "bottleneck",
      hint: "This node accounts for most of the estimated query cost.",
    };
  }
  return { severity: "neutral" };
}

let nodeSeq = 0;

function convertPgNode(raw: PgPlanJson, rootTotalCost: number, warnings: string[]): ExplainPlanNode {
  const totalCost = raw["Total Cost"] ?? 0;
  const selfCost = Math.max(
    0,
    totalCost - (raw.Plans ?? []).reduce((sum, c) => sum + (c["Total Cost"] ?? 0), 0)
  );
  const costSharePct =
    rootTotalCost > 0
      ? Math.min(100, Math.round((selfCost / rootTotalCost) * 100))
      : 0;
  const { severity, hint } = classifyNode(raw, costSharePct);

  if (severity === "bottleneck" || severity === "warn") {
    if (hint) warnings.push(`${raw["Node Type"]}: ${hint}`);
  }

  return {
    id: `plan-${++nodeSeq}`,
    nodeType: raw["Node Type"],
    relationName: raw["Relation Name"],
    alias: raw.Alias,
    indexName: raw["Index Name"],
    joinType: raw["Join Type"],
    filter: raw.Filter,
    indexCond: raw["Index Cond"],
    sortKey: raw["Sort Key"],
    groupKey: raw["Group Key"],
    startupCost: raw["Startup Cost"] ?? 0,
    totalCost,
    planRows: raw["Plan Rows"] ?? 0,
    actualRows: raw["Actual Rows"],
    actualTimeMs: raw["Actual Total Time"],
    costSharePct,
    severity,
    hint,
    children: (raw.Plans ?? []).map((child) =>
      convertPgNode(child, rootTotalCost, warnings)
    ),
  };
}

export function parsePostgresExplainJson(
  payload: unknown,
  rawText: string
): ParsedExplainResult {
  try {
    nodeSeq = 0;
    const arr = Array.isArray(payload) ? payload : JSON.parse(rawText);
    const top = arr?.[0] as {
      Plan?: PgPlanJson;
      "Planning Time"?: number;
      "Execution Time"?: number;
    };
    if (!top?.Plan) {
      return {
        ok: false,
        engine: "postgresql",
        rawText,
        warnings: [],
        error: "Could not locate Plan object in EXPLAIN output.",
      };
    }

    const rootCost = Math.max(0.01, top.Plan["Total Cost"] ?? 0);
    const warnings: string[] = [];
    const root = convertPgNode(top.Plan, rootCost, warnings);

    return {
      ok: true,
      engine: "postgresql",
      rawText: JSON.stringify(arr, null, 2),
      root,
      planningTimeMs: top["Planning Time"],
      executionTimeMs: top["Execution Time"],
      warnings: Array.from(new Set(warnings)),
    };
  } catch (err) {
    return {
      ok: false,
      engine: "postgresql",
      rawText,
      warnings: [],
      error: err instanceof Error ? err.message : "Failed to parse EXPLAIN JSON.",
    };
  }
}

export function parseExplainTextFallback(
  rawText: string,
  engine: "postgresql" | "mysql"
): ParsedExplainResult {
  const lines = rawText
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 0) {
    return {
      ok: false,
      engine,
      rawText,
      warnings: [],
      error: "Empty query plan returned.",
    };
  }

  const root: ExplainPlanNode = {
    id: "text-root",
    nodeType: engine === "mysql" ? "MySQL Query Plan" : "Execution Plan",
    startupCost: 0,
    totalCost: lines.length,
    planRows: lines.length,
    costSharePct: 100,
    severity: /ALL|Seq Scan/i.test(rawText) ? "warn" : "optimal",
    hint:
      engine === "mysql" && /\bALL\b/.test(rawText)
        ? "Full table scan detected (type: ALL). Adding an index on filtered/joined columns speeds up large datasets."
        : "Review each step below from innermost operation outward.",
    children: lines.slice(0, 8).map((line, i) => ({
      id: `line-${i}`,
      nodeType: line.slice(0, 72),
      startupCost: 0,
      totalCost: 0,
      planRows: 0,
      costSharePct: Math.round(100 / Math.min(lines.length, 8)),
      severity: /Seq Scan|\bALL\b/i.test(line)
        ? "warn"
        : /Index/i.test(line)
        ? "optimal"
        : "neutral",
      children: [],
    })),
  };

  return {
    ok: true,
    engine,
    rawText,
    root,
    warnings: root.hint && root.severity === "warn" ? [root.hint] : [],
  };
}
