import type { MistakeCategory, ResultColumn } from "./types";

export interface ValidationInput {
  actualColumns: ResultColumn[];
  actualRows: Record<string, unknown>[];
  expectedColumns: string[];
  expectedRows: Record<string, unknown>[];
  requireOrder: boolean;
}

export interface ValidationOutcome {
  isCorrect: boolean;
  feedback: string;
  mistakeCategory?: MistakeCategory;
}

function normalizeValue(val: unknown): string {
  if (val === null || val === undefined) return "__SQL_NULL__";

  if (val instanceof Date) {
    return val.toISOString().slice(0, 19).replace("T", " ");
  }

  if (typeof val === "boolean") {
    return val ? "true" : "false";
  }

  if (typeof val === "bigint") {
    return val.toString();
  }

  if (typeof val === "number") {
    if (Number.isNaN(val)) return "NaN";
    // Normalize float noise (e.g. 12.300000000000001 -> 12.3)
    return Number.isInteger(val) ? String(val) : String(Number(val.toFixed(4)));
  }

  if (typeof val === "string") {
    const trimmed = val.trim();
    // Numeric string normalization ("100.50" == 100.5)
    if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
      const num = Number(trimmed);
      if (Number.isFinite(num)) {
        return Number.isInteger(num) ? String(num) : String(Number(num.toFixed(4)));
      }
    }
    // ISO date-time string normalization across PG/MySQL
    if (/^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}/.test(trimmed)) {
      const d = new Date(trimmed);
      if (!Number.isNaN(d.getTime())) {
        return d.toISOString().slice(0, 19).replace("T", " ");
      }
    }
    return trimmed;
  }

  if (typeof val === "object") {
    try {
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }

  return String(val);
}

function rowToCanonicalArray(
  row: Record<string, unknown>,
  columns: string[]
): string[] {
  // Match column values case-insensitively to handle MySQL/PostgreSQL alias casing
  const keyMap = new Map<string, unknown>();
  for (const [k, v] of Object.entries(row)) {
    keyMap.set(k.toLowerCase(), v);
  }
  return columns.map((col) => normalizeValue(keyMap.get(col.toLowerCase())));
}

export function validateQueryResult(input: ValidationInput): ValidationOutcome {
  const actualColNames = input.actualColumns.map((c) => c.name);
  const expectedLower = input.expectedColumns.map((c) => c.toLowerCase());
  const actualLower = actualColNames.map((c) => c.toLowerCase());

  if (actualLower.length !== expectedLower.length) {
    return {
      isCorrect: false,
      mistakeCategory: "WRONG_COLUMN_NAMES",
      feedback: `Expected ${expectedLower.length} column(s) (${input.expectedColumns.join(", ")}), but your query returned ${actualLower.length} column(s) (${actualColNames.join(", ") || "none"}).`,
    };
  }

  const missingCols = input.expectedColumns.filter(
    (col) => !actualLower.includes(col.toLowerCase())
  );
  if (missingCols.length > 0) {
    return {
      isCorrect: false,
      mistakeCategory: "WRONG_COLUMN_NAMES",
      feedback: `Column mismatch: expected column(s) [${input.expectedColumns.join(", ")}], got [${actualColNames.join(", ")}]. Use AS aliases to match the required output columns.`,
    };
  }

  // Check column order matches expectedColumns
  const colsInOrder = expectedLower.every((col, idx) => actualLower[idx] === col);
  if (!colsInOrder) {
    return {
      isCorrect: false,
      mistakeCategory: "WRONG_COLUMN_NAMES",
      feedback: `Column order differs from specification. Expected [${input.expectedColumns.join(", ")}], got [${actualColNames.join(", ")}].`,
    };
  }

  const expectedRowsCanon = input.expectedRows.map((r) =>
    JSON.stringify(rowToCanonicalArray(r, input.expectedColumns))
  );
  const actualRowsCanon = input.actualRows.map((r) =>
    JSON.stringify(rowToCanonicalArray(r, input.expectedColumns))
  );

  // Check row count
  if (actualRowsCanon.length !== expectedRowsCanon.length) {
    const actualUnique = new Set(actualRowsCanon).size;
    const expectedUnique = new Set(expectedRowsCanon).size;

    if (actualRowsCanon.length > expectedRowsCanon.length && actualUnique === expectedUnique) {
      return {
        isCorrect: false,
        mistakeCategory: "DUPLICATE_ROWS",
        feedback: `Your result has ${actualRowsCanon.length} rows instead of ${expectedRowsCanon.length}, and appears to contain duplicate rows. Consider DISTINCT, GROUP BY, or check your JOIN condition.`,
      };
    }

    // Check if NULL handling might be the cause
    const expectedHasNull = expectedRowsCanon.some((r) => r.includes("__SQL_NULL__"));
    const actualHasNull = actualRowsCanon.some((r) => r.includes("__SQL_NULL__"));
    if (expectedHasNull && !actualHasNull) {
      return {
        isCorrect: false,
        mistakeCategory: "NULL_HANDLING",
        feedback: `Expected ${expectedRowsCanon.length} rows (including NULL values), got ${actualRowsCanon.length}. Check if a JOIN or WHERE condition accidentally dropped NULL records (e.g. LEFT JOIN vs INNER JOIN, or = NULL vs IS NULL).`,
      };
    }

    return {
      isCorrect: false,
      mistakeCategory: "WRONG_ROW_COUNT",
      feedback: `Expected ${expectedRowsCanon.length} row(s), but your query returned ${actualRowsCanon.length} row(s). Review your WHERE, JOIN, GROUP BY, or LIMIT conditions.`,
    };
  }

  // Check exact multiset match first
  const expectedFreq = new Map<string, number>();
  for (const row of expectedRowsCanon) {
    expectedFreq.set(row, (expectedFreq.get(row) ?? 0) + 1);
  }
  const actualFreq = new Map<string, number>();
  for (const row of actualRowsCanon) {
    actualFreq.set(row, (actualFreq.get(row) ?? 0) + 1);
  }

  let sameMultiset = expectedFreq.size === actualFreq.size;
  if (sameMultiset) {
    for (const [k, count] of expectedFreq) {
      if (actualFreq.get(k) !== count) {
        sameMultiset = false;
        break;
      }
    }
  }

  if (!sameMultiset) {
    return {
      isCorrect: false,
      mistakeCategory: "VALUE_MISMATCH",
      feedback:
        "Row count and columns match, but one or more row values differ from the expected output. Check your aggregations, calculations, or filtering logic.",
    };
  }

  if (input.requireOrder) {
    const exactOrder = expectedRowsCanon.every((r, idx) => actualRowsCanon[idx] === r);
    if (!exactOrder) {
      return {
        isCorrect: false,
        mistakeCategory: "MISSING_ORDER_BY",
        feedback:
          "Your result contains the right rows, but they are not sorted as required. Check your ORDER BY columns and ASC/DESC direction.",
      };
    }
  }

  return {
    isCorrect: true,
    feedback: `Passed! Returned ${actualRowsCanon.length} matching row(s) with exact column names and values.`,
  };
}
