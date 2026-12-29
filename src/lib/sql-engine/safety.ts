import type { MistakeCategory, SqlEngine } from "./types";

const PG_BLOCKED_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /\bCOPY\b[\s\S]*\bPROGRAM\b/i,
    reason: "Executing OS programs via COPY PROGRAM is restricted in the practice sandbox.",
  },
  {
    pattern: /\b(pg_read_file|pg_read_binary_file|pg_ls_dir|lo_import|lo_export)\s*\(/i,
    reason: "Filesystem access functions are disabled in the sandbox.",
  },
  {
    pattern: /\bpg_sleep\s*\(\s*([3-9]|\d{2,})/i,
    reason: "Long sleep calls (> 2s) are blocked to prevent query timeouts.",
  },
  {
    pattern: /\b(CREATE|ALTER|DROP)\s+(DATABASE|ROLE|USER|TABLESPACE)\b/i,
    reason: "Server-wide role and database DDL statements are disabled in the sandbox.",
  },
];

const MYSQL_BLOCKED_PATTERNS: Array<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /\bUSE\s+`?(mysql|sys|information_schema|performance_schema)`?\b/i,
    reason: "Switching to system schemas is restricted in the sandbox.",
  },
  {
    pattern: /\b(mysql|sys|performance_schema)\s*\./i,
    reason: "Accessing internal MySQL system tables is restricted.",
  },
  {
    pattern: /\b(CREATE|DROP|ALTER)\s+(DATABASE|SCHEMA|USER|ROLE|EVENT|TRIGGER|FUNCTION|PROCEDURE)\b/i,
    reason: "Server-level DDL and stored routine creation are disabled in the sandbox.",
  },
  {
    pattern: /\b(GRANT|REVOKE|FLUSH|SHUTDOWN|RESET|KILL|PURGE)\b/i,
    reason: "Administrative privilege and server control commands are disabled.",
  },
  {
    pattern: /\b(INTO\s+(OUTFILE|DUMPFILE)|LOAD_FILE\s*\(|LOAD\s+DATA)\b/i,
    reason: "Server filesystem operations are blocked in the sandbox.",
  },
  {
    pattern: /\bSLEEP\s*\(\s*([3-9]|\d{2,})/i,
    reason: "Long SLEEP() calls (> 2s) are blocked in the sandbox.",
  },
];

export function validateSqlSafety(
  sql: string,
  engine: SqlEngine
): { safe: boolean; reason?: string } {
  const trimmed = sql.trim();
  if (!trimmed) {
    return { safe: false, reason: "Query is empty. Write a SQL statement to execute." };
  }
  if (trimmed.length > 25000) {
    return { safe: false, reason: "Query exceeds maximum allowed length (25,000 characters)." };
  }

  const patterns = engine === "postgresql" ? PG_BLOCKED_PATTERNS : MYSQL_BLOCKED_PATTERNS;
  for (const rule of patterns) {
    if (rule.pattern.test(trimmed)) {
      return { safe: false, reason: rule.reason };
    }
  }
  return { safe: true };
}

export function classifySqlError(
  message: string,
  engine: SqlEngine,
  sql: string
): { category: MistakeCategory; hint?: string } {
  const lower = message.toLowerCase();

  if (lower.includes("timeout") || lower.includes("max_execution_time") || lower.includes("canceling statement")) {
    return {
      category: "TIMEOUT",
      hint: "Your query exceeded the 3-4 second sandbox timeout. Check for accidental cross joins (missing JOIN ON condition) or infinite recursive CTEs.",
    };
  }

  // Dialect-specific cross-engine mistake tips
  if (engine === "postgresql") {
    if (/\bshow\s+tables\b/i.test(sql)) {
      return {
        category: "DIALECT_MISMATCH",
        hint: "SHOW TABLES is MySQL syntax. In PostgreSQL, query information_schema.tables or inspect the Schema Explorer on the left.",
      };
    }
    if (/\bdate_format\s*\(/i.test(sql) || /\bifnull\s*\(/i.test(sql) || /\bgroup_concat\s*\(/i.test(sql)) {
      return {
        category: "DIALECT_MISMATCH",
        hint: "Detected MySQL-specific functions (DATE_FORMAT / IFNULL / GROUP_CONCAT). In PostgreSQL use TO_CHAR, COALESCE, and STRING_AGG.",
      };
    }
    if (/`[^`]+`/.test(sql)) {
      return {
        category: "DIALECT_MISMATCH",
        hint: 'Backticks (`) are MySQL identifier quotes. PostgreSQL uses double quotes ("identifier") when quoting identifiers.',
      };
    }
  } else {
    if (/\bilike\b/i.test(sql) || /::\w+/.test(sql) || /\bstring_agg\s*\(/i.test(sql) || /\bdate_trunc\s*\(/i.test(sql)) {
      return {
        category: "DIALECT_MISMATCH",
        hint: "Detected PostgreSQL syntax (ILIKE, ::cast, STRING_AGG, or DATE_TRUNC). In MySQL 8.0 use LIKE, CAST(... AS ...), GROUP_CONCAT, or DATE_FORMAT.",
      };
    }
  }

  if (lower.includes("group by") || lower.includes("only_full_group_by") || lower.includes("must appear in the group by")) {
    return {
      category: "GROUP_BY_ERROR",
      hint: "Every non-aggregated column in your SELECT list must be included in the GROUP BY clause.",
    };
  }

  if (lower.includes("does not exist") || lower.includes("unknown column") || lower.includes("doesn't exist")) {
    return {
      category: "SYNTAX_ERROR",
      hint: "Double-check table and column names in the Schema Explorer, and verify table aliases.",
    };
  }

  if (lower.includes("ambiguous")) {
    return {
      category: "JOIN_CARDINALITY",
      hint: "Qualify shared column names with their table alias (e.g., c.id instead of id) when joining multiple tables.",
    };
  }

  if (lower.includes("syntax error") || lower.includes("you have an error in your sql syntax")) {
    return {
      category: "SYNTAX_ERROR",
      hint: "Check SQL clause order (SELECT -> FROM -> JOIN -> WHERE -> GROUP BY -> HAVING -> ORDER BY -> LIMIT), quotes, and commas.",
    };
  }

  return { category: "SYNTAX_ERROR" };
}
