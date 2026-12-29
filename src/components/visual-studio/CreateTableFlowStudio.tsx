"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Code2,
  KeyRound,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Table2,
  XCircle,
} from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface StepDef {
  id: string;
  badge: string;
  shortLabel: string;
  heading: string;
  description: string;
  sqlLines: Array<{ text: string; isNew?: boolean }>;
  nextLabel: string;
}

const STEPS: StepDef[] = [
  {
    id: "empty",
    badge: "BLUEPRINT",
    shortLabel: "Empty Table",
    heading: "Step 1: Start with an empty table box",
    description:
      "At the beginning, CREATE TABLE invoices only reserves an empty container with 0 columns, 0 rules, and 0 rows.",
    sqlLines: [
      { text: "CREATE TABLE invoices (", isNew: true },
      { text: "  -- empty blueprint: add columns next!", isNew: true },
      { text: ");", isNew: true },
    ],
    nextLabel: "Next: Add Columns",
  },
  {
    id: "columns",
    badge: "COLUMNS",
    shortLabel: "Add Columns",
    heading: "Step 2: Slide in column names",
    description:
      "Decide what facts each invoice needs. Four named columns drop into the box — id, customer, amount, and created_at.",
    sqlLines: [
      { text: "CREATE TABLE invoices (" },
      { text: "  id,", isNew: true },
      { text: "  customer,", isNew: true },
      { text: "  amount,", isNew: true },
      { text: "  created_at", isNew: true },
      { text: ");" },
    ],
    nextLabel: "Next: Add Data Types",
  },
  {
    id: "types",
    badge: "DATA TYPES",
    shortLabel: "Data Types",
    heading: "Step 3: Assign strict data types",
    description:
      "Every column gets a data type so the database knows exactly what kind of value fits inside it (numbers, text, money, timestamps).",
    sqlLines: [
      { text: "CREATE TABLE invoices (" },
      { text: "  id          INT,", isNew: true },
      { text: "  customer    VARCHAR(80),", isNew: true },
      { text: "  amount      NUMERIC(10,2),", isNew: true },
      { text: "  created_at  TIMESTAMP", isNew: true },
      { text: ");" },
    ],
    nextLabel: "Next: Add PRIMARY KEY",
  },
  {
    id: "pk",
    badge: "IDENTITY",
    shortLabel: "PRIMARY KEY",
    heading: "Step 4: Lock id with PRIMARY KEY",
    description:
      "Drop a golden PRIMARY KEY onto id. This guarantees every invoice row is uniquely identifiable and cannot be NULL or duplicated.",
    sqlLines: [
      { text: "CREATE TABLE invoices (" },
      { text: "  id          INT PRIMARY KEY,", isNew: true },
      { text: "  customer    VARCHAR(80)," },
      { text: "  amount      NUMERIC(10,2)," },
      { text: "  created_at  TIMESTAMP" },
      { text: ");" },
    ],
    nextLabel: "Next: Add Rules & Defaults",
  },
  {
    id: "rules",
    badge: "CONSTRAINTS",
    shortLabel: "Rules & Defaults",
    heading: "Step 5: Snap on NOT NULL, CHECK & DEFAULT",
    description:
      "Guard data quality automatically: customer cannot be empty (NOT NULL), amount must stay positive (CHECK), and created_at auto-fills!",
    sqlLines: [
      { text: "CREATE TABLE invoices (" },
      { text: "  id          INT PRIMARY KEY," },
      { text: "  customer    VARCHAR(80) NOT NULL,", isNew: true },
      { text: "  amount      NUMERIC(10,2) CHECK (amount > 0),", isNew: true },
      { text: "  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP", isNew: true },
      { text: ");" },
    ],
    nextLabel: "Next: Insert Test Row",
  },
  {
    id: "ready",
    badge: "LIVE TABLE",
    shortLabel: "Ready!",
    heading: "Step 6: Your table is built — test it!",
    description:
      "Valid rows slide cleanly inside your guarded invoices table. Try inserting a bad negative amount (-$50) to watch CHECK reject it!",
    sqlLines: [
      { text: "INSERT INTO invoices (id, customer, amount)" },
      { text: "VALUES (1, 'Aria Chen', 240.00);", isNew: true },
      { text: "-- created_at auto-fills with CURRENT_TIMESTAMP ✓", isNew: true },
    ],
    nextLabel: "Replay from Start",
  },
];

