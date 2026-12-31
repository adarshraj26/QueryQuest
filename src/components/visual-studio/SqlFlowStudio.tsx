"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Armchair,
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  BookOpen,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Code2,
  Coffee,
  Grid,
  Grid3x3,
  Lamp,
  Layers,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Scan,
  Search,
  Sparkles,
  Star,
  Table2,
  Trophy,
} from "lucide-react";
import type { VisualRow, VisualStory } from "@/data/visual-stories";
import { SqlCodeBlock } from "@/components/sql/SqlCodeBlock";
import { useTheme } from "@/components/theme/ThemeProvider";
import { playRowWhoosh, playStepClick } from "@/lib/sound-fx";
import {
  fireThemeSparkBurst,
  GsapDataScanline,
  GsapTiltSpotlight,
  PhotonConnectorOverlay,
  ScrambleBadgeText,
} from "./FlowVfxEffects";
import { MagneticButton } from "@/components/vfx/GameFeelVfx";
import {
  CanvasCursorTrail,
  ExplodedTable3DModal,
  MatrixCompileBurst,
  SplitCurtainCompare,
} from "@/components/vfx/SqlCinemaVfx";

interface SqlFlowStudioProps {
  story: VisualStory;
  stories?: VisualStory[];
  onSelectStory?: (storyId: string) => void;
  onOpenEditor?: (sql: string) => void;
}

