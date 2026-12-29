"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Compass } from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";

export interface TourStep {
  target: string; // matches [data-tour="<target>"]
  title: string;
  description: string;
  placement?: "top" | "bottom" | "left" | "right" | "auto";
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
}

const PADDING = 8;
const CARD_WIDTH = 310;
const CARD_HEIGHT_EST = 156;
const MARGIN = 14;

export function triggerGuidedTour(tourId?: string) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("queryquest-start-tour", { detail: { tourId } })
  );
}

function getVisibleTargetEl(target: string): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const nodes = document.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`);
  for (const el of nodes) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) return el;
  }
  return null;
}

function computeTooltipPosition(
  rect: RectBox,
  placement: TourStep["placement"] = "auto"
): {
  top: number;
  left: number;
  arrowSide: "top" | "bottom" | "left" | "right";
  arrowOffset: number;
} {
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  const spaceBottom = vh - (rect.top + rect.height + PADDING);
  const spaceTop = rect.top - PADDING;
  const spaceRight = vw - (rect.left + rect.width + PADDING);
  const spaceLeft = rect.left - PADDING;

  let side: "top" | "bottom" | "left" | "right" = "bottom";
  if (placement && placement !== "auto") {
    side = placement;
    // Flip if genuinely clipped
    if (side === "bottom" && spaceBottom < CARD_HEIGHT_EST + 20 && spaceTop > spaceBottom) side = "top";
    if (side === "top" && spaceTop < CARD_HEIGHT_EST + 20 && spaceBottom > spaceTop) side = "bottom";
    if (side === "right" && spaceRight < CARD_WIDTH + 20 && spaceLeft > spaceRight) side = "left";
    if (side === "left" && spaceLeft < CARD_WIDTH + 20 && spaceRight > spaceLeft) side = "right";
  } else {
    if (spaceBottom >= CARD_HEIGHT_EST + 24) side = "bottom";
    else if (spaceTop >= CARD_HEIGHT_EST + 24) side = "top";
    else if (spaceRight >= CARD_WIDTH + 24) side = "right";
    else if (spaceLeft >= CARD_WIDTH + 24) side = "left";
    else side = "bottom";
  }

  let top = 0;
  let left = 0;
  let arrowSide: "top" | "bottom" | "left" | "right" = "top";
  let arrowOffset = CARD_WIDTH / 2;

  if (side === "bottom") {
    top = Math.min(vh - CARD_HEIGHT_EST - MARGIN, rect.top + rect.height + PADDING + 12);
    const idealLeft = rect.left + rect.width / 2 - CARD_WIDTH / 2;
    left = Math.max(MARGIN, Math.min(vw - CARD_WIDTH - MARGIN, idealLeft));
    arrowSide = "top";
    arrowOffset = Math.max(20, Math.min(CARD_WIDTH - 20, rect.left + rect.width / 2 - left));
  } else if (side === "top") {
    top = Math.max(MARGIN, rect.top - PADDING - 12 - CARD_HEIGHT_EST);
    const idealLeft = rect.left + rect.width / 2 - CARD_WIDTH / 2;
    left = Math.max(MARGIN, Math.min(vw - CARD_WIDTH - MARGIN, idealLeft));
    arrowSide = "bottom";
    arrowOffset = Math.max(20, Math.min(CARD_WIDTH - 20, rect.left + rect.width / 2 - left));
  } else if (side === "right") {
    left = Math.min(vw - CARD_WIDTH - MARGIN, rect.left + rect.width + PADDING + 12);
    const idealTop = rect.top + rect.height / 2 - CARD_HEIGHT_EST / 2;
    top = Math.max(MARGIN, Math.min(vh - CARD_HEIGHT_EST - MARGIN, idealTop));
    arrowSide = "left";
    arrowOffset = Math.max(22, Math.min(CARD_HEIGHT_EST - 22, rect.top + rect.height / 2 - top));
  } else {
    left = Math.max(MARGIN, rect.left - PADDING - 12 - CARD_WIDTH);
    const idealTop = rect.top + rect.height / 2 - CARD_HEIGHT_EST / 2;
    top = Math.max(MARGIN, Math.min(vh - CARD_HEIGHT_EST - MARGIN, idealTop));
    arrowSide = "right";
    arrowOffset = Math.max(22, Math.min(CARD_HEIGHT_EST - 22, rect.top + rect.height / 2 - top));
  }

  return { top, left, arrowSide, arrowOffset };
}

interface GuidedTourProps {
  tourId: string;
  storageKey: string;
  steps: TourStep[];
  autoStart?: boolean;
  startDelayMs?: number;
}

export function GuidedTour({
  tourId,
  storageKey,
  steps,
  autoStart = false,
  startDelayMs = 700,
}: GuidedTourProps) {
  const { theme } = useTheme();
  const isLight = theme.mode === "light";

  const [active, setActive] = React.useState(false);
  const [stepIdx, setStepIdx] = React.useState(0);
  const [targetRect, setTargetRect] = React.useState<RectBox | null>(null);
  const [viewport, setViewport] = React.useState({ w: 1280, h: 720 });

  const availableSteps = React.useMemo(() => {
    if (!active) return steps;
    const found = steps.filter((s) => Boolean(getVisibleTargetEl(s.target)));
    return found.length > 0 ? found : steps;
  }, [active, steps]);

  const currentStep = availableSteps[Math.min(stepIdx, availableSteps.length - 1)];

  const completeTour = React.useCallback(() => {
    setActive(false);
    setStepIdx(0);
    setTargetRect(null);
    try {
      window.localStorage.setItem(storageKey, "done");
    } catch {
      // Ignore storage errors
    }
  }, [storageKey]);

  const startTour = React.useCallback(() => {
    const hasAnyTarget = steps.some((s) => Boolean(getVisibleTargetEl(s.target)));
    if (!hasAnyTarget) return;
    setStepIdx(0);
    setActive(true);
  }, [steps]);

  // Auto-start once on first visit
  React.useEffect(() => {
    if (!autoStart) return;
    let seen = false;
    try {
      seen = window.localStorage.getItem(storageKey) === "done";
    } catch {
      seen = false;
    }
    if (seen) return;

    const timer = window.setTimeout(() => {
      startTour();
    }, startDelayMs);
    return () => window.clearTimeout(timer);
  }, [autoStart, storageKey, startDelayMs, startTour]);

  // Allow manual replay via header button
  React.useEffect(() => {
    const onManual = (e: Event) => {
      const detail = (e as CustomEvent<{ tourId?: string }>).detail;
      if (detail?.tourId && detail.tourId !== tourId) return;
      startTour();
    };
    window.addEventListener("queryquest-start-tour", onManual);
    return () => window.removeEventListener("queryquest-start-tour", onManual);
  }, [tourId, startTour]);

  // Track highlighted element position live
  React.useEffect(() => {
    if (!active || !currentStep) return;

    const measure = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
      const el = getVisibleTargetEl(currentStep.target);
      if (!el) {
        setTargetRect(null);
        return;
      }
      const r = el.getBoundingClientRect();
      setTargetRect({
        top: r.top,
        left: r.left,
        width: r.width,
        height: r.height,
      });
    };

    const el = getVisibleTargetEl(currentStep.target);
    if (el) {
      const r = el.getBoundingClientRect();
      if (r.top < 0 || r.bottom > window.innerHeight) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }

    const raf = window.requestAnimationFrame(measure);
    const t2 = window.setTimeout(measure, 320);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);

    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(t2);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [active, currentStep]);

  // Keyboard navigation
  React.useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        completeTour();
      } else if (e.key === "ArrowRight" || e.key === "Enter") {
        e.preventDefault();
        if (stepIdx < availableSteps.length - 1) setStepIdx((i) => i + 1);
        else completeTour();
      } else if (e.key === "ArrowLeft" && stepIdx > 0) {
        setStepIdx((i) => i - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, stepIdx, availableSteps.length, completeTour]);

  if (!active || !currentStep || !targetRect || typeof document === "undefined") {
    return null;
  }

  const total = availableSteps.length;
  const isLast = stepIdx === total - 1;
  const maskId = `qq-tour-mask-${tourId}`;
  const cutoutX = Math.max(0, targetRect.left - PADDING);
  const cutoutY = Math.max(0, targetRect.top - PADDING);
  const cutoutW = targetRect.width + PADDING * 2;
  const cutoutH = targetRect.height + PADDING * 2;

  const pos = computeTooltipPosition(targetRect, currentStep.placement);

  return createPortal(
    <div className="fixed inset-0 z-[120]" role="dialog" aria-modal="true" aria-label="Interactive walkthrough">
      {/* SVG Spotlight Cutout Overlay */}
      <svg
        className="fixed inset-0 w-full h-full pointer-events-auto"
        width={viewport.w}
        height={viewport.h}
        onClick={completeTour}
      >
        <defs>
          <mask id={maskId}>
            <rect width="100%" height="100%" fill="white" />
            <motion.rect
              initial={false}
              animate={{
                x: cutoutX,
                y: cutoutY,
                width: cutoutW,
                height: cutoutH,
              }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              rx="12"
              ry="12"
              fill="black"
            />
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill={isLight ? "rgba(15, 23, 42, 0.45)" : "rgba(0, 0, 0, 0.68)"}
          mask={`url(#${maskId})`}
        />
      </svg>

      {/* Glowing Highlight Ring Around Target */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          top: cutoutY,
          left: cutoutX,
          width: cutoutW,
          height: cutoutH,
        }}
        transition={{ type: "spring", stiffness: 280, damping: 28 }}
        className="pointer-events-none fixed rounded-xl"
        style={{
          border: "2px solid var(--accent-secondary)",
          boxShadow:
            "0 0 0 4px color-mix(in srgb, var(--accent-secondary) 18%, transparent), 0 0 28px color-mix(in srgb, var(--accent-secondary) 40%, transparent)",
        }}
      />

      {/* Animated Floating Popover Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep.target}
          initial={{ opacity: 0, scale: 0.94, y: 6 }}
          animate={{ opacity: 1, scale: 1, y: 0, top: pos.top, left: pos.left }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ type: "spring", stiffness: 320, damping: 26 }}
          style={{
            position: "fixed",
            width: CARD_WIDTH,
            backgroundColor: "var(--bg-card)",
            color: "var(--text-primary)",
            border: isLight
              ? "1px solid rgba(15, 23, 42, 0.14)"
              : "1px solid color-mix(in srgb, var(--text-primary) 14%, transparent)",
            boxShadow: isLight
              ? "0 20px 50px -16px rgba(15, 23, 42, 0.25)"
              : "0 24px 60px -16px rgba(0, 0, 0, 0.85)",
          }}
          className="rounded-2xl p-4 pointer-events-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Directional Caret Arrow */}
          <span
            aria-hidden="true"
            className="absolute h-3 w-3 rotate-45"
            style={{
              backgroundColor: "var(--bg-card)",
              ...(pos.arrowSide === "top"
                ? {
                    top: -6,
                    left: pos.arrowOffset - 6,
                    borderTop: isLight
                      ? "1px solid rgba(15, 23, 42, 0.14)"
                      : "1px solid color-mix(in srgb, var(--text-primary) 14%, transparent)",
                    borderLeft: isLight
                      ? "1px solid rgba(15, 23, 42, 0.14)"
                      : "1px solid color-mix(in srgb, var(--text-primary) 14%, transparent)",
                  }
                : pos.arrowSide === "bottom"
                  ? {
                      bottom: -6,
                      left: pos.arrowOffset - 6,
                      borderBottom: isLight
                        ? "1px solid rgba(15, 23, 42, 0.14)"
                        : "1px solid color-mix(in srgb, var(--text-primary) 14%, transparent)",
                      borderRight: isLight
                        ? "1px solid rgba(15, 23, 42, 0.14)"
                        : "1px solid color-mix(in srgb, var(--text-primary) 14%, transparent)",
                    }
                  : pos.arrowSide === "left"
                    ? {
                        left: -6,
                        top: pos.arrowOffset - 6,
                        borderBottom: isLight
                          ? "1px solid rgba(15, 23, 42, 0.14)"
                          : "1px solid color-mix(in srgb, var(--text-primary) 14%, transparent)",
                        borderLeft: isLight
                          ? "1px solid rgba(15, 23, 42, 0.14)"
                          : "1px solid color-mix(in srgb, var(--text-primary) 14%, transparent)",
                      }
                    : {
                        right: -6,
                        top: pos.arrowOffset - 6,
                        borderTop: isLight
                          ? "1px solid rgba(15, 23, 42, 0.14)"
                          : "1px solid color-mix(in srgb, var(--text-primary) 14%, transparent)",
                        borderRight: isLight
                          ? "1px solid rgba(15, 23, 42, 0.14)"
                          : "1px solid color-mix(in srgb, var(--text-primary) 14%, transparent)",
                      }),
            }}
          />

          {/* Step progress dots */}
          <div className="flex items-center justify-between mb-2">
            <span
              className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider font-semibold"
              style={{ color: "var(--accent-secondary)" }}
            >
              <Compass className="h-3 w-3" />
              Walkthrough
            </span>
            <div className="flex items-center gap-1">
              {availableSteps.map((s, i) => (
                <span
                  key={s.target}
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: i === stepIdx ? 16 : 6,
                    backgroundColor:
                      i === stepIdx
                        ? "var(--accent-secondary)"
                        : i < stepIdx
                          ? "var(--accent-primary)"
                          : isLight
                            ? "rgba(15, 23, 42, 0.14)"
                            : "rgba(255, 255, 255, 0.16)",
                  }}
                />
              ))}
            </div>
          </div>

          <h3 className="text-sm font-bold leading-snug">{currentStep.title}</h3>
          <p
            className="mt-1.5 text-xs leading-relaxed"
            style={{ color: "var(--text-secondary)" }}
          >
            {currentStep.description}
          </p>

          {/* Controls */}
          <div className="mt-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={completeTour}
              className="text-xs font-medium px-2 py-1 rounded-md opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
              style={{ color: "var(--text-secondary)" }}
            >
              Skip
            </button>

            <div className="flex items-center gap-2">
              {stepIdx > 0 && (
                <button
                  type="button"
                  onClick={() => setStepIdx((i) => i - 1)}
                  className="text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                  style={{
                    color: "var(--text-primary)",
                    backgroundColor: isLight
                      ? "rgba(15, 23, 42, 0.06)"
                      : "rgba(255, 255, 255, 0.08)",
                  }}
                >
                  Back
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  if (isLast) completeTour();
                  else setStepIdx((i) => i + 1);
                }}
                className="text-xs font-semibold px-3.5 py-1.5 rounded-lg transition-transform active:scale-95 cursor-pointer shadow-sm"
                style={{
                  backgroundColor: "var(--accent-secondary)",
                  color: isLight ? "#FFFFFF" : "#0B0D12",
                }}
              >
                {isLast ? "Done" : `Next (${stepIdx + 1}/${total})`}
              </button>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>,
    document.body
  );
}
