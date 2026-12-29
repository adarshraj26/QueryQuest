"use client";

import * as React from "react";
import { ScribbleCircle, ScribbleSparkle } from "./Scribbles";

const SQL_COMMAND_PATTERNS = [
  "SELECT",
  "FROM",
  "WHERE",
  "LEFT OUTER JOIN",
  "RIGHT OUTER JOIN",
  "FULL OUTER JOIN",
  "INNER JOIN",
  "LEFT JOIN",
  "RIGHT JOIN",
  "CROSS JOIN",
  "SELF JOIN",
  "JOIN",
  "GROUP BY",
  "HAVING",
  "ORDER BY",
  "PARTITION BY",
  "NULLS FIRST",
  "NULLS LAST",
  "LIMIT",
  "OFFSET",
  "FETCH FIRST",
  "DISTINCT ON",
  "DISTINCT",
  "WITH RECURSIVE",
  "WITH",
  "UNION ALL",
  "UNION",
  "INTERSECT",
  "EXCEPT",
  "IS NOT NULL",
  "IS NULL",
  "NOT EXISTS",
  "EXISTS",
  "NOT IN",
  "BETWEEN",
  "ILIKE",
  "LIKE",
  "CASE WHEN",
  "DENSE_RANK\\(\\)",
  "ROW_NUMBER\\(\\)",
  "RANK\\(\\)",
  "LAG\\(",
  "LEAD\\(",
  "OVER",
  "COUNT\\(\\*\\)",
  "COUNT\\(",
  "SUM\\(",
  "AVG\\(",
  "MIN\\(",
  "MAX\\(",
  "COALESCE\\(",
  "IFNULL\\(",
  "STRING_AGG\\(",
  "GROUP_CONCAT\\(",
  "TO_CHAR\\(",
  "DATE_FORMAT\\(",
  "DATEDIFF\\(",
  "DATE_TRUNC\\(",
  "EXTRACT\\(",
  "FILTER \\(WHERE",
  "ON CONFLICT",
  "DO UPDATE",
  "RETURNING",
  "CREATE TABLE",
  "ALTER TABLE",
  "INSERT INTO",
  "UPDATE",
  "DELETE FROM",
  "CREATE INDEX",
  "EXPLAIN ANALYZE",
  "EXPLAIN",
  "ONLY_FULL_GROUP_BY",
];

const INLINE_SQL_REGEX = new RegExp(
  `\\b(${SQL_COMMAND_PATTERNS.join("|")})(?=\\b|\\)|\\s|$)`,
  "g"
);

function isSqlCommandCode(code: string): boolean {
  return /\b(SELECT|FROM|WHERE|JOIN|GROUP BY|HAVING|ORDER BY|PARTITION BY|OVER|DENSE_RANK|ROW_NUMBER|RANK|LAG|LEAD|COUNT|SUM|AVG|COALESCE|IFNULL|NULL|EXISTS|LIMIT|OFFSET|DISTINCT|WITH|UNION|CASE|WHEN|RETURNING|CONFLICT|EXPLAIN|CREATE|INSERT|UPDATE|DELETE|STRING_AGG|GROUP_CONCAT|TO_CHAR|DATE_FORMAT|EXTRACT|DATEDIFF|GENERATE_SERIES|FILTER)\b/i.test(
    code
  );
}

function renderPlainWithSqlHighlights(segment: string, keyPrefix: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  INLINE_SQL_REGEX.lastIndex = 0;

  while ((match = INLINE_SQL_REGEX.exec(segment)) !== null) {
    if (match.index > lastIndex) {
      parts.push(segment.slice(lastIndex, match.index));
    }
    const token = match[0];
    parts.push(
      <code
        key={`${keyPrefix}-sql-${match.index}`}
        className="mx-0.5 inline rounded bg-[#22D3EE]/12 px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-[#67E8F9] border border-[#22D3EE]/25"
      >
        {token}
      </code>
    );
    lastIndex = match.index + token.length;
  }

  if (lastIndex < segment.length) {
    parts.push(segment.slice(lastIndex));
  }
  return parts;
}

