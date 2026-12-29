"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Play, RotateCcw, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const PG_SNIPPET = `SELECT
  c.segment,
  COUNT(o.id) AS total_orders,
  ROUND(SUM(o.total_amount)::numeric, 2) AS revenue
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'completed'
GROUP BY c.segment
ORDER BY revenue DESC;`;

const MYSQL_SNIPPET = `SELECT
  c.segment,
  COUNT(o.id) AS total_orders,
  ROUND(SUM(o.total_amount), 2) AS revenue
FROM customers c
INNER JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'completed'
GROUP BY c.segment
ORDER BY revenue DESC;`;

const PREVIEW_ROWS = [
  { segment: "Enterprise", total_orders: 148, revenue: "84,920.50" },
  { segment: "Mid-Market", total_orders: 214, revenue: "51,340.00" },
  { segment: "Startup", total_orders: 189, revenue: "24,185.75" },
];

export function HeroSqlPreview() {
  const [engine, setEngine] = React.useState<"postgresql" | "mysql">("postgresql");
  const [step, setStep] = React.useState<number>(3);
  const [running, setRunning] = React.useState(false);

  const runPreview = () => {
    setRunning(true);
    setStep(1);
    setTimeout(() => setStep(2), 240);
    setTimeout(() => setStep(3), 480);
    setTimeout(() => setRunning(false), 540);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="rounded-2xl border border-white/[0.1] bg-[#0D1117] shadow-2xl overflow-hidden"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#151A24] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#22C55E]/80" />
          <span className="ml-2 font-mono text-xs text-[#9AA4B8]">
            revenue_by_segment.sql
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#0B0D12] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setEngine("postgresql")}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                engine === "postgresql"
                  ? "bg-[#38BDF8]/20 text-[#7DD3FC]"
                  : "text-[#9AA4B8] hover:text-white"
              }`}
            >
              PostgreSQL
            </button>
            <button
              type="button"
              onClick={() => setEngine("mysql")}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${
                engine === "mysql"
                  ? "bg-[#FB923C]/20 text-[#FDBA74]"
                  : "text-[#9AA4B8] hover:text-white"
              }`}
            >
              MySQL 8.0
            </button>
          </div>
          <Button
            size="sm"
            onClick={runPreview}
            disabled={running}
            className="h-7 px-3 text-xs"
          >
            <Play className="h-3 w-3" />
            Run
          </Button>
        </div>
      </div>

      <div className="p-4 font-mono text-xs sm:text-[13px] leading-relaxed text-[#E2E8F0] overflow-x-auto bg-[#0D1117]">
        <pre className="whitespace-pre">
          {engine === "postgresql" ? PG_SNIPPET : MYSQL_SNIPPET}
        </pre>
      </div>

      <div className="border-t border-white/[0.08] bg-[#10131B] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 text-[#9AA4B8]">
          <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
          <span>Pipeline:</span>
          <span className={step >= 1 ? "text-[#67E8F9] font-medium" : ""}>
            FROM + JOIN
          </span>
          <span>→</span>
          <span className={step >= 2 ? "text-[#67E8F9] font-medium" : ""}>
            WHERE + GROUP BY
          </span>
          <span>→</span>
          <span className={step >= 3 ? "text-[#4ADE80] font-medium" : ""}>
            SELECT + ORDER BY
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="success">3 rows · 4 ms</Badge>
          <button
            type="button"
            onClick={() => setStep(3)}
            aria-label="Reset preview"
            className="text-[#9AA4B8] hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="border-t border-white/[0.06] bg-[#0B0D12] overflow-x-auto">
        <table className="w-full text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-white/[0.06] text-[#9AA4B8]">
              <th className="px-4 py-2 font-medium">segment</th>
              <th className="px-4 py-2 font-medium">total_orders</th>
              <th className="px-4 py-2 font-medium">revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            <AnimatePresence mode="popLayout">
              {PREVIEW_ROWS.map((row, idx) => (
                <motion.tr
                  key={`${engine}-${step}-${row.segment}`}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.22, delay: idx * 0.06 }}
                  className="hover:bg-white/[0.02]"
                >
                  <td className="px-4 py-2 text-[#F3F5F9]">{row.segment}</td>
                  <td className="px-4 py-2 text-[#67E8F9]">{row.total_orders}</td>
                  <td className="px-4 py-2 text-[#4ADE80]">${row.revenue}</td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
