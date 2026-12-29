"use client";

import * as React from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/**
 * 1. Scroll-scrubbed Hero Depth Wrapper
 * Gently shifts & scales the Hero showcase preview as the user scrolls down.
 */
export function ScrollHeroDepth({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });
  const y = useTransform(smooth, [0, 1], [0, -36]);
  const scale = useTransform(smooth, [0, 1], [1, 0.94]);
  const rotateX = useTransform(smooth, [0, 1], [0, 6]);
  const opacity = useTransform(smooth, [0, 0.85, 1], [1, 0.92, 0.72]);

  return (
    <div ref={ref} style={{ perspective: 1200 }} className={className}>
      <motion.div
        style={{ y, scale, rotateX, opacity, transformStyle: "preserve-3d" }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * 2. Scroll-scrubbed 3D Perspective Stage
 * Tilts cleanly into flat focus (rotateX 8° -> 0°, scale 0.95 -> 1) as you scroll into view!
 */
export function ScrollParallaxStage({
  children,
  className = "",
  tilt = true,
}: {
  children: React.ReactNode;
  className?: string;
  tilt?: boolean;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });
  const y = useTransform(smooth, [0, 1], [44, 0]);
  const scale = useTransform(smooth, [0, 1], [0.95, 1]);
  const rotateX = useTransform(smooth, [0, 1], [tilt ? 8 : 0, 0]);
  const opacity = useTransform(smooth, [0, 0.35, 1], [0.45, 0.92, 1]);

  return (
    <div ref={ref} style={{ perspective: 1400 }} className={className}>
      <motion.div
        style={{ y, scale, rotateX, opacity, transformOrigin: "center top" }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * 3. Scroll-linked Dual-Row SQL Command Marquee
 * Two sleek horizontal bands sliding in opposite directions tied directly to page scroll!
 */
const ROW_TOP = [
  "SELECT DISTINCT",
  "INNER JOIN",
  "LEFT OUTER JOIN",
  "GROUP BY",
  "HAVING",
  "ORDER BY",
  "LIMIT / OFFSET",
  "IS NULL",
  "COALESCE()",
  "CASE WHEN",
];

const ROW_BOTTOM = [
  "WITH cte AS",
  "ROW_NUMBER()",
  "DENSE_RANK()",
  "LAG() / LEAD()",
  "OVER (PARTITION BY)",
  "NOT EXISTS",
  "EXPLAIN ANALYZE",
  "B-TREE INDEX",
  "CREATE TABLE",
  "BEGIN / COMMIT",
];

export function ScrollVelocitySqlMarquee() {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 24 });
  const xLeft = useTransform(smooth, [0, 1], ["4%", "-22%"]);
  const xRight = useTransform(smooth, [0, 1], ["-22%", "4%"]);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="relative z-10 overflow-hidden py-7 border-y select-none"
      style={{
        borderColor: "color-mix(in srgb, var(--text-primary) 8%, transparent)",
        background:
          "linear-gradient(180deg, transparent, color-mix(in srgb, var(--accent-primary) 6%, transparent), transparent)",
        maskImage:
          "linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%)",
        WebkitMaskImage:
          "linear-gradient(90deg, transparent 0%, black 10%, black 90%, transparent 100%)",
      }}
    >
      <div className="space-y-3">
        <motion.div
          style={{ x: xLeft }}
          className="flex items-center gap-3 w-max will-change-transform"
        >
          {[...ROW_TOP, ...ROW_TOP].map((token, i) => (
            <span
              key={`top-${i}`}
              className="rounded-full px-4 py-1.5 font-mono text-xs font-bold tracking-wider whitespace-nowrap border"
              style={{
                backgroundColor:
                  i % 3 === 0
                    ? "color-mix(in srgb, var(--accent-primary) 14%, transparent)"
                    : "color-mix(in srgb, var(--bg-card) 82%, transparent)",
                borderColor:
                  i % 3 === 0
                    ? "color-mix(in srgb, var(--accent-primary) 40%, transparent)"
                    : "color-mix(in srgb, var(--text-primary) 10%, transparent)",
                color: i % 3 === 0 ? "var(--accent-primary)" : "var(--text-secondary)",
              }}
            >
              {token}
            </span>
          ))}
        </motion.div>

        <motion.div
          style={{ x: xRight }}
          className="flex items-center gap-3 w-max will-change-transform"
        >
          {[...ROW_BOTTOM, ...ROW_BOTTOM].map((token, i) => (
            <span
              key={`bot-${i}`}
              className="rounded-full px-4 py-1.5 font-mono text-xs font-bold tracking-wider whitespace-nowrap border"
              style={{
                backgroundColor:
                  i % 3 === 1
                    ? "color-mix(in srgb, var(--accent-secondary) 14%, transparent)"
                    : "color-mix(in srgb, var(--bg-card) 82%, transparent)",
                borderColor:
                  i % 3 === 1
                    ? "color-mix(in srgb, var(--accent-secondary) 40%, transparent)"
                    : "color-mix(in srgb, var(--text-primary) 10%, transparent)",
                color: i % 3 === 1 ? "var(--accent-secondary)" : "var(--text-secondary)",
              }}
            >
              {token}
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

/**
 * 4. Cinematic Curtain Clip-Path Reveal for Showcase Headings
 */
export function ScrollClipReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 26,
        clipPath: "inset(0% 0% 18% 0% round 16px)",
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        clipPath: "inset(0% 0% 0% 0% round 16px)",
      }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 5. Scroll-Linked Side Progress Beacon (fixed glowing rail on lg+ screens)
 */
export function ScrollStoryRail() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });
  const scaleY = useTransform(smooth, [0, 1], [0.02, 1]);

  return (
    <div
      aria-hidden="true"
      className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-2 pointer-events-none"
    >
      <span className="font-mono text-[9px] uppercase tracking-widest opacity-55 [writing-mode:vertical-rl]">
        Scroll
      </span>
      <div
        className="relative h-32 w-[3px] rounded-full overflow-hidden"
        style={{ backgroundColor: "color-mix(in srgb, var(--text-primary) 14%, transparent)" }}
      >
        <motion.div
          style={{
            scaleY,
            transformOrigin: "top",
            background: "linear-gradient(180deg, var(--accent-primary), var(--accent-secondary), #22C55E)",
          }}
          className="h-full w-full rounded-full"
        />
      </div>
    </div>
  );
}

/**
 * 6. Scroll-Following Orbital Geometry Rings
 * Concentric translucent rings + glowing satellite dots that continuously rotate
 * & drift diagonally strictly in response to scroll progress.
 */
export function ScrollFollowOrbitalRings() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 100, damping: 24 });

  const rotateCw = useTransform(smooth, [0, 1], [0, 260]);
  const rotateCcw = useTransform(smooth, [0, 1], [0, -200]);
  const driftY = useTransform(smooth, [0, 1], ["-6%", "14%"]);
  const driftX = useTransform(smooth, [0, 1], ["-4%", "5%"]);
  const scale = useTransform(smooth, [0, 0.5, 1], [0.92, 1.12, 0.96]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden hidden md:block"
    >
      <motion.div
        style={{ y: driftY, x: driftX, scale }}
        className="absolute -right-44 top-1/4 h-[520px] w-[520px] will-change-transform opacity-40"
      >
        <motion.div
          style={{ rotate: rotateCw }}
          className="relative h-full w-full rounded-full border border-dashed"
        >
          <span
            className="absolute inset-0 rounded-full border border-dashed"
            style={{ borderColor: "color-mix(in srgb, var(--accent-primary) 42%, transparent)" }}
          />
          <span
            className="absolute -top-2 left-1/2 -translate-x-1/2 h-3.5 w-3.5 rounded-full shadow-lg"
            style={{
              backgroundColor: "var(--accent-primary)",
              boxShadow: "0 0 18px var(--accent-primary)",
            }}
          />
        </motion.div>

        <motion.div
          style={{
            rotate: rotateCcw,
            borderColor: "color-mix(in srgb, var(--accent-secondary) 36%, transparent)",
          }}
          className="absolute inset-16 rounded-full border"
        >
          <span
            className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 h-2.5 w-2.5 rounded-full"
            style={{
              backgroundColor: "var(--accent-secondary)",
              boxShadow: "0 0 14px var(--accent-secondary)",
            }}
          />
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * 7. Scroll-Following Floating Chapter HUD (bottom-right circular progress ring)
 */
const CHAPTERS = [
  { at: 0, code: "01", label: "INTRO" },
  { at: 0.14, code: "02", label: "WORKFLOW" },
  { at: 0.3, code: "03", label: "ANIMATOR" },
  { at: 0.46, code: "04", label: "FORMATS" },
  { at: 0.6, code: "05", label: "MYSTERY" },
  { at: 0.74, code: "06", label: "DATASETS" },
  { at: 0.88, code: "07", label: "FAQ" },
];

export function ScrollChapterHud() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 160, damping: 28 });
  const [pct, setPct] = React.useState(0);
  const [chapter, setChapter] = React.useState(CHAPTERS[0]);

  React.useEffect(() => {
    return scrollYProgress.on("change", (v) => {
      const clamped = Math.max(0, Math.min(1, v));
      setPct(Math.round(clamped * 100));
      let active = CHAPTERS[0];
      for (const ch of CHAPTERS) {
        if (clamped >= ch.at) active = ch;
      }
      setChapter(active);
    });
  }, [scrollYProgress]);

  const radius = 14;
  const circ = 2 * Math.PI * radius;

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: pct > 2 ? 1 : 0, y: pct > 2 ? 0 : 12 }}
      transition={{ duration: 0.28 }}
      className="pointer-events-none hidden sm:flex fixed bottom-5 right-5 z-30 items-center gap-2.5 rounded-full px-3 py-1.5 backdrop-blur-md border shadow-xl"
      style={{
        backgroundColor: "color-mix(in srgb, var(--bg-card) 86%, transparent)",
        borderColor: "color-mix(in srgb, var(--accent-primary) 30%, transparent)",
      }}
    >
      <div className="relative flex h-9 w-9 items-center justify-center">
        <svg className="h-9 w-9 -rotate-90" viewBox="0 0 36 36">
          <circle
            cx="18"
            cy="18"
            r={radius}
            fill="none"
            stroke="color-mix(in srgb, var(--text-primary) 12%, transparent)"
            strokeWidth="2.5"
          />
          <motion.circle
            cx="18"
            cy="18"
            r={radius}
            fill="none"
            stroke="var(--accent-secondary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            style={{
              pathLength: smooth,
              strokeDasharray: `${circ} ${circ}`,
            }}
          />
        </svg>
        <span className="absolute font-mono text-[9px] font-bold">
          {pct}%
        </span>
      </div>
      <div className="leading-none pr-1">
        <p className="font-mono text-[9px] uppercase tracking-wider" style={{ color: "var(--accent-primary)" }}>
          {chapter.code} · {chapter.label}
        </p>
        <p className="text-[10px] mt-0.5" style={{ color: "var(--text-muted)" }}>
          QueryQuest Tour
        </p>
      </div>
    </motion.div>
  );
}

