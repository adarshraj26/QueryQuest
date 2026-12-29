"use client";

import * as React from "react";
import { motion, useInView } from "framer-motion";

const FLOATING_CHIPS = [
  { text: "SELECT *", top: "14%", left: "6%", delay: 0, duration: 13 },
  { text: "INNER JOIN", top: "24%", left: "86%", delay: 1.5, duration: 16 },
  { text: "OVER (PARTITION BY)", top: "64%", left: "82%", delay: 0.8, duration: 18 },
  { text: "GROUP BY", top: "78%", left: "10%", delay: 2.2, duration: 15 },
];

export function AmbientMotionBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Drifting Primary Violet / Accent Orb */}
      <motion.div
        animate={{
          x: [0, 36, -20, 0],
          y: [0, -28, 22, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-28 -left-24 h-[380px] w-[380px] rounded-full blur-2xl opacity-15 transform-gpu will-change-transform"
        style={{ background: "var(--accent-primary)" }}
      />

      {/* Drifting Secondary Cyan Orb */}
      <motion.div
        animate={{
          x: [0, -34, 24, 0],
          y: [0, 26, -22, 0],
          scale: [1, 0.95, 1.1, 1],
        }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 -right-28 h-[340px] w-[340px] rounded-full blur-2xl opacity-12 transform-gpu will-change-transform"
        style={{ background: "var(--accent-secondary)" }}
      />

      {/* Subtle Bottom Accent Orb */}
      <motion.div
        animate={{
          x: [0, 24, -18, 0],
          y: [0, -20, 14, 0],
        }}
        transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
        className="hidden md:block absolute -bottom-32 left-1/3 h-[280px] w-[280px] rounded-full blur-2xl opacity-10 transform-gpu will-change-transform"
        style={{ background: "var(--accent-primary)" }}
      />

      {/* Subtle Floating SQL Syntax Sparks */}
      {FLOATING_CHIPS.map((chip) => (
        <motion.span
          key={chip.text}
          initial={{ opacity: 0 }}
          animate={{
            opacity: [0.06, 0.14, 0.06],
            y: [0, -14, 0],
            x: [0, 8, 0],
          }}
          transition={{
            duration: chip.duration,
            delay: chip.delay,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ top: chip.top, left: chip.left }}
          className="hidden lg:inline-block absolute rounded-md border border-white/[0.08] px-2 py-0.5 font-mono text-[10px] text-[#9AA4B8] select-none"
        >
          {chip.text}
        </motion.span>
      ))}
    </div>
  );
}

export function PageTransition({
  children,
  routeKey,
  className = "",
}: {
  children: React.ReactNode;
  routeKey?: string;
  className?: string;
}) {
  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionReveal({
  children,
  delay = 0,
  y = 22,
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y, scale: 0.975 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.48, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionStaggerGrid({
  children,
  className = "",
  stagger = 0.055,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.06 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function MotionItem({
  children,
  className = "",
  hoverLift = true,
}: {
  children: React.ReactNode;
  className?: string;
  hoverLift?: boolean;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 14, scale: 0.985 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      whileHover={hoverLift ? { y: -3, transition: { duration: 0.18 } } : undefined}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AnimatedCounter({
  value,
  suffix = "",
  prefix = "",
}: {
  value: number;
  suffix?: string;
  prefix?: string;
}) {
  const ref = React.useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = React.useState(0);

  React.useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const duration = 700;
    const start = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

const PIPELINE_NODES = [
  { label: "FROM", color: "#38BDF8", sub: "Load rows" },
  { label: "JOIN", color: "#A78BFA", sub: "Match keys" },
  { label: "WHERE", color: "#FB923C", sub: "Filter rows" },
  { label: "GROUP BY", color: "#FBBF24", sub: "Aggregate" },
  { label: "SELECT", color: "#34D399", sub: "Project output" },
];

export function HeroPipelineMotion() {
  const [activeNode, setActiveNode] = React.useState(0);

  React.useEffect(() => {
    const id = setInterval(() => {
      setActiveNode((n) => (n + 1) % PIPELINE_NODES.length);
    }, 1400);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-[#151A24]/90 p-4 backdrop-blur-md space-y-3">
      <div className="flex items-center justify-between text-[11px]">
        <span className="font-mono uppercase tracking-wider text-[#9AA4B8]">
          Live Execution Engine Flow
        </span>
        <span className="inline-flex items-center gap-1.5 font-mono text-[#67E8F9]">
          <motion.span
            animate={{ opacity: [0.4, 1, 0.4], scale: [0.9, 1.2, 0.9] }}
            transition={{ duration: 1.4, repeat: Infinity }}
            className="h-2 w-2 rounded-full bg-[#22D3EE]"
          />
          {PIPELINE_NODES[activeNode].label}
        </span>
      </div>

      <div className="relative grid grid-cols-5 gap-2">
        {PIPELINE_NODES.map((node, idx) => {
          const isCurrent = idx === activeNode;
          return (
            <motion.div
              key={node.label}
              animate={{
                y: isCurrent ? -4 : 0,
                scale: isCurrent ? 1.04 : 1,
                borderColor: isCurrent ? node.color : "rgba(255,255,255,0.08)",
              }}
              transition={{ duration: 0.25 }}
              className="relative rounded-xl border bg-[#0D1117] px-2 py-2.5 text-center"
            >
              {isCurrent && (
                <motion.div
                  layoutId="hero-pipeline-glow"
                  className="pointer-events-none absolute inset-0 rounded-xl opacity-15"
                  style={{ backgroundColor: node.color }}
                />
              )}
              <p
                className="font-mono text-[11px] font-bold"
                style={{ color: isCurrent ? node.color : "#CBD5E1" }}
              >
                {node.label}
              </p>
              <p className="text-[10px] text-[#687389] mt-0.5 truncate">
                {node.sub}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