const COLUMNS = [
  {
    name: "id",
    type: "INT",
    typeColor: "#38BDF8",
    rule: "PRIMARY KEY",
    sampleVal: "1",
    isPk: true,
  },
  {
    name: "customer",
    type: "VARCHAR(80)",
    typeColor: "#A78BFA",
    rule: "NOT NULL",
    sampleVal: "'Aria Chen'",
    isPk: false,
  },
  {
    name: "amount",
    type: "NUMERIC(10,2)",
    typeColor: "#34D399",
    rule: "CHECK > 0",
    sampleVal: "240.00",
    isPk: false,
  },
  {
    name: "created_at",
    type: "TIMESTAMP",
    typeColor: "#FBBF24",
    rule: "DEFAULT NOW()",
    sampleVal: "auto (NOW)",
    isPk: false,
  },
];

interface CreateTableFlowStudioProps {
  onOpenEditor?: (sql: string) => void;
}

export function CreateTableFlowStudio({
  onOpenEditor,
}: CreateTableFlowStudioProps) {
  const { theme } = useTheme();
  const isLight = theme.mode === "light";

  const [stepIdx, setStepIdx] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [rowTest, setRowTest] = React.useState<"valid" | "bad">("valid");

  const step = STEPS[stepIdx];
  const hasColumns = stepIdx >= 1;
  const hasTypes = stepIdx >= 2;
  const hasPk = stepIdx >= 3;
  const hasRules = stepIdx >= 4;
  const hasSampleRow = stepIdx >= 5;

  // Auto-play progression
  React.useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (stepIdx < STEPS.length - 1) {
        setStepIdx((i) => i + 1);
      } else {
        setPlaying(false);
      }
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [playing, stepIdx]);

  // Keyboard navigation
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight") {
        setPlaying(false);
        setStepIdx((i) => Math.min(STEPS.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setPlaying(false);
        setStepIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const surface = isLight
    ? "rgba(255,255,255,0.92)"
    : "color-mix(in srgb, var(--bg-card) 92%, transparent)";
  const inner = isLight
    ? "rgba(15,23,42,0.035)"
    : "color-mix(in srgb, var(--bg-editor) 92%, transparent)";
  const hairline = isLight
    ? "rgba(15,23,42,0.1)"
    : "color-mix(in srgb, var(--text-primary) 10%, transparent)";

  const handleNext = () => {
    setPlaying(false);
    if (stepIdx < STEPS.length - 1) {
      setStepIdx((i) => i + 1);
    } else {
      setRowTest("valid");
      setStepIdx(0);
    }
  };

  return (
    <div
      className="rounded-2xl overflow-hidden border"
      style={{
        backgroundColor: surface,
        borderColor: hairline,
      }}
    >
      {/* Top Timeline Strip */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b"
        style={{
          backgroundColor: "var(--bg-sidebar)",
          borderColor: hairline,
        }}
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {STEPS.map((s, idx) => {
            const active = idx === stepIdx;
            const done = idx < stepIdx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setStepIdx(idx);
                }}
                className="relative inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: active
                    ? "color-mix(in srgb, var(--accent-primary) 22%, transparent)"
                    : done
                      ? "rgba(34,197,94,0.12)"
                      : inner,
                  border: active
                    ? "1px solid var(--accent-primary)"
                    : done
                      ? "1px solid rgba(34,197,94,0.35)"
                      : `1px solid ${hairline}`,
                  color: active
                    ? "var(--accent-primary)"
                    : done
                      ? "#4ADE80"
                      : "var(--text-muted)",
                }}
              >
                <span className="font-mono">{idx + 1}</span>
                <span className="hidden sm:inline">{s.shortLabel}</span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              if (stepIdx === STEPS.length - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            {playing ? "Pause" : "Auto-Play"}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setPlaying(false);
              setRowTest("valid");
              setStepIdx(0);
            }}
            title="Restart from empty table"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Main Split Stage: Live Table Construction Canvas + Narrative & SQL */}
      <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-12 items-stretch">
        {/* LEFT: Interactive Drafting Canvas */}
        <div
          className="lg:col-span-7 relative rounded-2xl p-5 sm:p-7 flex flex-col items-center justify-center min-h-[380px] qq-drafting-grid overflow-hidden border"
          style={{
            backgroundColor: inner,
            borderColor: hairline,
          }}
        >
          {/* Floating Status Pill */}
          <motion.div
            key={`pill-${step.id}`}
            initial={{ opacity: 0, y: -8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="mb-5 inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-mono font-bold border"
            style={{
              backgroundColor:
                stepIdx === 0
                  ? inner
                  : hasSampleRow
                    ? "rgba(34,197,94,0.14)"
                    : "color-mix(in srgb, var(--accent-secondary) 16%, transparent)",
              borderColor:
                stepIdx === 0
                  ? hairline
                  : hasSampleRow
                    ? "rgba(34,197,94,0.4)"
                    : "var(--accent-secondary)",
              color:
                stepIdx === 0
                  ? "var(--text-muted)"
                  : hasSampleRow
                    ? "#4ADE80"
                    : "var(--accent-secondary)",
            }}
          >
            <Sparkles className="h-3 w-3" />
            {stepIdx === 0
              ? "0 columns · empty container"
              : stepIdx === 1
                ? "4 columns added (no types yet)"
                : stepIdx === 2
                  ? "4 data types locked"
                  : stepIdx === 3
                    ? "PRIMARY KEY assigned to id"
                    : stepIdx === 4
                      ? "All constraints protecting table"
                      : rowTest === "valid"
                        ? "✓ Valid row accepted!"
                        : "✕ Bad row blocked by CHECK!"}
          </motion.div>

          {/* THE TABLE BOX THAT BUILDS ITSELF STEP BY STEP */}
          <motion.div
            layout
            className="relative w-full max-w-[540px] rounded-2xl overflow-hidden transition-all duration-300"
            style={{
              backgroundColor: isLight ? "#FFFFFF" : "#0D1117",
              border:
                stepIdx === 0
                  ? "2px dashed color-mix(in srgb, var(--accent-primary) 50%, transparent)"
                  : hasRules
                    ? "2px solid var(--accent-secondary)"
                    : hasPk
                      ? "2px solid #FBBF24"
                      : "2px solid var(--accent-primary)",
              boxShadow:
                stepIdx === 0
                  ? "none"
                  : hasRules
                    ? "0 0 32px -10px color-mix(in srgb, var(--accent-secondary) 55%, transparent)"
                    : hasPk
                      ? "0 0 32px -10px rgba(251,191,36,0.4)"
                      : "0 0 28px -12px color-mix(in srgb, var(--accent-primary) 50%, transparent)",
            }}
          >
            {/* Table Header Bar */}
            <div
              className="flex items-center justify-between px-4 py-3 border-b"
              style={{
                borderColor: hairline,
                backgroundColor:
                  stepIdx === 0
                    ? "transparent"
                    : "color-mix(in srgb, var(--accent-primary) 12%, transparent)",
              }}
            >
              <div className="flex items-center gap-2 font-mono text-sm font-bold">
                <Table2
                  className="h-4 w-4"
                  style={{ color: stepIdx === 0 ? "var(--text-muted)" : "var(--accent-primary)" }}
                />
                <span>invoices</span>
              </div>
              <div className="flex items-center gap-1.5">
                {hasRules && (
                  <motion.span
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 360 }}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-400"
                  >
                    <ShieldCheck className="h-3 w-3" /> Guarded
                  </motion.span>
                )}
                <span className="font-mono text-[10px] text-[color:var(--text-muted)]">
                  {hasColumns ? "4 cols" : "0 cols"}
                </span>
              </div>
            </div>

            {/* Body: Empty Wireframe OR Animated Column Construction Grid */}
            <div className="p-4">
              <AnimatePresence mode="wait">
                {!hasColumns ? (
                  <motion.div
                    key="empty-state"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.94 }}
                    className="py-12 flex flex-col items-center justify-center text-center gap-3"
                  >
                    <motion.div
                      animate={{ scale: [1, 1.08, 1], opacity: [0.45, 0.9, 0.45] }}
                      transition={{ duration: 2.2, repeat: Infinity }}
                      className="h-14 w-14 rounded-2xl border-2 border-dashed flex items-center justify-center"
                      style={{ borderColor: "var(--accent-primary)" }}
                    >
                      <Table2 className="h-6 w-6 opacity-60" style={{ color: "var(--accent-primary)" }} />
                    </motion.div>
                    <div className="space-y-1">
                      <p className="font-mono text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                        Empty Table Container
                      </p>
                      <p className="text-xs max-w-xs" style={{ color: "var(--text-muted)" }}>
                        Click <strong>Next: Add Columns</strong> to drop column names inside this empty blueprint!
                      </p>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="columns-grid"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="space-y-2.5"
                  >
                    {/* Columns snapping in horizontally */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {COLUMNS.map((col, idx) => {
                        const pkGlow = hasPk && col.isPk;
                        return (
                          <motion.div
                            key={col.name}
                            initial={{ opacity: 0, y: -26, scale: 0.88 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            transition={{
                              delay: stepIdx === 1 ? idx * 0.14 : 0,
                              type: "spring",
                              stiffness: 320,
                              damping: 22,
                            }}
                            className="relative rounded-xl p-2.5 flex flex-col gap-1.5 border transition-colors"
                            style={{
                              backgroundColor: pkGlow
                                ? "rgba(251,191,36,0.12)"
                                : inner,
                              borderColor: pkGlow
                                ? "#FBBF24"
                                : hasTypes
                                  ? `${col.typeColor}55`
                                  : hairline,
                            }}
                          >
                            {/* Golden Primary Key badge drop-in */}
                            {pkGlow && (
                              <motion.span
                                initial={{ scale: 0, y: -14, rotate: -25 }}
                                animate={{ scale: 1, y: 0, rotate: 0 }}
                                transition={{ type: "spring", stiffness: 420, damping: 18 }}
                                className="inline-flex w-fit items-center gap-1 rounded-full bg-amber-400/20 border border-amber-400/50 px-1.5 py-0.5 text-[9px] font-mono font-bold text-amber-400"
                              >
                                <KeyRound className="h-2.5 w-2.5" /> PK
                              </motion.span>
                            )}

                            {/* Column name */}
                            <p className="font-mono text-xs font-bold truncate">
                              {col.name}
                            </p>

                            {/* Data type badge (Step 3+) */}
                            <AnimatePresence>
                              {hasTypes ? (
                                <motion.span
                                  initial={{ opacity: 0, scale: 0.75 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  transition={{
                                    delay: stepIdx === 2 ? idx * 0.12 : 0,
                                    type: "spring",
                                    stiffness: 380,
                                  }}
                                  className="inline-block w-fit rounded-md px-1.5 py-0.5 font-mono text-[9.5px] font-bold"
                                  style={{
                                    backgroundColor: `${col.typeColor}22`,
                                    color: col.typeColor,
                                  }}
                                >
                                  {col.type}
                                </motion.span>
                              ) : (
                                <span
                                  className="text-[9.5px] font-mono italic opacity-55"
                                  style={{ color: "var(--text-muted)" }}
                                >
                                  type?
                                </span>
                              )}
                            </AnimatePresence>

                            {/* Constraint rule badge (Step 5+) */}
                            {hasRules && !col.isPk && (
                              <motion.span
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  delay: stepIdx === 4 ? idx * 0.12 : 0,
                                  type: "spring",
                                  stiffness: 340,
                                }}
                                className="inline-flex w-fit items-center gap-1 rounded-md bg-emerald-500/15 border border-emerald-500/35 px-1.5 py-0.5 font-mono text-[9px] font-bold text-emerald-400"
                              >
                                <ShieldCheck className="h-2.5 w-2.5" />
                                {col.rule}
                              </motion.span>
                            )}
                          </motion.div>
                        );
                      })}
                    </div>

                    {/* Step 6: Sample row sliding directly INTO the constructed table! */}
                    {hasSampleRow && (
                      <motion.div
                        key={`sample-${rowTest}`}
                        initial={{
                          opacity: 0,
                          y: 20,
                          x: rowTest === "bad" ? -10 : 0,
                        }}
                        animate={
                          rowTest === "bad"
                            ? { opacity: 1, y: 0, x: [0, -8, 8, -5, 5, 0] }
                            : { opacity: 1, y: 0, x: 0 }
                        }
                        transition={{ duration: rowTest === "bad" ? 0.45 : 0.35 }}
                        className="pt-2 border-t space-y-2"
                        style={{ borderColor: hairline }}
                      >
                        <div
                          className="grid grid-cols-4 gap-2 rounded-xl px-2.5 py-2 font-mono text-[11px] border"
                          style={{
                            backgroundColor:
                              rowTest === "valid"
                                ? "rgba(34,197,94,0.12)"
                                : "rgba(239,68,68,0.12)",
                            borderColor:
                              rowTest === "valid"
                                ? "rgba(34,197,94,0.4)"
                                : "rgba(239,68,68,0.45)",
                            color: rowTest === "valid" ? "#4ADE80" : "#F87171",
                          }}
                        >
                          <span>{rowTest === "valid" ? "1" : "2"}</span>
                          <span className="truncate">{rowTest === "valid" ? "'Aria Chen'" : "'Bob Lee'"}</span>
                          <span className="font-bold">{rowTest === "valid" ? "240.00" : "-50.00 ✕"}</span>
                          <span className="truncate opacity-80">NOW()</span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            {rowTest === "valid" ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                                <span className="text-emerald-400">Row accepted — all 4 constraints passed!</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="h-3.5 w-3.5 text-rose-400" />
                                <span className="text-rose-400">Blocked: violates CHECK (amount &gt; 0)</span>
                              </>
                            )}
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setRowTest("valid")}
                              className="rounded-md px-2 py-0.5 text-[10.5px] font-mono border cursor-pointer border-emerald-500/35 text-emerald-400"
                            >
                              Valid ($240)
                            </button>
                            <button
                              type="button"
                              onClick={() => setRowTest("bad")}
                              className="rounded-md px-2 py-0.5 text-[10.5px] font-mono border cursor-pointer border-rose-500/35 text-rose-400"
                            >
                              Bad (-$50)
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <p className="mt-4 text-[11px] font-mono" style={{ color: "var(--text-muted)" }}>
            Use ← / → arrow keys or click Auto-Play to watch every layer build!
          </p>
        </div>

        {/* RIGHT: Narrative Card + Live SQL Builder */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div
            className="rounded-2xl p-5 space-y-3 border"
            style={{ backgroundColor: inner, borderColor: hairline }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold" style={{ color: "var(--text-muted)" }}>
                STEP {stepIdx + 1} / {STEPS.length}
              </span>
              <Badge variant="cyan">{step.badge}</Badge>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-2"
              >
                <h3 className="text-lg font-bold leading-snug">{step.heading}</h3>
                <p className="text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                  {step.description}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-2 pt-2">
              <Button
                size="sm"
                variant="outline"
                disabled={stepIdx === 0}
                onClick={() => {
                  setPlaying(false);
                  setStepIdx((i) => Math.max(0, i - 1));
                }}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back
              </Button>
              <Button size="sm" onClick={handleNext} className="flex-1">
                {step.nextLabel}
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          {/* Live Evolving SQL Snippet */}
          <div
            className="flex-1 rounded-2xl p-4 font-mono text-xs leading-6 border space-y-2"
            style={{ backgroundColor: inner, borderColor: hairline }}
          >
            <div className="flex items-center justify-between pb-1.5 border-b" style={{ borderColor: hairline }}>
              <span className="text-[10.5px] font-bold uppercase tracking-wider" style={{ color: "var(--accent-secondary)" }}>
                Live SQL Blueprint
              </span>
              {onOpenEditor && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenEditor(
                      `CREATE TABLE invoices (\n  id INT PRIMARY KEY,\n  customer VARCHAR(80) NOT NULL,\n  amount NUMERIC(10,2) CHECK (amount > 0),\n  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);\n\nINSERT INTO invoices (id, customer, amount)\nVALUES (1, 'Aria Chen', 240.00);\n\nSELECT * FROM invoices;`
                    )
                  }
                  className="inline-flex items-center gap-1 text-[10.5px] font-semibold cursor-pointer hover:underline"
                  style={{ color: "var(--accent-primary)" }}
                >
                  <Code2 className="h-3 w-3" /> Try in Editor
                </button>
              )}
            </div>
            <div className="space-y-0.5 overflow-x-auto">
              {step.sqlLines.map((ln, i) => (
                <motion.div
                  key={`${step.id}-${i}`}
                  initial={ln.isNew ? { opacity: 0, x: -8 } : false}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: ln.isNew ? i * 0.06 : 0 }}
                  className="rounded px-2 py-0.5 whitespace-pre"
                  style={{
                    backgroundColor: ln.isNew
                      ? "color-mix(in srgb, var(--accent-primary) 18%, transparent)"
                      : "transparent",
                    borderLeft: ln.isNew
                      ? "2px solid var(--accent-primary)"
                      : "2px solid transparent",
                    color: ln.isNew ? "var(--text-primary)" : "var(--text-secondary)",
                    fontWeight: ln.isNew ? 600 : 400,
                  }}
                >
                  {ln.text}
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
