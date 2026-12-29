"use client";

import * as React from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3 } from "lucide-react";
import type { SqlExecutionResult } from "@/lib/sql-engine/types";
import { useTheme } from "@/components/theme/ThemeProvider";

const PIE_COLORS = ["#8B5CF6", "#22D3EE", "#22C55E", "#F59E0B", "#EC4899", "#38BDF8", "#FB7185"];

export function ResultChartPanel({ result }: { result: SqlExecutionResult | null }) {
  const { theme } = useTheme();
  const [chartType, setChartType] = React.useState<"bar" | "line" | "area" | "pie">("bar");

  const columns = React.useMemo(
    () => (result?.ok ? result.columns.map((c) => c.name) : []),
    [result]
  );

  const numericCols = React.useMemo(() => {
    if (!result?.ok || result.rows.length === 0) return [];
    return columns.filter((col) => {
      const sample = result.rows.find((r) => r[col] !== null && r[col] !== undefined)?.[col];
      if (sample === undefined || typeof sample === "boolean") return false;
      const n = Number(sample);
      return Number.isFinite(n) && sample !== "";
    });
  }, [result, columns]);

  const [labelCol, setLabelCol] = React.useState<string>("");
  const [valueCol, setValueCol] = React.useState<string>("");

  const activeLabel = columns.includes(labelCol) ? labelCol : columns[0] ?? "";
  const activeValue = numericCols.includes(valueCol)
    ? valueCol
    : numericCols.find((c) => c !== activeLabel) ?? numericCols[0] ?? "";

  if (!result || !result.ok || result.rows.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-xs text-[#9AA4B8] gap-2">
        <BarChart3 className="h-6 w-6 opacity-50" />
        <span>Run a query returning rows and numeric metrics to plot a live chart.</span>
      </div>
    );
  }

  if (numericCols.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-xs text-[#9AA4B8] gap-2">
        <BarChart3 className="h-6 w-6 opacity-50" />
        <span>No numeric columns found in this result to chart. Try SUM(), COUNT(), AVG(), or salary/price.</span>
      </div>
    );
  }

  const chartData = result.rows.slice(0, 30).map((row) => ({
    name: String(row[activeLabel] ?? "NULL"),
    value: Number(row[activeValue] ?? 0),
  }));

  const primary = theme.colors.accentPrimary;
  const secondary = theme.colors.accentSecondary;

  return (
    <div className="flex flex-col h-full p-3 gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-white/[0.1] bg-[#10131B] p-0.5">
            {(["bar", "line", "area", "pie"] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setChartType(t)}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold capitalize cursor-pointer ${
                  chartType === t
                    ? "bg-[#8B5CF6] text-white"
                    : "text-[#9AA4B8] hover:text-white"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-1 text-[11px] text-[#9AA4B8]">
            X:
            <select
              value={activeLabel}
              onChange={(e) => setLabelCol(e.target.value)}
              className="rounded border border-white/[0.1] bg-[#0D1117] px-1.5 py-0.5 text-[11px] text-white font-mono"
            >
              {columns.map((c) => (
                <option key={c} value={c} className="bg-[#0D1117] text-white">
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="inline-flex items-center gap-1 text-[11px] text-[#9AA4B8]">
            Y:
            <select
              value={activeValue}
              onChange={(e) => setValueCol(e.target.value)}
              className="rounded border border-white/[0.1] bg-[#0D1117] px-1.5 py-0.5 text-[11px] text-white font-mono"
            >
              {numericCols.map((c) => (
                <option key={c} value={c} className="bg-[#0D1117] text-white">
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>

        <span className="font-mono text-[10.5px] text-[#687389]">
          Showing {chartData.length} rows
        </span>
      </div>

      <div className="flex-1 min-h-[200px]">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "bar" ? (
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9AA4B8" }} />
              <YAxis tick={{ fontSize: 11, fill: "#9AA4B8" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme.colors.bgCard,
                  borderColor: theme.colors.borderStrong,
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
              <Bar dataKey="value" fill={primary} radius={[6, 6, 0, 0]} />
            </BarChart>
          ) : chartType === "line" ? (
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9AA4B8" }} />
              <YAxis tick={{ fontSize: 11, fill: "#9AA4B8" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme.colors.bgCard,
                  borderColor: theme.colors.borderStrong,
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke={secondary}
                strokeWidth={2.5}
                dot={{ r: 4, fill: primary }}
              />
            </LineChart>
          ) : chartType === "area" ? (
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.16)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#9AA4B8" }} />
              <YAxis tick={{ fontSize: 11, fill: "#9AA4B8" }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: theme.colors.bgCard,
                  borderColor: theme.colors.borderStrong,
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke={primary}
                fill={`${primary}33`}
                strokeWidth={2}
              />
            </AreaChart>
          ) : (
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                outerRadius="78%"
                label
              >
                {chartData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: theme.colors.bgCard,
                  borderColor: theme.colors.borderStrong,
                  borderRadius: 10,
                  fontSize: 12,
                }}
              />
            </PieChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
