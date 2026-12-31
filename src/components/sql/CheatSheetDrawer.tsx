"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookOpenCheck, Check, Copy, Search, Sparkles, X } from "lucide-react";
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
    pg: "SELECT DATE_TRUNC('month', created_at),\n  TO_CHAR(created_at, 'YYYY-MM')\nFROM orders;",
    mysql: "SELECT DATE_FORMAT(created_at, '%Y-%m-01'),\n  DATE_FORMAT(created_at, '%Y-%m')\nFROM orders;",
    note: "Common interview pattern for monthly cohort and growth charts.",
  },
  {
    category: "Write / Upsert",
    title: "Insert or Update (Upsert)",
    pg: "INSERT INTO tags (id, label) VALUES (1, 'sql')\nON CONFLICT (id) DO UPDATE\n  SET label = EXCLUDED.label;",
    mysql: "INSERT INTO tags (id, label) VALUES (1, 'sql')\nON DUPLICATE KEY UPDATE\n  label = VALUES(label);",
    note: "PostgreSQL also supports RETURNING * after INSERT/UPDATE/DELETE.",
  },
];

const CATEGORIES = ["All", "Basics", "JOINs", "Aggregates", "Window", "NULLs", "Dates", "Write / Upsert"];

interface CheatSheetDrawerProps {
  open: boolean;
  onClose: () => void;
}

type DialectMode = "both" | "postgresql" | "mysql";

