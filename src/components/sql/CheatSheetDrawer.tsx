"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpenCheck, Check, Copy, Search, X } from "lucide-react";
import { toast } from "sonner";
import { playStepClick } from "@/lib/sound-fx";

interface CheatEntry {
  category: string;
  title: string;
  pg: string;
  mysql: string;
  note: string;
}

const CHEAT_ENTRIES: CheatEntry[] = [
  {
    category: "Basics",
    title: "Select, Filter & Sort",
    pg: "SELECT name, salary FROM employees\nWHERE salary >= 90000\nORDER BY salary DESC LIMIT 5 OFFSET 0;",
    mysql: "SELECT name, salary FROM employees\nWHERE salary >= 90000\nORDER BY salary DESC LIMIT 5 OFFSET 0;",
    note: "Logical order: FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.",
  },
  {
    category: "Basics",
    title: "Case-Insensitive Match",
    pg: "SELECT * FROM users WHERE email ILIKE '%@gmail.com';",
    mysql: "SELECT * FROM users WHERE LOWER(email) LIKE '%@gmail.com';",
    note: "PostgreSQL has ILIKE natively; MySQL LIKE depends on collation.",
  },
  {
    category: "JOINs",
    title: "INNER vs LEFT JOIN",
    pg: "SELECT e.name, d.name\nFROM employees e\nLEFT JOIN departments d ON e.department_id = d.id;",
    mysql: "SELECT e.name, d.name\nFROM employees e\nLEFT JOIN departments d ON e.department_id = d.id;",
    note: "LEFT JOIN preserves unmatched left rows with NULLs on the right side.",
  },
  {
    category: "Aggregates",
    title: "GROUP BY + HAVING",
    pg: "SELECT department_id, COUNT(*), ROUND(AVG(salary), 0)\nFROM employees\nGROUP BY department_id\nHAVING COUNT(*) >= 3;",
    mysql: "SELECT department_id, COUNT(*), ROUND(AVG(salary), 0)\nFROM employees\nGROUP BY department_id\nHAVING COUNT(*) >= 3;",
    note: "WHERE filters rows before grouping; HAVING filters buckets after grouping.",
  },
  {
    category: "Aggregates",
    title: "Concatenate Group Strings",
    pg: "SELECT department_id, STRING_AGG(name, ', ')\nFROM employees GROUP BY department_id;",
    mysql: "SELECT department_id, GROUP_CONCAT(name SEPARATOR ', ')\nFROM employees GROUP BY department_id;",
    note: "Handy for rolling lists into one cell per group.",
  },
  {
    category: "Window",
    title: "Top N Per Group",
    pg: "WITH ranked AS (\n  SELECT *, DENSE_RANK() OVER (\n    PARTITION BY department_id ORDER BY salary DESC\n  ) AS rnk FROM employees\n)\nSELECT * FROM ranked WHERE rnk <= 3;",
    mysql: "WITH ranked AS (\n  SELECT *, DENSE_RANK() OVER (\n    PARTITION BY department_id ORDER BY salary DESC\n  ) AS rnk FROM employees\n)\nSELECT * FROM ranked WHERE rnk <= 3;",
    note: "DENSE_RANK keeps ties without skipping ranks (1, 1, 2).",
  },
  {
    category: "Window",
    title: "Month-Over-Month (LAG)",
    pg: "SELECT month, rev,\n  rev - LAG(rev) OVER (ORDER BY month) AS delta\nFROM monthly_sales;",
    mysql: "SELECT month, rev,\n  rev - LAG(rev) OVER (ORDER BY month) AS delta\nFROM monthly_sales;",
    note: "LAG looks backward; LEAD looks forward within the window frame.",
  },
  {
    category: "NULLs",
    title: "Fallback Default Value",
    pg: "SELECT COALESCE(department_id, 0) FROM employees;",
    mysql: "SELECT IFNULL(department_id, 0) FROM employees;",
    note: "COALESCE works in both engines and accepts multiple fallbacks.",
  },
  {
    category: "Dates",
    title: "Truncate / Format Dates",
    pg: "SELECT DATE_TRUNC('month', created_at), TO_CHAR(created_at, 'YYYY-MM')\nFROM orders;",
    mysql: "SELECT DATE_FORMAT(created_at, '%Y-%m-01'), DATE_FORMAT(created_at, '%Y-%m')\nFROM orders;",
    note: "Common interview pattern for monthly cohort and growth charts.",
  },
  {
    category: "Write / Upsert",
    title: "Insert or Update (Upsert)",
    pg: "INSERT INTO tags (id, label) VALUES (1, 'sql')\nON CONFLICT (id) DO UPDATE SET label = EXCLUDED.label;",
    mysql: "INSERT INTO tags (id, label) VALUES (1, 'sql')\nON DUPLICATE KEY UPDATE label = VALUES(label);",
    note: "PostgreSQL also supports RETURNING * after INSERT/UPDATE/DELETE.",
  },
];

