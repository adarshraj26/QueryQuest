"use client";

import * as React from "react";
import { format as formatSql } from "sql-formatter";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

const SQL_KEYWORDS = new Set([
  "SELECT",
  "DISTINCT",
  "FROM",
  "WHERE",
  "JOIN",
  "INNER",
  "LEFT",
  "RIGHT",
  "FULL",
  "OUTER",
  "CROSS",
  "ON",
  "AS",
  "AND",
  "OR",
  "NOT",
  "IN",
  "BETWEEN",
  "LIKE",
  "ILIKE",
  "IS",
  "NULL",
  "TRUE",
  "FALSE",
  "GROUP",
  "BY",
  "HAVING",
  "ORDER",
  "ASC",
  "DESC",
  "NULLS",
  "FIRST",
  "LAST",
  "LIMIT",
  "OFFSET",
  "FETCH",
  "NEXT",
  "ROWS",
  "ONLY",
  "WITH",
  "RECURSIVE",
  "OVER",
  "PARTITION",
  "UNION",
  "ALL",
  "INTERSECT",
  "EXCEPT",
  "CASE",
  "WHEN",
  "THEN",
  "ELSE",
  "END",
  "EXISTS",
  "ANY",
  "INSERT",
  "INTO",
  "VALUES",
  "UPDATE",
  "SET",
  "DELETE",
  "CREATE",
  "TABLE",
  "ALTER",
  "INDEX",
  "CONFLICT",
  "DO",
  "RETURNING",
  "EXPLAIN",
  "ANALYZE",
  "FILTER",
  "INTERVAL",
  "DATE",
  "NUMERIC",
  "INT",
  "TEXT",
  "SEPARATOR",
]);

const SQL_FUNCTIONS = new Set([
  "COUNT",
  "SUM",
  "AVG",
  "MIN",
  "MAX",
  "ROW_NUMBER",
  "RANK",
  "DENSE_RANK",
  "LAG",
  "LEAD",
  "COALESCE",
  "IFNULL",
  "NULLIF",
  "ROUND",
  "ABS",
  "CEIL",
  "FLOOR",
  "LOWER",
  "UPPER",
  "LENGTH",
  "TRIM",
  "CONCAT",
  "SUBSTRING",
  "REPLACE",
  "STRING_AGG",
  "GROUP_CONCAT",
  "TO_CHAR",
  "DATE_FORMAT",
  "DATEDIFF",
  "DATE_TRUNC",
  "EXTRACT",
  "NOW",
  "CURRENT_DATE",
  "GENERATE_SERIES",
  "JSONB_EXTRACT_PATH_TEXT",
]);

function highlightSqlTokens(code: string): React.ReactNode[] {
  const tokenRegex =
    /(--[^\n]*|\/\*[\s\S]*?\*\/|'(?:''|[^'])*'|\b\d+(?:\.\d+)?\b|\b[a-zA-Z_][a-zA-Z0-9_]*\b(?:\s*\()|\b[a-zA-Z_][a-zA-Z0-9_]*\b)/g;

  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let m: RegExpExecArray | null;

  while ((m = tokenRegex.exec(code)) !== null) {
    if (m.index > lastIndex) {
      nodes.push(code.slice(lastIndex, m.index));
    }
    const raw = m[0];

    if (raw.startsWith("--") || raw.startsWith("/*")) {
      nodes.push(
        <span key={m.index} className="text-[#687389] italic">
          {raw}
        </span>
      );
    } else if (raw.startsWith("'")) {
      nodes.push(
        <span key={m.index} className="text-[#86EFAC]">
          {raw}
        </span>
      );
    } else if (/^\d/.test(raw)) {
      nodes.push(
        <span key={m.index} className="text-[#FBBF24]">
          {raw}
        </span>
      );
    } else if (raw.endsWith("(")) {
      const fnName = raw.slice(0, -1).trim();
      const upper = fnName.toUpperCase();
      if (SQL_FUNCTIONS.has(upper)) {
        nodes.push(
          <span key={m.index}>
            <span className="font-semibold text-[#67E8F9]">{upper}</span>
            <span>(</span>
          </span>
        );
      } else if (SQL_KEYWORDS.has(upper)) {
        nodes.push(
          <span key={m.index}>
            <span className="font-semibold text-[#C4B5FD]">{upper}</span>
            <span>(</span>
          </span>
        );
      } else {
        nodes.push(raw);
      }
    } else {
      const upper = raw.toUpperCase();
      if (SQL_KEYWORDS.has(upper)) {
        nodes.push(
          <span key={m.index} className="font-semibold text-[#C4B5FD]">
            {raw}
          </span>
        );
      } else {
        nodes.push(
          <span key={m.index} className="text-[#E2E8F0]">
            {raw}
          </span>
        );
      }
    }

    lastIndex = m.index + raw.length;
  }

  if (lastIndex < code.length) {
    nodes.push(code.slice(lastIndex));
  }

  return nodes;
}

export function formatDisplaySql(
  sql: string,
  language: "postgresql" | "mysql" = "postgresql"
): string {
  const trimmed = sql.trim();
  if (!trimmed) return "";
  // Only auto-format single-line or dense SQL when safe
  try {
    return formatSql(trimmed, {
      language,
      keywordCase: "upper",
      tabWidth: 2,
    });
  } catch {
    return trimmed;
  }
}

export function SqlCodeBlock({
  sql,
  language = "postgresql",
  autoFormat = true,
  showCopy = true,
  className = "",
}: {
  sql: string;
  language?: "postgresql" | "mysql";
  autoFormat?: boolean;
  showCopy?: boolean;
  className?: string;
}) {
  const [copied, setCopied] = React.useState(false);

  const displaySql = React.useMemo(
    () => (autoFormat ? formatDisplaySql(sql, language) : sql.trim()),
    [sql, language, autoFormat]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(displaySql);
      setCopied(true);
      toast.success("SQL copied");
      setTimeout(() => setCopied(false), 1500);
    } catch {
      toast.error("Unable to copy SQL");
    }
  };

  return (
    <div
      className={`group relative rounded-lg border border-white/[0.08] bg-[#151A24] p-3 font-mono text-xs leading-relaxed ${className}`}
    >
      {showCopy && (
        <button
          type="button"
          onClick={handleCopy}
          title="Copy SQL"
          className="absolute right-2 top-2 rounded-md border border-white/[0.08] bg-[#0D1117]/90 p-1.5 text-[#9AA4B8] opacity-80 transition hover:text-white hover:opacity-100 cursor-pointer"
        >
          {copied ? (
            <Check className="h-3 w-3 text-[#4ADE80]" />
          ) : (
            <Copy className="h-3 w-3" />
          )}
        </button>
      )}
      <pre className="whitespace-pre-wrap break-words pr-7 text-[#E2E8F0]">
        {highlightSqlTokens(displaySql)}
      </pre>
    </div>
  );
}