export function CheatSheetDrawer({ open, onClose }: CheatSheetDrawerProps) {
  const [query, setQuery] = React.useState("");
  const [category, setCategory] = React.useState("All");
  const [dialect, setDialect] = React.useState<DialectMode>("both");
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  // Close cleanly with Escape key
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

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

  const handleCopy = async (sql: string, key: string) => {
    await navigator.clipboard.writeText(sql);
    setCopiedKey(key);
    playStepClick();
    toast.success("Snippet copied to clipboard");
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          {/* Frosted backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
          />

          {/* Floating Glaze Command Deck Overlay with Liquid Clip-Path + Scale Morph Reveal */}
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-label="SQL Cheat Sheet"
            initial={{
              opacity: 0,
              scale: 0.92,
              y: 28,
              clipPath: "inset(8% 6% 12% 6% round 36px)",
            }}
            animate={{
              opacity: 1,
              scale: 1,
              y: 0,
              clipPath: "inset(0% 0% 0% 0% round 28px)",
            }}
            exit={{
              opacity: 0,
              scale: 0.94,
              y: 18,
              clipPath: "inset(6% 6% 10% 6% round 32px)",
            }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="qq-glaze-dark-panel relative z-10 flex w-full max-w-4xl max-h-[88vh] flex-col overflow-hidden !rounded-[28px] border border-white/12 shadow-2xl"
          >
            {/* Subtle ambient aurora bloom */}
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
              style={{ background: "radial-gradient(circle, #ff5512 0%, #2b59ff 65%, transparent 100%)" }}
            />

            {/* Header */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 sm:px-6 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FF5512]/20 border border-[#FF5512]/35 text-[#FF5512]">
                  <BookOpenCheck className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="text-lg font-medium tracking-[-0.02em] text-white flex items-center gap-2">
                    SQL Reference Deck
                    <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                      {filtered.length} snippets
                    </span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Compare PostgreSQL &amp; MySQL 8.0 idioms side by side
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-flex rounded-lg border border-white/10 bg-white/5 px-2 py-1 font-mono text-[10px] text-slate-400">
                  ESC to close
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close cheat sheet"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 text-slate-300 hover:bg-white/15 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Search + Dialect Mode Switch + Category Strip */}
            <div className="relative z-10 border-b border-white/10 px-5 sm:px-6 py-3.5 space-y-3 bg-white/[0.02]">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search JOIN, LAG, COALESCE, upsert..."
                    className="h-9 w-full rounded-full border border-white/10 bg-black/30 pl-10 pr-4 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-[#FF5512]/70"
                  />
                </div>

                {/* 3-Way Dialect Toggle */}
                <div className="inline-flex rounded-full border border-white/10 bg-black/30 p-1 text-[11px] font-semibold">
                  {(
                    [
                      { id: "both", label: "Side-by-Side" },
                      { id: "postgresql", label: "PG" },
                      { id: "mysql", label: "MySQL" },
                    ] as Array<{ id: DialectMode; label: string }>
                  ).map((d) => {
                    const active = dialect === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => setDialect(d.id)}
                        className="relative rounded-full px-3 py-1 transition-colors cursor-pointer"
                        style={{ color: active ? "#FFFFFF" : "#94A3B8" }}
                      >
                        {active && (
                          <motion.span
                            layoutId="cheat-dialect-pill"
                            transition={{ type: "spring", stiffness: 400, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-[#FF5512]"
                          />
                        )}
                        <span className="relative z-10">{d.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className="shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-medium border transition-colors cursor-pointer"
                      style={
                        active
                          ? {
                              backgroundColor: "#FFFFFF",
                              borderColor: "#FFFFFF",
                              color: "#111418",
                            }
                          : {
                              backgroundColor: "rgba(255,255,255,0.04)",
                              borderColor: "rgba(255,255,255,0.1)",
                              color: "#CBD5E1",
                            }
                      }
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Snippet Cards Grid */}
            <div className="qq-sidebar-scroll relative z-10 flex-1 overflow-y-auto p-5 sm:p-6">
              {filtered.length === 0 ? (
                <div className="py-14 text-center space-y-2">
                  <Sparkles className="h-5 w-5 text-[#FF5512] mx-auto opacity-75" />
                  <p className="text-sm text-slate-300">
                    No snippets match &ldquo;{query}&rdquo;.
                  </p>
                </div>
              ) : (
                <div className={dialect === "both" ? "space-y-3.5" : "grid gap-3.5 md:grid-cols-2"}>
                  {filtered.map((item, idx) => {
                    const isIdentical = item.pg === item.mysql;
                    return (
                      <motion.div
                        key={item.title}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.28, delay: Math.min(idx * 0.03, 0.22), ease: "easeOut" }}
                        className="rounded-[20px] border border-white/10 bg-white/[0.035] p-4 space-y-3 hover:border-white/20 transition-colors"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span className="rounded-full bg-[#FF5512]/15 border border-[#FF5512]/30 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#FFB18A]">
                              {item.category}
                            </span>
                            <h3 className="text-sm font-medium tracking-tight text-white">
                              {item.title}
                            </h3>
                          </div>
                          {dialect === "both" && isIdentical && (
                            <span className="rounded-full bg-emerald-500/15 border border-emerald-500/25 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                              Identical syntax
                            </span>
                          )}
                        </div>

                        {dialect === "both" && !isIdentical ? (
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            {(
                              [
                                { label: "PostgreSQL", sql: item.pg, key: `${item.title}-pg`, dot: "#38BDF8" },
                                { label: "MySQL 8.0", sql: item.mysql, key: `${item.title}-my`, dot: "#FF5512" },
                              ] as const
                            ).map((col) => (
                              <div
                                key={col.key}
                                className="overflow-hidden rounded-2xl border border-white/10 bg-[#090c12]"
                              >
                                <div className="flex items-center justify-between border-b border-white/[0.07] px-3 py-1.5">
                                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-slate-300">
                                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: col.dot }} />
                                    {col.label}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(col.sql, col.key)}
                                    className="inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-white cursor-pointer"
                                  >
                                    {copiedKey === col.key ? (
                                      <Check className="h-3 w-3 text-emerald-400" />
                                    ) : (
                                      <Copy className="h-3 w-3" />
                                    )}
                                    {copiedKey === col.key ? "Copied" : "Copy"}
                                  </button>
                                </div>
                                <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-relaxed text-slate-200">
                                  <code>{col.sql}</code>
                                </pre>
                              </div>
                            ))}
                          </div>
                        ) : (
                          (() => {
                            const activeSql = dialect === "mysql" ? item.mysql : item.pg;
                            const key = `${item.title}-${dialect}`;
                            const dotColor = dialect === "mysql" ? "#FF5512" : "#38BDF8";
                            return (
                              <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#090c12]">
                                <div className="flex items-center justify-between border-b border-white/[0.07] px-3 py-1.5">
                                  <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-slate-300">
                                    <span className="h-1.5 w-1.5 rounded-full" style={{ background: dotColor }} />
                                    {dialect === "mysql"
                                      ? "MySQL 8.0"
                                      : isIdentical && dialect === "both"
                                      ? "PostgreSQL & MySQL 8.0"
                                      : "PostgreSQL"}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleCopy(activeSql, key)}
                                    className="inline-flex items-center gap-1 text-[10px] text-slate-400 hover:text-white cursor-pointer"
                                  >
                                    {copiedKey === key ? (
                                      <Check className="h-3 w-3 text-emerald-400" />
                                    ) : (
                                      <Copy className="h-3 w-3" />
                                    )}
                                    {copiedKey === key ? "Copied" : "Copy"}
                                  </button>
                                </div>
                                <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-relaxed text-slate-200">
                                  <code>{activeSql}</code>
                                </pre>
                              </div>
                            );
                          })()
                        )}

                        <p className="text-[11.5px] leading-relaxed text-slate-400">{item.note}</p>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.section>
        </div>
      )}
    </AnimatePresence>
  );
}