const CATEGORIES = ["All", "Basics", "JOINs", "Aggregates", "Window", "NULLs", "Dates", "Write / Upsert"];

interface CheatSheetDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CheatSheetDrawer({ open, onClose }: CheatSheetDrawerProps) {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const [dialect, setDialect] = React.useState<"postgresql" | "mysql">("postgresql");
  const [copiedIdx, setCopiedIdx] = React.useState<number | null>(null);

  const filtered = CHEAT_ENTRIES.filter((entry) => {
    const matchCat = category === "All" || entry.category === category;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      entry.title.toLowerCase().includes(q) ||
      entry.category.toLowerCase().includes(q) ||
      entry.pg.toLowerCase().includes(q) ||
      entry.mysql.toLowerCase().includes(q) ||
      entry.note.toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  const handleCopy = async (sql: string, idx: number) => {
    await navigator.clipboard.writeText(sql);
    setCopiedIdx(idx);
    playStepClick();
    toast.success("Snippet copied to clipboard");
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px]"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 360, damping: 34 }}
            className="fixed inset-y-0 right-0 z-50 flex w-full max-w-md flex-col border-l bg-[#10131B] shadow-2xl"
            style={{ borderColor: "var(--border-strong)" }}
          >
            <div
              className="flex items-center justify-between border-b px-4 py-3.5"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div className="flex items-center gap-2">
                <BookOpenCheck className="h-5 w-5 text-[#22D3EE]" />
                <div>
                  <h2 className="text-sm font-bold text-white">SQL Cheat Sheet</h2>
                  <p className="text-[11px] text-[#9AA4B8]">
                    PostgreSQL vs MySQL 8.0 quick reference
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#9AA4B8] hover:bg-white/[0.06] hover:text-white cursor-pointer"
                aria-label="Close cheat sheet"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="border-b p-3 space-y-2.5" style={{ borderColor: "var(--border-subtle)" }}>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#687389]" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search JOIN, LAG, COALESCE..."
                    className="w-full rounded-lg border bg-[#0D1117] py-1.5 pl-8 pr-3 text-xs text-white focus:outline-none focus:ring-1 focus:ring-[#8B5CF6]"
                    style={{ borderColor: "var(--border-subtle)" }}
                  />
                </div>
                <div
                  className="inline-flex rounded-lg border bg-[#0D1117] p-0.5 text-[11px]"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <button
                    type="button"
                    onClick={() => setDialect("postgresql")}
                    className={`rounded-md px-2 py-1 font-semibold cursor-pointer ${
                      dialect === "postgresql"
                        ? "bg-[#8B5CF6] text-white"
                        : "text-[#9AA4B8] hover:text-white"
                    }`}
                  >
                    PG
                  </button>
                  <button
                    type="button"
                    onClick={() => setDialect("mysql")}
                    className={`rounded-md px-2 py-1 font-semibold cursor-pointer ${
                      dialect === "mysql"
                        ? "bg-[#F59E0B] text-[#0B0D12]"
                        : "text-[#9AA4B8] hover:text-white"
                    }`}
                  >
                    MySQL
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium cursor-pointer border transition-colors ${
                      category === cat
                        ? "border-[#22D3EE]/50 bg-[#22D3EE]/15 text-[#67E8F9]"
                        : "border-white/[0.08] bg-[#151A24] text-[#9AA4B8] hover:text-white"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {filtered.map((item, idx) => {
                const snippet = dialect === "postgresql" ? item.pg : item.mysql;
                return (
                  <div
                    key={item.title}
                    className="rounded-xl border bg-[#151A24] p-3 space-y-2"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider text-[#22D3EE]">
                          {item.category}
                        </span>
                        <h3 className="text-xs font-bold text-white">{item.title}</h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy(snippet, idx)}
                        className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10.5px] font-medium text-[#CBD5E1] hover:text-white cursor-pointer"
                        style={{
                          borderColor: "var(--border-subtle)",
                          backgroundColor: "var(--bg-editor)",
                        }}
                      >
                        {copiedIdx === idx ? (
                          <Check className="h-3 w-3 text-[#4ADE80]" />
                        ) : (
                          <Copy className="h-3 w-3" />
                        )}
                        {copiedIdx === idx ? "Copied" : "Copy"}
                      </button>
                    </div>
                    <pre className="overflow-x-auto rounded-lg bg-[#0D1117] p-2.5 font-mono text-[11px] leading-relaxed text-[#E2E8F0]">
                      <code>{snippet}</code>
                    </pre>
                    <p className="text-[11px] text-[#9AA4B8]">{item.note}</p>
                  </div>
                );
              })}
              {filtered.length === 0 && (
                <p className="py-10 text-center text-xs text-[#9AA4B8]">
                  No snippets match &ldquo;{query}&rdquo;.
                </p>
              )}
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