/**
 * 8. Self-Drawing SVG Data-Flow Connector Curve between Sections
 */
export function ScrollDrawDivider({ flip = false }: { flip?: boolean }) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end center"],
  });
  const pathLen = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26 });

  return (
    <div ref={ref} aria-hidden="true" className="relative z-10 max-w-5xl mx-auto px-6 py-2 pointer-events-none">
      <svg
        viewBox="0 0 800 56"
        className={`w-full h-10 sm:h-12 overflow-visible ${flip ? "scale-x-[-1]" : ""}`}
      >
        <path
          d="M 10 28 C 200 4, 300 52, 420 28 C 560 4, 660 52, 790 28"
          fill="none"
          stroke="color-mix(in srgb, var(--text-primary) 10%, transparent)"
          strokeWidth="2"
          strokeDasharray="6 6"
        />
        <motion.path
          d="M 10 28 C 200 4, 300 52, 420 28 C 560 4, 660 52, 790 28"
          fill="none"
          stroke="url(#qq-scroll-curve)"
          strokeWidth="3"
          strokeLinecap="round"
          style={{ pathLength: pathLen }}
        />
        <defs>
          <linearGradient id="qq-scroll-curve" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--accent-primary)" />
            <stop offset="55%" stopColor="var(--accent-secondary)" />
            <stop offset="100%" stopColor="#22C55E" />
          </linearGradient>
        </defs>
      </svg>
      <motion.div
        style={{
          scaleX,
          transformOrigin: "center",
          background:
            "linear-gradient(90deg, transparent, var(--accent-primary), var(--accent-secondary), transparent)",
        }}
        className="h-px w-full opacity-55"
      />
    </div>
  );
}