interface ConnectorCurve {
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

function renderInlineSqlText(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded-md px-1.5 py-0.5 font-mono text-[11.5px] font-semibold border"
          style={{
            backgroundColor: "color-mix(in srgb, var(--accent-secondary) 12%, var(--bg-editor))",
            borderColor: "color-mix(in srgb, var(--accent-secondary) 32%, transparent)",
            color: "var(--accent-secondary-ink)",
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={idx} className="font-bold" style={{ color: "var(--text-primary)" }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function productIconFor(name: string) {
  const n = name.toLowerCase();
  if (n.includes("lamp")) return Lamp;
  if (n.includes("mug")) return Coffee;
  if (n.includes("chair") || n.includes("desk")) return Armchair;
  if (n.includes("shelf")) return Layers;
  return Grid;
}

function formatCellValue(col: string, val: string | number | null | undefined) {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "number" && /salary|revenue|amount/i.test(col)) {
    return `$${val.toLocaleString()}`;
  }
  return String(val);
}

export function SqlFlowStudio(props: SqlFlowStudioProps) {
  return <SqlFlowStudioInner key={props.story.id} {...props} />;
}

function SqlFlowStudioInner({
  story,
  stories,
  onSelectStory,
  onOpenEditor,
}: SqlFlowStudioProps) {
  const { theme } = useTheme();
  const isLight = theme.mode === "light";

  // Pull live palette from the active QueryQuest theme (changes instantaneously across all 8 themes!)
  const primary = theme.colors.accentPrimary;
  const secondary = theme.colors.accentSecondary;
  const success = isLight ? "#16A34A" : "#22C55E";
  const primarySoft = isLight ? `${primary}18` : `${primary}26`;
  const secondarySoft = isLight ? `${secondary}18` : `${secondary}24`;
  const successSoft = isLight ? `${success}18` : `${success}22`;
  const shadowPrimary = isLight ? `${primary}44` : `${primary}55`;
  const shadowSecondary = isLight ? `${secondary}40` : `${secondary}48`;

  const [showGrid, setShowGrid] = React.useState(true);
  const [fxEnabled, setFxEnabled] = React.useState(true);
  const [explodeOpen, setExplodeOpen] = React.useState(false);
  const [curtainOpen, setCurtainOpen] = React.useState(false);
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [pickerQuery, setPickerQuery] = React.useState("");
  const pickerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!pickerOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPickerOpen(false);
    };
    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [pickerOpen]);
  const [stepIndex, setStepIndex] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);
  const [hoveredId, setHoveredId] = React.useState<string | null>(null);
  const [pinnedId, setPinnedId] = React.useState<string | null>(
    story.steps[0]?.defaultFocusId ?? story.dbRows[0]?.id ?? null
  );
  const [rightBottomTab, setRightBottomTab] = React.useState<"result" | "sql">("result");

  // Pan & Zoom state
  const [pan, setPan] = React.useState({ x: 0, y: 0 });
  const [zoom, setZoom] = React.useState(1);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const draggingRef = React.useRef(false);
  const dragStartRef = React.useRef({ x: 0, y: 0, panX: 0, panY: 0 });

  const diagramStageRef = React.useRef<HTMLDivElement | null>(null);
  const [connectors, setConnectors] = React.useState<ConnectorCurve[]>([]);

  const clampedStepIdx = Math.min(stepIndex, Math.max(0, story.steps.length - 1));
  const step = story.steps[clampedStepIdx] ?? story.steps[0];
  const nextStep = story.steps[clampedStepIdx + 1];
  const focusId = hoveredId ?? pinnedId ?? step?.defaultFocusId ?? null;

  const goToStep = React.useCallback(
    (idx: number) => {
      const target = Math.max(0, Math.min(story.steps.length - 1, idx));
      setStepIndex(target);
      setHoveredId(null);
      setPinnedId(
        story.steps[target]?.defaultFocusId ??
          story.steps[target]?.resultRows[0]?.id ??
          null
      );
      const nextPhase = story.steps[target]?.phase;
      if (nextPhase === "ORDER" || nextPhase === "SHUFFLE" || nextPhase === "FILTER") {
        playRowWhoosh();
      } else {
        playStepClick();
      }
      if (fxEnabled && target === story.steps.length - 1 && story.steps.length > 1) {
        fireThemeSparkBurst(primary, secondary);
      }
    },
    [story.steps, fxEnabled, primary, secondary]
  );

  // Keyboard shortcuts: ← / → to step, Space to Play/Pause (when not typing in an input)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setPlaying(false);
        goToStep(clampedStepIdx + 1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        setPlaying(false);
        goToStep(clampedStepIdx - 1);
      } else if (e.key === " ") {
        e.preventDefault();
        if (clampedStepIdx >= story.steps.length - 1) goToStep(0);
        setPlaying((p) => !p);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [clampedStepIdx, goToStep, story.steps.length, isFullscreen]);

  // Lock background page scroll when open in full-window mode
  React.useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isFullscreen]);

  React.useEffect(() => {
    if (!playing) return;
    const timer = setInterval(() => {
      setStepIndex((prev) => {
        if (prev >= story.steps.length - 1) {
          setPlaying(false);
          return prev;
        }
        const next = prev + 1;
        setPinnedId(
          story.steps[next]?.defaultFocusId ??
            story.steps[next]?.resultRows[0]?.id ??
            null
        );
        return next;
      });
    }, 2800);
    return () => clearInterval(timer);
  }, [playing, story.steps]);

  const computeConnectors = React.useCallback(() => {
    const stageEl = diagramStageRef.current;
    if (!stageEl || !focusId) {
      setConnectors([]);
      return;
    }

    const stageRect = stageEl.getBoundingClientRect();
    const scale = zoom || 1;
    const toLocal = (el: Element, side: "left" | "right") => {
      const r = el.getBoundingClientRect();
      return {
        x: ((side === "right" ? r.right : r.left) - stageRect.left) / scale,
        y: (r.top + r.height / 2 - stageRect.top) / scale,
      };
    };

    const nextCurves: ConnectorCurve[] = [];
    const dbEl = stageEl.querySelector(`[data-db-row="${focusId}"]`);
    const resEl = stageEl.querySelector(`[data-res-row="${focusId}"]`);
    const appEl = stageEl.querySelector(`[data-app-row="${focusId}"]`);

    if (dbEl && resEl) {
      const p1 = toLocal(dbEl, "right");
      const p2 = toLocal(resEl, "left");
      const midX = (p1.x + p2.x) / 2;
      nextCurves.push({
        d: `M ${p1.x} ${p1.y} C ${midX} ${p1.y}, ${midX} ${p2.y}, ${p2.x} ${p2.y}`,
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        color: primary,
      });
    }

    if (resEl && appEl) {
      const p1 = toLocal(resEl, "right");
      const p2 = toLocal(appEl, "left");
      const midX = (p1.x + p2.x) / 2;
      nextCurves.push({
        d: `M ${p1.x} ${p1.y} C ${midX} ${p1.y}, ${midX} ${p2.y}, ${p2.x} ${p2.y}`,
        x1: p1.x,
        y1: p1.y,
        x2: p2.x,
        y2: p2.y,
        color: secondary,
      });
    }

    setConnectors(nextCurves);
  }, [focusId, zoom, primary, secondary]);

  React.useEffect(() => {
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      computeConnectors();
      if (now - start < 520) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const onResize = () => computeConnectors();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, [computeConnectors, clampedStepIdx, pan.x, pan.y, zoom, story.id, theme.id, isFullscreen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("button, [data-interactive-row], a")) return;
    draggingRef.current = true;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    setPan({
      x: dragStartRef.current.panX + (e.clientX - dragStartRef.current.x),
      y: dragStartRef.current.panY + (e.clientY - dragStartRef.current.y),
    });
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.08 : 0.08;
    setZoom((z) => Math.max(0.65, Math.min(1.4, Number((z + delta).toFixed(2)))));
  };

  const fitCanvas = () => {
    setPan({ x: 0, y: 0 });
    setZoom(1);
  };

  const dimSet = new Set(step?.dbDimIds ?? []);
  const resultIds = new Set(step?.resultRows.map((r) => r.id) ?? []);

  const renderAppCard = (row: VisualRow, isFocused: boolean, dimmed: boolean) => {
    const primaryLabel =
      String(row.cells.name ?? row.cells.segment ?? Object.values(row.cells)[0] ?? "Row");
    const secondaryLabel =
      story.appKind === "products"
        ? String(row.cells.category ?? "")
        : story.appKind === "employees" || story.appKind === "leaderboard"
        ? String(row.cells.dept ?? "")
        : story.appKind === "orders"
        ? row.cells.orders
          ? `${row.cells.orders} orders`
          : String(row.cells.item ?? "")
        : story.appKind === "roster"
        ? row.cells.dept
          ? String(row.cells.dept)
          : "Unassigned"
        : String(Object.values(row.cells)[1] ?? "");

    const rightPrimary =
      story.appKind === "products"
        ? `$${row.cells.price}`
        : story.appKind === "employees" || story.appKind === "leaderboard"
        ? `$${Number(row.cells.salary ?? 0).toLocaleString()}`
        : story.appKind === "orders"
        ? `$${Number(row.cells.revenue ?? row.cells.amount ?? 0).toLocaleString()}`
        : story.appKind === "roster"
        ? String(row.cells.floor ?? row.cells.dept_id ?? "—")
        : "";

    const rightSub =
      story.appKind === "products" && row.cells.rating !== undefined
        ? `${row.cells.rating}`
        : story.appKind === "leaderboard" && row.cells.dept_rank !== undefined
        ? `#${row.cells.dept_rank}`
        : null;

    const IconComp =
      story.appKind === "products"
        ? productIconFor(primaryLabel)
        : story.appKind === "roster"
        ? Building2
        : story.appKind === "leaderboard"
        ? Trophy
        : null;

    const initials = primaryLabel
      .split(" ")
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    return (
      <motion.div
        layout
        key={row.id}
        data-app-row={row.id}
        data-interactive-row="true"
        initial={{ opacity: 0, scale: 0.9, y: 10 }}
        animate={{
          opacity: dimmed ? 0.36 : 1,
          scale: isFocused ? 1.015 : 1,
          y: 0,
        }}
        exit={{ opacity: 0, scale: 0.86, y: -6 }}
        transition={{ type: "spring", stiffness: 360, damping: 28 }}
        onMouseEnter={() => setHoveredId(row.id)}
        onMouseLeave={() => setHoveredId(null)}
        onClick={() => setPinnedId(row.id)}
        className="flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 cursor-pointer transition-shadow"
        style={{
          borderColor: isFocused ? secondary : "var(--border-subtle)",
          backgroundColor: isFocused ? secondarySoft : "var(--bg-editor)",
          boxShadow: isFocused
            ? `0 0 0 1.5px ${secondary}, 2px 3px 0 ${shadowSecondary}`
            : undefined,
        }}
      >
        <div className="flex items-center gap-2 min-w-0">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold transition-colors"
            style={{
              backgroundColor: isFocused ? secondary : secondarySoft,
              color: isFocused ? (isLight ? "#FFFFFF" : "#0B0D12") : "var(--accent-secondary-ink)",
            }}
          >
            {IconComp ? <IconComp className="h-3.5 w-3.5" /> : initials}
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
              {primaryLabel}
            </p>
            <p className="truncate text-[10px]" style={{ color: "var(--text-secondary)" }}>
              {secondaryLabel || "—"}
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          {rightPrimary && (
            <p className="font-mono text-xs font-bold" style={{ color: "var(--text-primary)" }}>
              {rightPrimary}
            </p>
          )}
          {rightSub && (
            <p
              className="inline-flex items-center gap-0.5 font-mono text-[10px]"
              style={{
                color:
                  story.appKind === "leaderboard"
                    ? "var(--accent-warning)"
                    : "var(--text-secondary)",
                fontWeight: story.appKind === "leaderboard" ? 700 : 500,
              }}
            >
              {story.appKind === "products" && <Star className="h-2.5 w-2.5 fill-current" />}
              {rightSub}
            </p>
          )}
        </div>
      </motion.div>
    );
  };

  const studioNode = (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-[9999] h-screen w-screen rounded-none border-0 overflow-hidden flex flex-col shadow-2xl"
          : "rounded-2xl border overflow-hidden flex flex-col shadow-xl"
      }
      style={{
        borderColor: "var(--border-strong)",
        backgroundColor: "var(--bg-main)",
        color: "var(--text-primary)",
      }}
    >
      {/* Compact Single-Row Story Switcher Bar (Searchable Dropdown + Prev/Next + Scroll Strip) */}
      {stories && stories.length > 1 && onSelectStory && (() => {
        const curIdx = stories.findIndex((s) => s.id === story.id);
        const prevStory = curIdx > 0 ? stories[curIdx - 1] : null;
        const nextStory = curIdx >= 0 && curIdx < stories.length - 1 ? stories[curIdx + 1] : null;
        const q = pickerQuery.trim().toLowerCase();
        const filteredStories = q
          ? stories.filter(
              (s) =>
                s.title.toLowerCase().includes(q) ||
                s.moduleLabel.toLowerCase().includes(q)
            )
          : stories;
        const grouped = new Map<string, VisualStory[]>();
        for (const s of filteredStories) {
          const list = grouped.get(s.moduleLabel) ?? [];
          list.push(s);
          grouped.set(s.moduleLabel, list);
        }

        return (
          <div
            className="relative z-40 flex items-center gap-2 border-b px-3 py-2"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-sidebar)",
            }}
          >
            {/* Prev / Searchable Dropdown / Next */}
            <div ref={pickerRef} className="relative flex items-center gap-1 shrink-0">
              <button
                type="button"
                disabled={!prevStory}
                onClick={() => prevStory && onSelectStory(prevStory.id)}
                title={prevStory ? `Previous: ${prevStory.title}` : "First lesson"}
                aria-label="Previous visual lesson"
                className="flex h-8 w-8 items-center justify-center rounded-xl border transition-colors disabled:opacity-35 cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-secondary)",
                }}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setPickerOpen((o) => !o);
                  setPickerQuery("");
                }}
                className="flex h-8 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-all cursor-pointer max-w-[260px]"
                style={{
                  backgroundColor: pickerOpen ? primary : "var(--bg-card)",
                  borderColor: pickerOpen ? primary : "var(--border-strong)",
                  color: pickerOpen ? "#FFFFFF" : "var(--text-primary)",
                  boxShadow: pickerOpen ? `0 4px 16px ${shadowPrimary}` : undefined,
                }}
              >
                <BookOpen className="h-3.5 w-3.5 shrink-0 opacity-85" />
                <span className="truncate">{story.title}</span>
                <span
                  className="font-mono text-[10px] px-1.5 py-0.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: pickerOpen ? "rgba(255,255,255,0.2)" : "rgba(127,127,127,0.16)",
                  }}
                >
                  {curIdx + 1}/{stories.length}
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 transition-transform ${pickerOpen ? "rotate-180" : ""}`}
                />
              </button>

              <button
                type="button"
                disabled={!nextStory}
                onClick={() => nextStory && onSelectStory(nextStory.id)}
                title={nextStory ? `Next: ${nextStory.title}` : "Last lesson"}
                aria-label="Next visual lesson"
                className="flex h-8 w-8 items-center justify-center rounded-xl border transition-colors disabled:opacity-35 cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--text-secondary)",
                }}
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              {/* Floating Searchable Grouped Dropdown */}
              {pickerOpen && (
                <div
                  className="absolute left-0 top-10 z-50 w-[340px] sm:w-[400px] max-h-[420px] flex flex-col rounded-2xl border shadow-2xl overflow-hidden"
                  style={{
                    backgroundColor: "var(--bg-card)",
                    borderColor: "var(--border-strong)",
                  }}
                >
                  <div className="p-2.5 border-b" style={{ borderColor: "var(--border-subtle)" }}>
                    <div className="relative">
                      <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                      <input
                        autoFocus
                        value={pickerQuery}
                        onChange={(e) => setPickerQuery(e.target.value)}
                        placeholder={`Search ${stories.length} visual lessons...`}
                        className="h-8 w-full rounded-xl border pl-8 pr-3 text-xs focus:outline-none"
                        style={{
                          backgroundColor: "var(--bg-editor)",
                          borderColor: "var(--border-subtle)",
                          color: "var(--text-primary)",
                        }}
                      />
                    </div>
                  </div>
                  <div className="overflow-y-auto p-2 space-y-3">
                    {filteredStories.length === 0 ? (
                      <p className="py-6 text-center text-xs opacity-60">No matching lessons.</p>
                    ) : (
                      Array.from(grouped.entries()).map(([modLabel, items]) => (
                        <div key={modLabel} className="space-y-1">
                          <p
                            className="px-2.5 font-mono text-[10px] font-bold uppercase tracking-wider"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {modLabel}
                          </p>
                          {items.map((item) => {
                            const active = item.id === story.id;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => {
                                  onSelectStory(item.id);
                                  setPickerOpen(false);
                                }}
                                className="flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium transition-colors cursor-pointer"
                                style={{
                                  backgroundColor: active ? primarySoft : "transparent",
                                  color: active ? primary : "var(--text-primary)",
                                }}
                              >
                                <span className="truncate">{item.title}</span>
                                {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                              </button>
                            );
                          })}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <span className="hidden md:block h-5 w-px opacity-15 shrink-0 bg-current" aria-hidden="true" />

            {/* Single-Line Scrollable Quick Pills (never wraps!) */}
            <div className="hidden md:flex items-center gap-1.5 overflow-x-auto flex-nowrap min-w-0 flex-1 py-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {stories.map((s) => {
                const active = s.id === story.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSelectStory(s.id)}
                    className="shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-[11px] font-semibold transition-all cursor-pointer border"
                    style={{
                      backgroundColor: active ? primary : "var(--bg-card)",
                      borderColor: active ? primary : "var(--border-subtle)",
                      color: active ? "#FFFFFF" : "var(--text-secondary)",
                    }}
                  >
                    {s.title}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* Main Split Workspace: Interactive Canvas (Left) + Narrative & Result Set (Right) */}
      <div
        className={
          isFullscreen
            ? "grid lg:grid-cols-[1fr_360px] flex-1 min-h-0 overflow-hidden"
            : "grid lg:grid-cols-[1fr_340px] min-h-[610px]"
        }
      >
        {/* LEFT: Theme-Synced Drafting-Grid Canvas */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onDoubleClick={fitCanvas}
          onWheel={handleWheel}
          className={`relative flex flex-col overflow-hidden select-none min-h-[540px] ${
            showGrid ? "qq-drafting-grid" : "qq-drafting-plain"
          } ${isDragging ? "cursor-grabbing" : "cursor-grab"}`}
        >
          {/* Canvas Top Breadcrumb & Color Legend */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 pt-3.5 pb-2">
            <div
              className="inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs shadow-sm"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-subtle)",
                color: "var(--text-secondary)",
              }}
            >
              <BookOpen className="h-3.5 w-3.5" style={{ color: primary }} />
              <span className="font-mono text-[11px] opacity-85">{story.moduleLabel}</span>
              <ChevronRight className="h-3 w-3 opacity-60" />
              <span className="font-bold" style={{ color: "var(--text-primary)" }}>
                {story.title}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="flex items-center gap-3 text-[11px] font-medium"
                style={{ color: "var(--text-secondary)" }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-[3px] border"
                    style={{ backgroundColor: primarySoft, borderColor: primary }}
                  />
                  <span>{story.dbTableName}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 rounded-[3px] border"
                    style={{ backgroundColor: secondarySoft, borderColor: secondary }}
                  />
                  <span>result &amp; app</span>
                </span>
              </div>

              <button
                type="button"
                onClick={() => setExplodeOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--accent-primary-ink)",
                }}
                title="View 3D Exploded Table Layers"
              >
                <Layers className="h-3 w-3" />
                3D Layers
              </button>

              <button
                type="button"
                onClick={() => setCurtainOpen(true)}
                className="inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-card)",
                  borderColor: "var(--border-subtle)",
                  color: "var(--accent-secondary-ink)",
                }}
                title="Drag Before/After Split Curtain Slider"
              >
                <ArrowUpDown className="h-3 w-3 rotate-90" />
                Split Diff
              </button>

              <button
                type="button"
                onClick={() => setFxEnabled((f) => !f)}
                className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: fxEnabled ? secondarySoft : "var(--bg-card)",
                  borderColor: fxEnabled ? `${secondary}55` : "var(--border-subtle)",
                  color: fxEnabled ? "var(--accent-secondary-ink)" : "var(--text-secondary)",
                }}
                title="Toggle GSAP 3D Tilt, Laser Scanline & Photon VFX"
              >
                <Sparkles className="h-3 w-3" />
                {fxEnabled ? "FX: Max" : "FX: Calm"}
              </button>

              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer"
                style={{
                  backgroundColor: showGrid ? primarySoft : "var(--bg-card)",
                  borderColor: showGrid ? `${primary}55` : "var(--border-subtle)",
                  color: showGrid ? "var(--accent-primary-ink)" : "var(--text-secondary)",
                }}
                title="Toggle drafting grid lines"
              >
                <Grid3x3 className="h-3 w-3" />
                {showGrid ? "Grid: On" : "Grid: Off"}
              </button>
            </div>
          </div>

          {/* Transformed Flow Stage */}
          <div className="relative flex-1 flex items-center justify-center p-6 overflow-auto">
            <CanvasCursorTrail active={fxEnabled && isDragging} />
            <MatrixCompileBurst triggerKey={fxEnabled ? step.id : ""} />
            <motion.div
              ref={diagramStageRef}
              animate={{ x: pan.x, y: pan.y, scale: zoom }}
              transition={{ type: "spring", stiffness: 280, damping: 32 }}
              className={`relative grid grid-cols-[minmax(240px,1.08fr)_minmax(200px,0.92fr)_minmax(220px,0.98fr)] items-center m-auto w-full ${
                isFullscreen ? "gap-10 max-w-[1160px]" : "gap-7 max-w-[940px]"
              }`}
            >
              {/* Dual-Layer Fiber-Optic SVG Conduit + GSAP Traveling Photon Orbs */}
              <PhotonConnectorOverlay curves={connectors} enabled={fxEnabled} />

              {/* COLUMN 1: DATABASE */}
              <div
                className="relative rounded-2xl border border-dashed p-3 pt-6"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: isLight
                    ? "rgba(255,255,255,0.45)"
                    : "rgba(255,255,255,0.02)",
                }}
              >
                <span
                  className="absolute top-1.5 left-3.5 text-[10px] font-mono font-semibold tracking-widest uppercase"
                  style={{ color: "var(--text-muted)" }}
                >
                  DATABASE
                </span>

                <GsapTiltSpotlight
                  accentColor={primary}
                  enabled={fxEnabled}
                  className="rounded-xl border-2 overflow-hidden transition-shadow"
                  style={{
                    borderColor: primary,
                    backgroundColor: "var(--bg-card)",
                    boxShadow: `3px 3px 0 ${shadowPrimary}`,
                  }}
                >
                  <GsapDataScanline
                    triggerKey={`${story.id}-${step.id}`}
                    color={primary}
                    enabled={fxEnabled}
                  />
                  <div
                    className="flex items-center justify-between border-b px-3 py-2"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <span
                      className="inline-flex items-center gap-2 font-mono text-xs font-bold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      <span
                        className="inline-flex h-5 w-5 items-center justify-center rounded-md text-white"
                        style={{ backgroundColor: primary }}
                      >
                        <Table2 className="h-3 w-3" />
                      </span>
                      {story.dbTableName}
                    </span>
                    <span
                      className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium"
                      style={{
                        backgroundColor: "var(--bg-editor)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {story.dbRows.length} rows
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full font-mono text-[11px] border-collapse">
                      <thead>
                        <tr
                          className="text-[9px] uppercase tracking-wider"
                          style={{ color: "var(--text-muted)" }}
                        >
                          {story.dbColumns.map((col) => (
                            <th key={col} className="px-2 py-1.5 text-left font-semibold">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {story.dbRows.map((row) => {
                          const isFocused = focusId === row.id;
                          const isDimmed =
                            dimSet.has(row.id) ||
                            (focusId !== null && !isFocused && resultIds.has(focusId));
                          return (
                            <motion.tr
                              key={row.id}
                              data-db-row={row.id}
                              data-interactive-row="true"
                              animate={{
                                opacity: isFocused
                                  ? 1
                                  : dimSet.has(row.id)
                                  ? 0.25
                                  : isDimmed
                                  ? 0.42
                                  : 0.92,
                              }}
                              transition={{ duration: 0.18 }}
                              onMouseEnter={() => setHoveredId(row.id)}
                              onMouseLeave={() => setHoveredId(null)}
                              onClick={() => setPinnedId(row.id)}
                              className="cursor-pointer border-t"
                              style={{
                                borderColor: "var(--border-subtle)",
                                backgroundColor: isFocused ? primarySoft : undefined,
                                boxShadow: isFocused
                                  ? `inset 0 0 0 1.5px ${primary}`
                                  : undefined,
                              }}
                            >
                              {story.dbColumns.map((col) => (
                                <td
                                  key={col}
                                  className="px-2 py-1.5 whitespace-nowrap"
                                  style={{
                                    color: isFocused
                                      ? "var(--text-primary)"
                                      : "var(--text-secondary)",
                                    fontWeight: isFocused ? 700 : 400,
                                  }}
                                >
                                  {formatCellValue(col, row.cells[col])}
                                </td>
                              ))}
                            </motion.tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </GsapTiltSpotlight>

                {/* Secondary table for JOIN stories */}
                {story.dbSecondaryTableName &&
                  story.dbSecondaryColumns &&
                  story.dbSecondaryRows && (
                    <div
                      className="mt-3 rounded-xl border-2 overflow-hidden"
                      style={{
                        borderColor: secondary,
                        backgroundColor: "var(--bg-card)",
                        boxShadow: `3px 3px 0 ${shadowSecondary}`,
                      }}
                    >
                      <div
                        className="flex items-center justify-between border-b px-3 py-1.5"
                        style={{ borderColor: "var(--border-subtle)" }}
                      >
                        <span
                          className="font-mono text-[11px] font-bold"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {story.dbSecondaryTableName}
                        </span>
                        <span
                          className="font-mono text-[10px]"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {story.dbSecondaryRows.length} rows
                        </span>
                      </div>
                      <table className="w-full font-mono text-[10px]">
                        <thead>
                          <tr
                            className="uppercase text-[9px]"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {story.dbSecondaryColumns.map((c) => (
                              <th key={c} className="px-2 py-1 text-left">
                                {c}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {story.dbSecondaryRows.map((dr) => (
                            <tr
                              key={dr.id}
                              className="border-t"
                              style={{
                                borderColor: "var(--border-subtle)",
                                color: "var(--text-secondary)",
                              }}
                            >
                              {story.dbSecondaryColumns!.map((c) => (
                                <td key={c} className="px-2 py-1">
                                  {String(dr.cells[c] ?? "NULL")}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
              </div>

              {/* COLUMN 2: QUERY RESULT */}
              <div
                className="relative rounded-2xl border border-dashed p-3 pt-6"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: isLight
                    ? "rgba(255,255,255,0.45)"
                    : "rgba(255,255,255,0.02)",
                }}
              >
                <span
                  className="absolute top-1.5 left-3.5 text-[10px] font-mono font-semibold tracking-widest uppercase"
                  style={{ color: "var(--text-muted)" }}
                >
                  QUERY RESULT
                </span>

                {/* Floating Annotation Callout Pill */}
                {step.resultAnnotation && (
                  <motion.div
                    key={step.resultAnnotation}
                    initial={{ opacity: 0, y: -6, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="absolute -top-6 right-1 z-20 flex flex-col items-end pointer-events-none"
                  >
                    <span
                      className="rounded-lg px-2.5 py-1 text-[10.5px] font-bold shadow-md whitespace-nowrap font-mono"
                      style={{
                        backgroundColor: secondary,
                        color: isLight ? "#FFFFFF" : "#0B0D12",
                      }}
                    >
                      {fxEnabled ? (
                        <ScrambleBadgeText text={step.resultAnnotation} />
                      ) : (
                        step.resultAnnotation
                      )}
                    </span>
                    <span
                      className="h-4 border-r border-dashed mr-6"
                      style={{ borderColor: secondary }}
                    />
                  </motion.div>
                )}

                <GsapTiltSpotlight
                  accentColor={secondary}
                  enabled={fxEnabled}
                  className="rounded-xl border-2 overflow-hidden"
                  style={{
                    borderColor: secondary,
                    backgroundColor: "var(--bg-card)",
                    boxShadow: `3px 3px 0 ${shadowSecondary}`,
                  }}
                >
                  <div
                    className="flex items-center justify-between border-b px-3 py-2"
                    style={{ borderColor: "var(--border-subtle)" }}
                  >
                    <span
                      className="inline-flex items-center gap-2 font-mono text-xs font-bold"
                      style={{ color: "var(--text-primary)" }}
                    >
                      <span
                        className="inline-flex h-5 w-5 items-center justify-center rounded-md"
                        style={{
                          backgroundColor: secondary,
                          color: isLight ? "#FFFFFF" : "#0B0D12",
                        }}
                      >
                        <Layers className="h-3 w-3" />
                      </span>
                      result
                    </span>
                    <span
                      className="rounded-md px-1.5 py-0.5 font-mono text-[10px] font-medium"
                      style={{
                        backgroundColor: "var(--bg-editor)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {step.resultRows.length} rows
                    </span>
                  </div>

                  {/* Header Columns */}
                  <div
                    className="grid gap-1 px-3 pt-2 pb-1 font-mono text-[9px] uppercase tracking-wider font-semibold"
                    style={{
                      color: "var(--text-muted)",
                      gridTemplateColumns: `repeat(${step.resultColumns.length}, minmax(0, 1fr))`,
                    }}
                  >
                    {step.resultColumns.map((col) => (
                      <span key={col} className="truncate">
                        {col}
                      </span>
                    ))}
                  </div>

                  {/* Flying Reorderable Result Pill Cards */}
                  <div className="px-2 pb-2.5 space-y-1.5">
                    <AnimatePresence mode="popLayout">
                      {step.resultRows.map((row) => {
                        const isFocused = focusId === row.id;
                        const isDimmed =
                          focusId !== null && !isFocused && resultIds.has(focusId);
                        return (
                          <motion.div
                            layout
                            key={row.id}
                            data-res-row={row.id}
                            data-interactive-row="true"
                            initial={{ opacity: 0, scale: 0.92, y: 10 }}
                            animate={{
                              opacity: isDimmed ? 0.42 : 1,
                              scale: isFocused ? 1.02 : 1,
                              y: 0,
                            }}
                            exit={{ opacity: 0, scale: 0.85, x: -12 }}
                            transition={{
                              layout: { type: "spring", stiffness: 320, damping: 28 },
                              duration: 0.24,
                            }}
                            onMouseEnter={() => setHoveredId(row.id)}
                            onMouseLeave={() => setHoveredId(null)}
                            onClick={() => setPinnedId(row.id)}
                            className="grid gap-1 rounded-lg border px-2 py-1.5 font-mono text-[11px] cursor-pointer"
                            style={{
                              gridTemplateColumns: `repeat(${step.resultColumns.length}, minmax(0, 1fr))`,
                              borderColor: isFocused ? primary : "var(--border-subtle)",
                              backgroundColor: isFocused ? primarySoft : "var(--bg-editor)",
                              boxShadow: isFocused
                                ? `0 0 0 1px ${primary}, 1px 2px 0 ${shadowPrimary}`
                                : undefined,
                            }}
                          >
                            {step.resultColumns.map((col) => (
                              <span
                                key={col}
                                className="truncate"
                                style={{
                                  color: isFocused
                                    ? "var(--text-primary)"
                                    : "var(--text-secondary)",
                                  fontWeight: isFocused ? 700 : 400,
                                }}
                              >
                                {formatCellValue(col, row.cells[col])}
                              </span>
                            ))}
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                </GsapTiltSpotlight>
              </div>

              {/* COLUMN 3: LIVE APP PREVIEW */}
              <div
                className="relative rounded-2xl border border-dashed p-3 pt-6"
                style={{
                  borderColor: "var(--border-strong)",
                  backgroundColor: isLight
                    ? "rgba(255,255,255,0.45)"
                    : "rgba(255,255,255,0.02)",
                }}
              >
                <span
                  className="absolute top-1.5 left-3.5 text-[10px] font-mono font-semibold tracking-widest uppercase"
                  style={{ color: "var(--text-muted)" }}
                >
                  APP
                </span>

                {/* Floating Green Check Flow Badge */}
                {step.flowBadgeText && (
                  <motion.div
                    key={step.flowBadgeText}
                    initial={{ opacity: 0, y: -6, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold shadow-sm whitespace-nowrap"
                    style={{
                      backgroundColor: "var(--bg-card)",
                      borderColor: `${success}88`,
                      color: success,
                    }}
                  >
                    <Check className="h-3 w-3" />
                    {fxEnabled ? (
                      <ScrambleBadgeText text={step.flowBadgeText} />
                    ) : (
                      step.flowBadgeText
                    )}
                  </motion.div>
                )}

                <GsapTiltSpotlight
                  accentColor={primary}
                  enabled={fxEnabled}
                  className="rounded-xl border-2 overflow-hidden"
                  style={{
                    borderColor: "var(--border-strong)",
                    backgroundColor: "var(--bg-card)",
                    boxShadow: `3px 3px 0 ${shadowPrimary}`,
                  }}
                >
                  {/* Mock Browser Top Bar */}
                  <div
                    className="flex items-center gap-2 border-b px-2.5 py-1.5"
                    style={{
                      backgroundColor: "var(--bg-sidebar)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    <div className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-full bg-[#F87171]/75" />
                      <span className="h-2 w-2 rounded-full bg-[#FBBF24]/75" />
                      <span className="h-2 w-2 rounded-full bg-[#4ADE80]/75" />
                    </div>
                    <span
                      className="truncate rounded-md px-2 py-0.5 font-mono text-[9.5px]"
                      style={{
                        backgroundColor: "var(--bg-editor)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {story.appUrl}
                    </span>
                  </div>

                  {/* Mock App Body */}
                  <div className="p-3 space-y-2.5">
                    <div className="space-y-1">
                      <p
                        className="text-sm font-bold leading-tight"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {story.appTitle}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span
                          className="text-[10px]"
                          style={{ color: "var(--text-secondary)" }}
                        >
                          {step.appSubtitle ?? `Showing ${step.resultRows.length}`}
                        </span>
                        {step.appSortLabel && (
                          <span
                            className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[9.5px] font-semibold"
                            style={{
                              backgroundColor: successSoft,
                              borderColor: `${success}44`,
                              color: success,
                            }}
                          >
                            <ArrowUpDown className="h-2.5 w-2.5" />
                            {step.appSortLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <AnimatePresence mode="popLayout">
                        {step.resultRows.map((row) =>
                          renderAppCard(
                            row,
                            focusId === row.id,
                            focusId !== null &&
                              focusId !== row.id &&
                              resultIds.has(focusId)
                          )
                        )}
                      </AnimatePresence>
                    </div>
                  </div>
                </GsapTiltSpotlight>
              </div>
            </motion.div>
          </div>

          {/* Canvas Bottom Hints & Floating Playback/Zoom Dock */}
          <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 px-4 pb-3 pt-1">
            <span
              className="text-[10.5px] font-medium"
              style={{ color: "var(--text-muted)" }}
            >
              drag to pan · ctrl+scroll to zoom · double-click to fit · hover any row
            </span>

            <div
              className="inline-flex items-center gap-1 rounded-xl border p-1 shadow-md"
              style={{
                backgroundColor: "var(--bg-card)",
                borderColor: "var(--border-strong)",
                color: "var(--text-primary)",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  if (clampedStepIdx >= story.steps.length - 1) goToStep(0);
                  setPlaying((p) => !p);
                }}
                className="rounded-lg p-1.5 hover:opacity-75 cursor-pointer"
                title={playing ? "Pause auto-walkthrough" : "Play auto-walkthrough"}
              >
                {playing ? (
                  <Pause className="h-3.5 w-3.5" style={{ color: primary }} />
                ) : (
                  <Play className="h-3.5 w-3.5" style={{ color: primary }} />
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  goToStep(0);
                  setPlaying(true);
                }}
                className="rounded-lg p-1.5 hover:opacity-75 cursor-pointer"
                title="Replay from Step 1"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <span
                className="mx-1 h-4 w-px"
                style={{ backgroundColor: "var(--border-subtle)" }}
              />
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))
                }
                className="rounded-lg p-1.5 hover:opacity-75 cursor-pointer"
                title="Zoom out"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={fitCanvas}
                className="rounded-lg p-1.5 hover:opacity-75 cursor-pointer"
                title="Fit & reset zoom/pan"
              >
                <Scan className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))
                }
                className="rounded-lg p-1.5 hover:opacity-75 cursor-pointer"
                title="Zoom in"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <span
                className="mx-1 h-4 w-px"
                style={{ backgroundColor: "var(--border-subtle)" }}
              />
              <button
                type="button"
                onClick={() => {
                  setIsFullscreen((v) => !v);
                  playStepClick();
                }}
                className="rounded-lg p-1.5 hover:opacity-75 cursor-pointer"
                title={isFullscreen ? "Exit full window (Esc)" : "Open full window"}
                aria-label={isFullscreen ? "Exit full window" : "Open full window"}
              >
                {isFullscreen ? (
                  <Minimize2 className="h-3.5 w-3.5" style={{ color: secondary }} />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" style={{ color: secondary }} />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Editorial Step Narrative & Live Result Set Card */}
        <div
          className="flex flex-col gap-3 border-t lg:border-t-0 lg:border-l p-4"
          style={{
            borderColor: "var(--border-subtle)",
            backgroundColor: "var(--bg-sidebar)",
          }}
        >
          {/* Narrative Card */}
          <div
            className="rounded-2xl border p-4 space-y-3 shadow-sm"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-card)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span
                className="font-mono text-[10.5px] font-semibold tracking-wider uppercase"
                style={{ color: "var(--text-muted)" }}
              >
                STEP {clampedStepIdx + 1} / {story.steps.length}
              </span>
              <span
                className="rounded-full px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider"
                style={{ backgroundColor: primarySoft, color: "var(--accent-primary-ink)" }}
              >
                {step.phase}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="space-y-2.5"
              >
                <h2
                  className="text-lg font-bold leading-snug"
                  style={{ color: "var(--text-primary)" }}
                >
                  {step.heading}
                </h2>
                <div
                  className="space-y-2 text-[12.5px] leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {step.paragraphs.map((p, idx) => (
                    <p key={idx}>{renderInlineSqlText(p)}</p>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                disabled={clampedStepIdx === 0}
                onClick={() => {
                  setPlaying(false);
                  goToStep(clampedStepIdx - 1);
                }}
                className="inline-flex items-center justify-center gap-1 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  borderColor: "var(--border-subtle)",
                  backgroundColor: "var(--bg-editor)",
                  color: "var(--text-secondary)",
                }}
              >
                <ArrowLeft className="h-3.5 w-3.5" /> Back
              </button>
              <MagneticButton className="flex-1 min-w-0">
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  if (nextStep) {
                    goToStep(clampedStepIdx + 1);
                  } else if (onOpenEditor) {
                    onOpenEditor(step.sql);
                  } else {
                    goToStep(0);
                  }
                }}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold text-white shadow-sm transition-transform hover:scale-[1.01] active:scale-[0.98] cursor-pointer min-w-0"
                style={{
                  backgroundColor: primary,
                  boxShadow: `0 2px 10px ${shadowPrimary}`,
                }}
              >
                <span className="truncate">
                  {nextStep
                    ? `Next: ${nextStep.label}`
                    : onOpenEditor
                    ? "Try in Live SQL Editor"
                    : "Replay Lesson"}
                </span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
              </MagneticButton>
            </div>
          </div>

          {/* Bottom Synchronized Result Set / SQL Card */}
          <div
            className="flex-1 flex flex-col rounded-2xl border overflow-hidden shadow-sm"
            style={{
              borderColor: "var(--border-subtle)",
              backgroundColor: "var(--bg-card)",
            }}
          >
            <div
              className="flex items-center justify-between gap-2 border-b px-3 py-2"
              style={{ borderColor: "var(--border-subtle)" }}
            >
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setRightBottomTab("result")}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor:
                      rightBottomTab === "result" ? "var(--bg-editor)" : "transparent",
                    color:
                      rightBottomTab === "result"
                        ? "var(--text-primary)"
                        : "var(--text-muted)",
                  }}
                >
                  <Table2 className="h-3 w-3" style={{ color: secondary }} />
                  Result set
                </button>
                <button
                  type="button"
                  onClick={() => setRightBottomTab("sql")}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor:
                      rightBottomTab === "sql" ? "var(--bg-editor)" : "transparent",
                    color:
                      rightBottomTab === "sql"
                        ? "var(--text-primary)"
                        : "var(--text-muted)",
                  }}
                >
                  <Code2 className="h-3 w-3" style={{ color: primary }} />
                  SQL
                </button>
              </div>
              <span
                className="rounded-md px-2 py-0.5 font-mono text-[10px] font-bold"
                style={{
                  backgroundColor: secondarySoft,
                  color: "var(--accent-secondary-ink)",
                }}
              >
                {step.resultRows.length} rows
              </span>
            </div>

            {rightBottomTab === "result" ? (
              <div className="overflow-auto flex-1">
                <table className="w-full font-mono text-[11px] border-collapse">
                  <thead>
                    <tr
                      className="text-[9.5px] uppercase tracking-wider border-b"
                      style={{
                        color: "var(--text-muted)",
                        borderColor: "var(--border-subtle)",
                      }}
                    >
                      {step.resultColumns.map((col) => (
                        <th key={col} className="px-2.5 py-2 text-left font-semibold">
                          {col}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {step.resultRows.map((row) => {
                      const isFocused = focusId === row.id;
                      const isDimmed =
                        focusId !== null && !isFocused && resultIds.has(focusId);
                      return (
                        <tr
                          key={row.id}
                          onMouseEnter={() => setHoveredId(row.id)}
                          onMouseLeave={() => setHoveredId(null)}
                          onClick={() => setPinnedId(row.id)}
                          className="cursor-pointer transition-opacity"
                          style={{
                            opacity: isDimmed ? 0.42 : 1,
                            backgroundColor: isFocused ? primarySoft : undefined,
                            boxShadow: isFocused
                              ? `inset 0 0 0 1px ${primary}`
                              : undefined,
                            color: isFocused
                              ? "var(--text-primary)"
                              : "var(--text-secondary)",
                          }}
                        >
                          {step.resultColumns.map((col) => (
                            <td
                              key={col}
                              className="px-2.5 py-2 whitespace-nowrap"
                              style={{ fontWeight: isFocused ? 700 : 400 }}
                            >
                              {formatCellValue(col, row.cells[col])}
                            </td>
                          ))}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-3 space-y-2.5 flex-1">
                <SqlCodeBlock sql={step.sql} language="postgresql" />
                {onOpenEditor && (
                  <button
                    type="button"
                    onClick={() => onOpenEditor(step.sql)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border py-2 text-xs font-semibold cursor-pointer transition-colors"
                    style={{
                      borderColor: `${primary}55`,
                      backgroundColor: primarySoft,
                      color: "var(--accent-primary-ink)",
                    }}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Load &amp; Run in Monaco Editor
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Horizontal Timeline Stepper */}
      <div
        className="flex items-center gap-2 border-t px-3 py-2.5 overflow-x-auto"
        style={{
          borderColor: "var(--border-subtle)",
          backgroundColor: "var(--bg-sidebar)",
        }}
      >
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            goToStep(clampedStepIdx - 1);
          }}
          disabled={clampedStepIdx === 0}
          className="rounded-lg border p-1.5 shrink-0 disabled:opacity-35 cursor-pointer"
          style={{
            borderColor: "var(--border-subtle)",
            color: "var(--text-secondary)",
          }}
          title="Previous step"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
        </button>

        <div className="flex items-center gap-1.5 flex-1 min-w-max">
          {story.steps.map((s, idx) => {
            const active = idx === clampedStepIdx;
            return (
              <React.Fragment key={s.id}>
                <button
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    goToStep(idx);
                  }}
                  className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-xs transition-all cursor-pointer shrink-0"
                  style={{
                    backgroundColor: active ? primarySoft : "transparent",
                    color: active ? "var(--text-primary)" : "var(--text-secondary)",
                    fontWeight: active ? 700 : 500,
                  }}
                >
                  <span
                    className="inline-flex h-5 w-5 items-center justify-center rounded-full font-mono text-[10.5px] font-bold transition-colors"
                    style={{
                      backgroundColor: active ? primary : "var(--bg-card)",
                      color: active ? "#FFFFFF" : "var(--text-secondary)",
                      border: `1px solid ${active ? primary : "var(--border-subtle)"}`,
                    }}
                  >
                    {idx + 1}
                  </span>
                  <span>{s.label}</span>
                </button>
                {idx < story.steps.length - 1 && (
                  <span
                    className="h-px w-4 shrink-0"
                    style={{ backgroundColor: "var(--border-subtle)" }}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            goToStep(clampedStepIdx + 1);
          }}
          disabled={clampedStepIdx >= story.steps.length - 1}
          className="rounded-lg border p-1.5 shrink-0 disabled:opacity-35 cursor-pointer"
          style={{
            borderColor: "var(--border-subtle)",
            color: "var(--text-secondary)",
          }}
          title="Next step"
        >
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
      {explodeOpen && (
        <ExplodedTable3DModal
          tableName={story.dbTableName}
          columns={story.dbColumns}
          rowCount={story.dbRows.length}
          onClose={() => setExplodeOpen(false)}
        />
      )}
      {curtainOpen && (
        <SplitCurtainCompare
          beforeLabel={story.steps[0]?.label ?? "Step 1"}
          afterLabel={step.label}
          columns={step.resultColumns}
          beforeRows={story.dbRows.map((r) => r.cells)}
          afterRows={step.resultRows.map((r) => r.cells)}
          onClose={() => setCurtainOpen(false)}
        />
      )}
    </div>
  );

  return isFullscreen && typeof document !== "undefined"
    ? createPortal(studioNode, document.body)
    : studioNode;
}