function renderInlineMarkdown(
  text: string,
  keyPrefix = "in",
  circleTracker?: { used: boolean }
): React.ReactNode[] {
  // Match **bold**, `code`, or *italic*
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*)/g;
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(
        ...renderPlainWithSqlHighlights(
          text.slice(lastIndex, match.index),
          `${keyPrefix}-p-${lastIndex}`
        )
      );
    }

    const tok = match[0];
    if (tok.startsWith("**") && tok.endsWith("**")) {
      const rawInner = tok.slice(2, -2).trim();
      const inner =
        rawInner.startsWith("`") && rawInner.endsWith("`") && rawInner.length > 2
          ? rawInner.slice(1, -1)
          : rawInner.replace(/`/g, "");
      const isCmd = isSqlCommandCode(inner);
      const canCircle =
        circleTracker &&
        !circleTracker.used &&
        inner.length >= 3 &&
        inner.length <= 24 &&
        !inner.endsWith(":");

      if (canCircle) {
        circleTracker.used = true;
        nodes.push(
          <ScribbleCircle
            key={`${keyPrefix}-b-${match.index}`}
            strokeClassName={isCmd ? "text-[#22D3EE]" : "text-[#A78BFA]"}
            className="mx-0.5 font-semibold text-white"
          >
            <span className={isCmd ? "font-mono text-[#67E8F9]" : "font-editorial italic text-[1.08em] text-[#F3F5F9]"}>
              {inner}
            </span>
          </ScribbleCircle>
        );
      } else if (isCmd) {
        nodes.push(
          <code
            key={`${keyPrefix}-b-${match.index}`}
            className="mx-0.5 inline rounded bg-[#22D3EE]/12 px-1.5 py-0.5 font-mono text-[0.9em] font-semibold text-[#67E8F9]"
          >
            {inner}
          </code>
        );
      } else {
        nodes.push(
          <strong
            key={`${keyPrefix}-b-${match.index}`}
            className="font-semibold text-white"
          >
            {inner}
          </strong>
        );
      }
    } else if (tok.startsWith("`") && tok.endsWith("`")) {
      const inner = tok.slice(1, -1);
      const isCmd = isSqlCommandCode(inner);
      nodes.push(
        <code
          key={`${keyPrefix}-c-${match.index}`}
          className={
            isCmd
              ? "mx-0.5 inline rounded-md border border-[#22D3EE]/30 bg-[#22D3EE]/12 px-1.5 py-0.5 font-mono text-[0.88em] font-semibold text-[#67E8F9]"
              : "mx-0.5 inline rounded-md border border-[#8B5CF6]/30 bg-[#8B5CF6]/15 px-1.5 py-0.5 font-mono text-[0.88em] text-[#DDD6FE]"
          }
        >
          {inner}
        </code>
      );
    } else if (tok.startsWith("*") && tok.endsWith("*")) {
      const inner = tok.slice(1, -1);
      nodes.push(
        <em key={`${keyPrefix}-i-${match.index}`} className="italic text-[#E2E8F0]">
          {renderPlainWithSqlHighlights(inner, `${keyPrefix}-em-${match.index}`)}
        </em>
      );
    }

    lastIndex = match.index + tok.length;
  }

  if (lastIndex < text.length) {
    nodes.push(
      ...renderPlainWithSqlHighlights(
        text.slice(lastIndex),
        `${keyPrefix}-tail-${lastIndex}`
      )
    );
  }

  return nodes;
}

export function ScribbleUnderline({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 10"
      fill="none"
      aria-hidden="true"
      className={`h-2.5 w-28 text-[#8B5CF6]/80 ${className}`}
      preserveAspectRatio="none"
    >
      <path
        d="M2 6.5C32 2.5 58 8.5 92 4.5C124 1 152 7.5 178 4"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function RichSqlText({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  if (!text) return null;

  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let listItems: Array<{ ordered: boolean; num?: string; content: string }> = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];
  const circleTracker = { used: false };

  const flushList = (keySeed: number) => {
    if (listItems.length === 0) return;
    const isOrdered = listItems[0].ordered;
    blocks.push(
      <ul key={`list-${keySeed}`} className="space-y-2 my-1">
        {listItems.map((item, idx) => (
          <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
            {isOrdered ? (
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#8B5CF6]/35 bg-[#8B5CF6]/15 font-mono text-[11px] font-semibold text-[#C4B5FD]">
                {item.num ?? idx + 1}
              </span>
            ) : (
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#22D3EE]" />
            )}
            <span className="flex-1">{renderInlineMarkdown(item.content, `li-${keySeed}-${idx}`, circleTracker)}</span>
          </li>
        ))}
      </ul>
    );
    listItems = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();

    if (trimmed.startsWith("```")) {
      flushList(i);
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines = [];
      } else {
        inCodeBlock = false;
        blocks.push(
          <pre
            key={`code-${i}`}
            className="rounded-lg border border-white/[0.08] bg-[#0D1117] p-3 font-mono text-xs text-[#E2E8F0] overflow-x-auto whitespace-pre"
          >
            {codeLines.join("\n")}
          </pre>
        );
        codeLines = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(raw);
      continue;
    }

    if (!trimmed) {
      flushList(i);
      continue;
    }

    const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      if (listItems.length > 0 && listItems[0].ordered) flushList(i);
      listItems.push({ ordered: false, content: bulletMatch[1] });
      continue;
    }

    const orderedMatch = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (orderedMatch) {
      if (listItems.length > 0 && !listItems[0].ordered) flushList(i);
      listItems.push({ ordered: true, num: orderedMatch[1], content: orderedMatch[2] });
      continue;
    }

    flushList(i);

    const headingMatch = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (headingMatch) {
      blocks.push(
        <div key={`h-${i}`} className="pt-2">
          <h4 className="inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-white">
            <ScribbleSparkle className="h-3.5 w-3.5 text-[#22D3EE]" />
            <span>{renderInlineMarkdown(headingMatch[1], `hd-${i}`)}</span>
          </h4>
        </div>
      );
      continue;
    }

    const quoteMatch = trimmed.match(/^>\s+(.+)$/);
    if (quoteMatch) {
      const labeled = quoteMatch[1].match(/^\*\*([^*]+)\*\*\s*(.*)$/);
      blocks.push(
        <div
          key={`q-${i}`}
          className="rounded-xl border border-dashed border-[#22D3EE]/35 bg-[#22D3EE]/8 px-3.5 py-2.5 text-xs text-[#E2E8F0] space-y-1"
        >
          {labeled ? (
            <div className="leading-relaxed">
              <span className="mr-1.5 inline-flex items-center gap-1 font-handwritten text-base font-bold text-[#67E8F9]">
                <ScribbleSparkle className="h-3 w-3 text-[#F472B6]" />
                {labeled[1]}
              </span>
              <span>{renderInlineMarkdown(labeled[2], `qt-${i}`)}</span>
            </div>
          ) : (
            renderInlineMarkdown(quoteMatch[1], `qt-${i}`)
          )}
        </div>
      );
      continue;
    }

    blocks.push(
      <p key={`p-${i}`} className="leading-relaxed">
        {renderInlineMarkdown(trimmed, `p-${i}`, circleTracker)}
      </p>
    );
  }

  flushList(lines.length);

  return <div className={`space-y-2.5 ${className}`}>{blocks}</div>;
}