/**
 * 9. Multi-Depth Parallax Floating SQL Micro-Chips
 */
const DEPTH_BADGES = [
  { label: "PG 19", top: "22%", left: "2.5%", speed: -90, color: "var(--accent-secondary)" },
  { label: "MySQL 8", top: "48%", left: "1.8%", speed: 120, color: "var(--accent-primary)" },
  { label: "JOIN", top: "72%", left: "3%", speed: -110, color: "#34D399" },
  { label: "OVER()", top: "30%", right: "2.2%", speed: 110, color: "#F472B6" },
  { label: "INDEX", top: "62%", right: "2.6%", speed: -95, color: "#FBBF24" },
];

function ParallaxChip({
  label,
  top,
  left,
  right,
  speed,
  color,
}: (typeof DEPTH_BADGES)[number]) {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const y = useTransform(smooth, [0, 1], [0, speed]);
  const rotate = useTransform(smooth, [0, 1], [-4, 6]);

  return (
    <motion.span
      style={{
        top,
        left,
        right,
        y,
        rotate,
        borderColor: `color-mix(in srgb, ${color} 40%, transparent)`,
        backgroundColor: "color-mix(in srgb, var(--bg-card) 72%, transparent)",
        color,
      }}
      className="fixed z-0 rounded-lg border px-2.5 py-1 font-mono text-[10px] font-bold tracking-wider backdrop-blur-sm opacity-45 will-change-transform"
    >
      {label}
    </motion.span>
  );
}

export function ScrollFloatingDepthChips() {
  return (
    <div aria-hidden="true" className="pointer-events-none hidden 2xl:block">
      {DEPTH_BADGES.map((b) => (
        <ParallaxChip key={b.label} {...b} />
      ))}
    </div>
  );
}
