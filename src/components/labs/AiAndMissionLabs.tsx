"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Circle,
  Copy,
  Database,
  Download,
  RefreshCw,
  Sparkles,
  Target,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import {
  DATA_GEN_DOMAINS,
  generateDatabaseFromScenario,
  rowsToCsv,
  type DataGenOptions,
} from "@/lib/sql-engine/scenario-db-generator";
import {
  MISSION_WEEKS,
  THIRTY_DAY_MISSION,
} from "@/data/thirty-day-mission";
import { SqlCodeBlock } from "@/components/sql/SqlCodeBlock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/* ============================================================================
 * 11. AI DATA GENERATOR (Configurable size & edge cases + CSV/JSON/SQL export)
 * ==========================================================================*/
export function AiDataGeneratorLab() {
  const [domainId, setDomainId] = React.useState(DATA_GEN_DOMAINS[0].id);
  const [opts, setOpts] = React.useState<DataGenOptions>({
    rowCount: 12,
    includeNulls: true,
    includeDuplicates: true,
    includeOutliers: true,
    includeSpecialChars: false,
    includeOldDates: true,
  });
  const [dialect, setDialect] = React.useState<"pg" | "mysql">("pg");
  const [activeTableIdx, setActiveTableIdx] = React.useState(0);

  const domain = DATA_GEN_DOMAINS.find((d) => d.id === domainId) ?? DATA_GEN_DOMAINS[0];
  const generated = React.useMemo(
    () => generateDatabaseFromScenario(domain.prompt, opts),
    [domain.prompt, opts]
  );
  const table = generated.tables[Math.min(activeTableIdx, generated.tables.length - 1)];

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${filename}`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {DATA_GEN_DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setDomainId(d.id);
                setActiveTableIdx(0);
              }}
              className="rounded-xl px-3 py-1.5 text-xs font-semibold border cursor-pointer"
              style={{
                backgroundColor: domainId === d.id ? "color-mix(in srgb, var(--accent-primary) 20%, transparent)" : "var(--bg-editor)",
                borderColor: domainId === d.id ? "var(--accent-primary)" : "rgba(255,255,255,0.1)",
              }}
            >
              {d.label}
            </button>
          ))}
        </div>
        <Badge variant="cyan">Smart Local Synthesizer · Zero API Key Needed</Badge>
      </div>

      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-6 text-xs">
          <label className="flex items-center gap-2 font-mono">
            <span className="text-[color:var(--text-muted)]">Rows / table:</span>
            <input
              type="range"
              min={5}
              max={100}
              value={opts.rowCount}
              onChange={(e) => setOpts((o) => ({ ...o, rowCount: Number(e.target.value) }))}
            />
            <strong>{opts.rowCount}</strong>
          </label>
          {[
            { key: "includeNulls", label: "NULLs" },
            { key: "includeDuplicates", label: "Duplicates" },
            { key: "includeOutliers", label: "Outliers" },
            { key: "includeSpecialChars", label: "Special Chars" },
            { key: "includeOldDates", label: "Historical Dates" },
          ].map((flag) => (
            <label key={flag.key} className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={opts[flag.key as keyof DataGenOptions] as boolean}
                onChange={(e) =>
                  setOpts((o) => ({ ...o, [flag.key]: e.target.checked }))
                }
              />
              <span>{flag.label}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            {generated.tables.map((t, i) => (
              <button
                key={t.name}
                type="button"
                onClick={() => setActiveTableIdx(i)}
                className="rounded-lg px-2.5 py-1 font-mono text-xs border cursor-pointer"
                style={{
                  borderColor: i === activeTableIdx ? "var(--accent-secondary)" : "rgba(255,255,255,0.1)",
                  color: i === activeTableIdx ? "var(--accent-secondary)" : "var(--text-secondary)",
                }}
              >
                {t.name} ({t.sampleRows.length})
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => downloadFile(rowsToCsv(table), `${table.name}.csv`, "text/csv")}
            >
              <Download className="h-3.5 w-3.5" /> CSV
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                downloadFile(
                  JSON.stringify(table.sampleRows, null, 2),
                  `${table.name}.json`,
                  "application/json"
                )
              }
            >
              <Download className="h-3.5 w-3.5" /> JSON
            </Button>
            <Button
              size="sm"
              onClick={() =>
                downloadFile(
                  `${dialect === "pg" ? generated.pgDdl : generated.mysqlDdl}\n\n${
                    dialect === "pg" ? generated.pgSeedSql : generated.mysqlSeedSql
                  }`,
                  `${domain.id}-${dialect}.sql`,
                  "text/sql"
                )
              }
            >
              <Download className="h-3.5 w-3.5" /> Export {dialect.toUpperCase()} SQL
            </Button>
          </div>
        </div>

        {/* Live Sample Table */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-mono text-[color:var(--text-muted)]">
            <span>
              Showing all <strong className="text-[color:var(--text-primary)]">{table.sampleRows.length}</strong> of {table.sampleRows.length} generated rows
            </span>
            <span>Scroll to inspect all rows</span>
          </div>
          <div className="max-h-[420px] overflow-auto rounded-xl border border-white/10 bg-[color:var(--bg-editor)] px-3 pb-3">
            <table className="w-full text-left font-mono text-[11px]">
              <thead className="sticky top-0 z-10 bg-[color:var(--bg-editor)]">
                <tr className="border-b border-white/10 text-[color:var(--text-muted)]">
                  {table.columns.map((c) => (
                    <th key={c.name} className="py-2 pr-4 whitespace-nowrap">
                      {c.name}
                      {c.isPk ? " 🔑" : c.fk ? " 🔗" : ""}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.sampleRows.map((row, idx) => (
                  <tr key={idx} className="border-b border-white/[0.04]">
                    {table.columns.map((c) => {
                      const v = row[c.name];
                      return (
                        <td key={c.name} className="py-1.5 pr-4 whitespace-nowrap">
                          {v === null ? (
                            <span className="italic opacity-55">NULL</span>
                          ) : (
                            String(v)
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setDialect("pg")}
            className={`text-xs font-mono px-2.5 py-1 rounded border cursor-pointer ${dialect === "pg" ? "border-[color:var(--accent-secondary)] text-[color:var(--accent-secondary)]" : "border-white/10"}`}
          >
            PostgreSQL DDL
          </button>
          <button
            type="button"
            onClick={() => setDialect("mysql")}
            className={`text-xs font-mono px-2.5 py-1 rounded border cursor-pointer ${dialect === "mysql" ? "border-[color:var(--accent-primary)] text-[color:var(--accent-primary)]" : "border-white/10"}`}
          >
            MySQL 8.0 DDL
          </button>
        </div>
        <SqlCodeBlock
          sql={dialect === "pg" ? generated.pgDdl : generated.mysqlDdl}
          language={dialect === "pg" ? "postgresql" : "mysql"}
        />
      </Card>
    </div>
  );
}

/* ============================================================================
 * 12. BUSINESS SCENARIO -> FICTIONAL DATABASE ARCHITECT
 * ==========================================================================*/
export function ScenarioDbBuilderLab() {
  const [prompt, setPrompt] = React.useState(
    "Create a food delivery database with 10,000 orders, 500 restaurants and customer reviews."
  );
  const [committedPrompt, setCommittedPrompt] = React.useState(prompt);
  const [dialect, setDialect] = React.useState<"pg" | "mysql">("pg");

  const dbSpec = React.useMemo(
    () =>
      generateDatabaseFromScenario(committedPrompt, {
        rowCount: 8,
        includeNulls: true,
        includeDuplicates: false,
        includeOutliers: true,
        includeSpecialChars: false,
        includeOldDates: true,
      }),
    [committedPrompt]
  );

  const fullSql = `${dialect === "pg" ? dbSpec.pgDdl : dbSpec.mysqlDdl}\n\n${
    dialect === "pg" ? dbSpec.pgSeedSql : dbSpec.mysqlSeedSql
  }`;

  return (
    <div className="space-y-4">
      <Card className="p-4 space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-[color:var(--text-muted)] block">
          Describe your business scenario
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder='e.g. "Create a hospital database with 5,000 patients and 200 doctors."'
            className="flex-1 rounded-xl border border-white/15 bg-[color:var(--bg-editor)] px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[color:var(--accent-primary)]/35"
          />
          <Button onClick={() => setCommittedPrompt(prompt)}>
            <Wand2 className="h-4 w-4" />
            Generate Database
          </Button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {DATA_GEN_DOMAINS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => {
                setPrompt(d.prompt);
                setCommittedPrompt(d.prompt);
              }}
              className="rounded-lg px-2.5 py-1 text-[11px] border border-white/10 bg-[color:var(--bg-editor)] hover:border-[color:var(--accent-primary)] cursor-pointer"
            >
              Try: {d.label}
            </button>
          ))}
        </div>
      </Card>

      <Card className="p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-base font-bold flex items-center gap-2">
              <Database className="h-4 w-4 text-[color:var(--accent-secondary)]" />
              {dbSpec.scenarioTitle}
            </h4>
            <p className="text-xs text-[color:var(--text-secondary)]">{dbSpec.summary}</p>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={async () => {
                await navigator.clipboard.writeText(fullSql);
                toast.success("Copied full DDL + seed SQL!");
              }}
            >
              <Copy className="h-3.5 w-3.5" /> Copy SQL
            </Button>
            <Button asChild size="sm">
              <Link href="/playground">
                Open Playground <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>
        </div>

        {/* Relational table summary cards */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {dbSpec.tables.map((t) => (
            <div
              key={t.name}
              className="rounded-xl border border-white/10 bg-[color:var(--bg-editor)] p-3 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-[color:var(--accent-primary)]">
                  {t.name}
                </span>
                <span className="font-mono text-[10px] text-[color:var(--text-muted)]">
                  ~{t.estimatedRows.toLocaleString()}r
                </span>
              </div>
              <div className="space-y-0.5 font-mono text-[10.5px]">
                {t.columns.map((c) => (
                  <p key={c.name} className="truncate text-[color:var(--text-secondary)]">
                    {c.isPk ? "🔑 " : c.fk ? "🔗 " : "• "}
                    {c.name}
                  </p>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setDialect("pg")}
            className={`text-xs font-mono px-2.5 py-1 rounded border cursor-pointer ${dialect === "pg" ? "border-[color:var(--accent-secondary)] text-[color:var(--accent-secondary)]" : "border-white/10"}`}
          >
            PostgreSQL
          </button>
          <button
            type="button"
            onClick={() => setDialect("mysql")}
            className={`text-xs font-mono px-2.5 py-1 rounded border cursor-pointer ${dialect === "mysql" ? "border-[color:var(--accent-primary)] text-[color:var(--accent-primary)]" : "border-white/10"}`}
          >
            MySQL 8.0
          </button>
        </div>

        <SqlCodeBlock sql={fullSql} language={dialect === "pg" ? "postgresql" : "mysql"} />
      </Card>
    </div>
  );
}

/* ============================================================================
 * 13. PERSONAL SQL CURRICULUM (Auto-rearranges by mastery)
 * ==========================================================================*/
export interface CurriculumMasteryItem {
  slug: string;
  title: string;
  completed: number;
  total: number;
  masteryPct: number;
}

export function PersonalCurriculumLab({
  initialModules,
}: {
  initialModules: CurriculumMasteryItem[];
}) {
  const [modules, setModules] = React.useState(initialModules);

  const sorted = React.useMemo(
    () => [...modules].sort((a, b) => a.masteryPct - b.masteryPct),
    [modules]
  );

  const tierFor = (pct: number) => {
    if (pct < 30) return { label: "Focus First", variant: "destructive" as const };
    if (pct < 65) return { label: "Strengthen", variant: "warning" as const };
    if (pct < 90) return { label: "Review", variant: "cyan" as const };
    return { label: "Mastered", variant: "success" as const };
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-[color:var(--text-secondary)]">
          Automatically sorted from lowest mastery to highest. Drag any slider to preview real-time curriculum reordering!
        </p>
        <Button size="sm" variant="outline" onClick={() => setModules(initialModules)}>
          <RefreshCw className="h-3.5 w-3.5" /> Reset to My Data
        </Button>
      </div>

      <div className="space-y-2.5">
        {sorted.map((mod, idx) => {
          const tier = tierFor(mod.masteryPct);
          return (
            <Card key={mod.slug} className="p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-[220px] flex-1">
                <span className="font-mono text-xs font-bold text-[color:var(--text-muted)] w-6">
                  #{idx + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold truncate">{mod.title}</p>
                  <p className="text-[11px] font-mono text-[color:var(--text-muted)]">
                    {mod.completed}/{mod.total} lessons completed
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={mod.masteryPct}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setModules((prev) =>
                      prev.map((m) => (m.slug === mod.slug ? { ...m, masteryPct: next } : m))
                    );
                  }}
                />
                <span className="font-mono text-xs font-bold w-10 text-right">
                  {mod.masteryPct}%
                </span>
                <Badge variant={tier.variant}>{tier.label}</Badge>
                <Button asChild size="sm" variant="outline">
                  <Link href={`/learn/${mod.slug}`}>
                    Study <Target className="h-3.5 w-3.5" />
                  </Link>
                </Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

/* ============================================================================
 * 14. 30-DAY SQL MISSION
 * ==========================================================================*/
const MISSION_STORAGE_KEY = "queryquest_30day_mission_v1";

export function ThirtyDayMissionLab() {
  const [doneDays, setDoneDays] = React.useState<number[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(MISSION_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  const toggleDay = (day: number) => {
    setDoneDays((prev) => {
      const next = prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day];
      try {
        window.localStorage.setItem(MISSION_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const totalXp = THIRTY_DAY_MISSION.filter((m) => doneDays.includes(m.day)).reduce(
    (sum, m) => sum + m.xp,
    0
  );
  const pct = Math.round((doneDays.length / THIRTY_DAY_MISSION.length) * 100);

  return (
    <div className="space-y-5">
      <Card className="p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <CalendarDays className="h-5 w-5 text-[color:var(--accent-secondary)]" />
          <div>
            <p className="text-sm font-bold">
              {doneDays.length} / 30 Days Completed ({pct}%)
            </p>
            <p className="text-xs text-[color:var(--text-muted)]">
              Progress saves automatically in your browser.
            </p>
          </div>
        </div>
        <Badge variant="cyan" className="gap-1">
          <Sparkles className="h-3 w-3" /> {totalXp} Mission XP Earned
        </Badge>
      </Card>

      <div className="space-y-6">
        {MISSION_WEEKS.map((wk) => {
          const days = THIRTY_DAY_MISSION.filter((d) => d.week === wk.week);
          return (
            <div key={wk.week} className="space-y-2.5">
              <div className="flex items-baseline justify-between">
                <h4 className="text-sm font-bold text-[color:var(--accent-primary)]">
                  {wk.title}
                </h4>
                <span className="text-xs text-[color:var(--text-muted)]">{wk.subtitle}</span>
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {days.map((m) => {
                  const done = doneDays.includes(m.day);
                  return (
                    <Card
                      key={m.day}
                      className="p-3.5 flex flex-col justify-between gap-3 transition-colors"
                      style={{
                        borderColor: done ? "rgba(34,197,94,0.45)" : undefined,
                        backgroundColor: done ? "rgba(34,197,94,0.06)" : undefined,
                      }}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => toggleDay(m.day)}
                            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold cursor-pointer"
                          >
                            {done ? (
                              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                            ) : (
                              <Circle className="h-4 w-4 opacity-45" />
                            )}
                            DAY {m.day}
                          </button>
                          <Badge variant="muted">+{m.xp} XP</Badge>
                        </div>
                        <p className="text-xs font-bold">{m.title}</p>
                        <p className="text-[11px] text-[color:var(--text-secondary)]">
                          {m.focus}
                        </p>
                      </div>
                      <Link
                        href={m.href}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[color:var(--accent-secondary)] hover:underline"
                      >
                        {m.ctaLabel} <ArrowRight className="h-3 w-3" />
                      </Link>
                    </Card>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
