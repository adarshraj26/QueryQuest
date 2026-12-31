"use client";

import * as React from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDown, Check, GitMerge, Layers, ScanLine, X } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================================
 * #1 — Shattered Tables → Clean JOIN Fly-In
 * Matching rows physically fly from Customers (left) & Orders (right) into a
 * unified INNER JOIN result card; unmatched customer stays with ghost NULL pill.
 * ========================================================================== */
const JOIN_LEFT = [
  { id: "c1", name: "Maya Chen", key: "id: 1", matched: true, orderAmt: "$420" },
  { id: "c2", name: "Devon Patel", key: "id: 2", matched: true, orderAmt: "$890" },
  { id: "c3", name: "Elena Rossi", key: "id: 3", matched: false, orderAmt: "NULL" },
];

export function JoinFlyInShowcase() {
  const sectionRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top 68%",
          end: "bottom 72%",
          scrub: 0.7,
        },
      });

      tl.fromTo(
        ".jz-left-match",
        { x: -120, y: -32, rotation: -6, opacity: 0.5 },
        { x: 0, y: 0, rotation: 0, opacity: 1, stagger: 0.12, ease: "power2.out" },
        0
      )
        .fromTo(
          ".jz-right-match",
          { x: 120, y: -32, rotation: 6, opacity: 0.5 },
          { x: 0, y: 0, rotation: 0, opacity: 1, stagger: 0.12, ease: "power2.out" },
          0
        )
        .fromTo(
          ".jz-weld",
          { scale: 0, opacity: 0 },
          { scale: 1, opacity: 1, stagger: 0.12, ease: "back.out(2)" },
          0.35
        )
        .fromTo(
          ".jz-null-ghost",
          { x: -60, opacity: 0.2 },
          { x: 0, opacity: 0.6, ease: "power2.out" },
          0.4
        );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="gz-section-band space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2 max-w-xl">
          <span className="gz-eyebrow">
            <GitMerge className="h-3.5 w-3.5 text-[#ff5512]" />
            Scroll Choreography · JOIN
          </span>
          <h2
            className="text-3xl sm:text-4xl font-medium tracking-[-0.025em]"
            style={{ color: "var(--gz-ink)" }}
          >
            Watch scattered tables snap into one JOIN
          </h2>
        </div>
        <span className="font-mono text-xs" style={{ color: "var(--gz-ink-soft)" }}>
          Scroll to weld matching keys
        </span>
      </div>

      <div
        data-dark-panel="true"
        className="rounded-[32px] border border-white/10 p-6 sm:p-10 space-y-6 overflow-hidden"
        style={{ background: "var(--gz-panel)", boxShadow: "var(--gz-panel-shadow)" }}
      >
        <div className="grid grid-cols-2 gap-4 text-[11px] font-mono uppercase tracking-wider text-slate-400">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-[#2b59ff]" />
            customers (left table)
          </div>
          <div className="flex items-center justify-end gap-2">
            orders (right table)
            <span className="h-2 w-2 rounded-full bg-[#ff5512]" />
          </div>
        </div>

        <div className="space-y-3">
          {JOIN_LEFT.map((row) =>
            row.matched ? (
              <div
                key={row.id}
                className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3"
              >
                <div className="jz-left-match rounded-2xl border border-[#2b59ff]/40 bg-[#2b59ff]/15 px-4 py-3 flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-white truncate">{row.name}</span>
                  <span className="font-mono text-[11px] text-sky-300 shrink-0">{row.key}</span>
                </div>

                <span className="jz-weld flex h-8 w-8 items-center justify-center rounded-full bg-[#ff5512] text-white shadow-lg shadow-[#ff5512]/40 shrink-0">
                  <Check className="h-4 w-4" />
                </span>

                <div className="jz-right-match rounded-2xl border border-[#ff5512]/40 bg-[#ff5512]/15 px-4 py-3 flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-orange-300 shrink-0">cust_{row.key}</span>
                  <span className="text-sm font-semibold text-white tabular-nums">{row.orderAmt}</span>
                </div>
              </div>
            ) : (
              <div
                key={row.id}
                className="jz-null-ghost grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-3"
              >
                <div className="rounded-2xl border border-dashed border-white/20 bg-white/[0.03] px-4 py-3 flex items-center justify-between gap-2">
                  <span className="text-sm text-slate-400 truncate">{row.name}</span>
                  <span className="font-mono text-[11px] text-slate-500">{row.key}</span>
                </div>
                <span className="font-mono text-[10px] text-slate-500 px-1.5">DROP</span>
                <div className="rounded-2xl border border-dashed border-white/15 bg-transparent px-4 py-3 flex items-center justify-center">
                  <span className="font-mono text-[11px] text-slate-500">NO MATCH (NULL)</span>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </section>
  );
}

/* ============================================================================
 * #2 — Scattered Rows → GROUP BY Bucket Drop
 * 6 loose employee chips drop down into 3 labeled dark buckets on scroll.
 * ========================================================================== */
const GROUP_BUCKETS = [
  {
    name: "Engineering",
    avg: "AVG $157k",
    count: "2 rows",
    color: "#2b59ff",
    items: [
      { label: "Maya · $168k", dx: -70, rot: -14 },
      { label: "Elena · $146k", dx: 45, rot: 12 },
    ],
  },
  {
    name: "Product",
    avg: "AVG $138k",
    count: "2 rows",
    color: "#ff5512",
    items: [
      { label: "Devon · $152k", dx: -40, rot: 10 },
      { label: "Liam · $124k", dx: 55, rot: -11 },
    ],
  },
  {
    name: "Data",
    avg: "AVG $132k",
    count: "2 rows",
    color: "#10b981",
    items: [
      { label: "Noah · $139k", dx: -50, rot: -9 },
      { label: "Zoe · $125k", dx: 60, rot: 15 },
    ],
  },
];

export function GroupByDropShowcase() {
  const sectionRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const chips = el.querySelectorAll<HTMLElement>(".gb-chip");
      chips.forEach((chip, i) => {
        const dx = Number(chip.dataset.dx || 0);
        const rot = Number(chip.dataset.rot || 0);
        gsap.fromTo(
          chip,
          { x: dx, y: -96 - (i % 2) * 28, rotation: rot, opacity: 0.35 },
          {
            x: 0,
            y: 0,
            rotation: 0,
            opacity: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 72%",
              end: "center 55%",
              scrub: 0.65,
            },
          }
        );
      });

      gsap.fromTo(
        ".gb-summary-pill",
        { scale: 0.8, opacity: 0 },
        {
          scale: 1,
          opacity: 1,
          stagger: 0.08,
          ease: "back.out(1.7)",
          scrollTrigger: {
            trigger: el,
            start: "center 78%",
            end: "center 52%",
            scrub: 0.5,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="gz-section-band space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2 max-w-xl">
          <span className="gz-eyebrow">
            <ArrowDown className="h-3.5 w-3.5 text-[#ff5512]" />
            Scroll Choreography · GROUP BY
          </span>
          <h2
            className="text-3xl sm:text-4xl font-medium tracking-[-0.025em]"
            style={{ color: "var(--gz-ink)" }}
          >
            Rows fall cleanly into aggregate buckets
          </h2>
        </div>
        <span className="font-mono text-xs" style={{ color: "var(--gz-ink-soft)" }}>
          GROUP BY dept → COUNT &amp; AVG
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-3 pt-16">
        {GROUP_BUCKETS.map((b) => (
          <div
            key={b.name}
            data-dark-panel="true"
            className="rounded-[28px] border border-white/10 p-5 space-y-3"
            style={{ background: "var(--gz-panel)", boxShadow: "var(--gz-panel-shadow)" }}
          >
            <div className="flex items-center justify-between">
              <span className="text-base font-medium text-white">{b.name}</span>
              <span
                className="gb-summary-pill rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-white"
                style={{ backgroundColor: b.color }}
              >
                {b.avg}
              </span>
            </div>

            <div className="space-y-2">
              {b.items.map((it) => (
                <div
                  key={it.label}
                  data-dx={it.dx}
                  data-rot={it.rot}
                  className="gb-chip rounded-2xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 font-mono text-xs text-slate-200 flex items-center justify-between"
                >
                  <span>{it.label}</span>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: b.color }}
                  />
                </div>
              ))}
            </div>

            <div className="pt-1 font-mono text-[10.5px] text-slate-400 tabular-nums">
              {b.count} compressed
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ============================================================================
 * #3 — SQL Query → Exploded Logical Execution Deck
 * Clauses start in written order and reorder on scroll into true engine order!
 * ========================================================================== */
const EXECUTION_CLAUSES = [
  { step: "01", clause: "FROM", code: "employees e", writtenPos: 2, note: "Load source table" },
  { step: "02", clause: "JOIN", code: "departments d ON e.dept_id = d.id", writtenPos: 3, note: "Match related keys" },
  { step: "03", clause: "WHERE", code: "e.active = true", writtenPos: 4, note: "Filter raw rows" },
  { step: "04", clause: "GROUP BY", code: "d.name", writtenPos: 5, note: "Fold into buckets" },
  { step: "05", clause: "SELECT", code: "d.name, AVG(e.salary) AS avg_sal", writtenPos: 1, note: "Project output columns" },
  { step: "06", clause: "ORDER BY", code: "avg_sal DESC", writtenPos: 6, note: "Sort final rows" },
];

export function LogicalOrderExplodeShowcase() {
  const sectionRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const cards = el.querySelectorAll<HTMLElement>(".le-clause");
      cards.forEach((card, i) => {
        // Start slightly shifted to hint at written vs execution shuffle
        const startY = i === 4 ? -120 : i < 4 ? 22 : 0;
        const startRot = i === 4 ? -3 : i % 2 === 0 ? 1.8 : -1.8;
        gsap.fromTo(
          card,
          { y: startY, rotation: startRot, scale: 0.96, opacity: 0.55 },
          {
            y: 0,
            rotation: 0,
            scale: 1,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 72%",
              end: "center 48%",
              scrub: 0.65,
            },
          }
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="gz-section-band space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <span className="gz-eyebrow">
            <Layers className="h-3.5 w-3.5 text-[#ff5512]" />
            Scroll Choreography · Execution Order
          </span>
          <h2
            className="text-3xl sm:text-4xl font-medium tracking-[-0.025em]"
            style={{ color: "var(--gz-ink)" }}
          >
            See the order SQL actually executes
          </h2>
          <p className="text-sm" style={{ color: "var(--gz-ink-2)" }}>
            You write <code>SELECT</code> first — the engine runs it fifth. Scroll to watch every clause snap into true execution order.
          </p>
        </div>
      </div>

      <div
        data-dark-panel="true"
        className="rounded-[32px] border border-white/10 p-5 sm:p-8 space-y-2.5 overflow-hidden"
        style={{ background: "var(--gz-panel)", boxShadow: "var(--gz-panel-shadow)" }}
      >
        {EXECUTION_CLAUSES.map((c) => (
          <div
            key={c.clause}
            className="le-clause flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3.5"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#ff5512] font-mono text-xs font-bold text-white tabular-nums">
                {c.step}
              </span>
              <div className="min-w-0 font-mono text-xs sm:text-sm truncate">
                <span className="font-bold text-orange-300 mr-2">{c.clause}</span>
                <span className="text-slate-200">{c.code}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span className="hidden md:inline text-xs text-slate-400">{c.note}</span>
              <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] text-slate-400 tabular-nums">
                Written #{c.writtenPos}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ============================================================================
 * #6 — WHERE Laser Sweep & Collapse
 * An orange #ff5512 vertical beam sweeps across 6 rows on scroll;
 * failing rows tilt & fade out while matching rows stay bright and sharp.
 * ========================================================================== */
const WHERE_ROWS = [
  { id: 1, name: "Order #401", status: "completed", total: "$420", pass: true },
  { id: 2, name: "Order #402", status: "cancelled", total: "$180", pass: false },
  { id: 3, name: "Order #403", status: "completed", total: "$960", pass: true },
  { id: 4, name: "Order #404", status: "refunded", total: "$215", pass: false },
  { id: 5, name: "Order #405", status: "completed", total: "$710", pass: true },
  { id: 6, name: "Order #406", status: "pending", total: "$130", pass: false },
];

export function WhereLaserSweepShowcase() {
  const sectionRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top 72%",
          end: "bottom 65%",
          scrub: 0.6,
        },
      });

      tl.fromTo(
        ".wl-beam",
        { left: "0%" },
        { left: "100%", ease: "none" },
        0
      ).to(
        ".wl-fail",
        {
          x: 42,
          rotation: 3,
          opacity: 0.22,
          scale: 0.94,
          stagger: 0.14,
          ease: "power2.out",
        },
        0.15
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="gz-section-band space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2 max-w-xl">
          <span className="gz-eyebrow">
            <ScanLine className="h-3.5 w-3.5 text-[#ff5512]" />
            Scroll Choreography · WHERE
          </span>
          <h2
            className="text-3xl sm:text-4xl font-medium tracking-[-0.025em]"
            style={{ color: "var(--gz-ink)" }}
          >
            Sweep the laser to filter live rows
          </h2>
        </div>
        <code
          className="rounded-full px-3.5 py-1.5 text-xs font-mono"
          style={{ background: "var(--gz-surface-muted)", color: "var(--gz-ink)" }}
        >
          WHERE status = &apos;completed&apos;
        </code>
      </div>

      <div
        data-dark-panel="true"
        className="relative overflow-hidden rounded-[32px] border border-white/10 p-6 sm:p-8"
        style={{ background: "var(--gz-panel)", boxShadow: "var(--gz-panel-shadow)" }}
      >
        {/* Sweeping orange laser playhead beam */}
        <div
          aria-hidden="true"
          className="wl-beam pointer-events-none absolute top-0 bottom-0 w-[3px] bg-[#ff5512] shadow-[0_0_22px_rgba(255,85,18,0.85)] z-20"
          style={{ left: "0%" }}
        />

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 relative z-10">
          {WHERE_ROWS.map((r) => (
            <div
              key={r.id}
              className={`rounded-2xl border px-4 py-3.5 flex items-center justify-between gap-2 ${
                r.pass
                  ? "border-emerald-400/35 bg-emerald-500/12"
                  : "wl-fail border-white/10 bg-white/[0.04]"
              }`}
            >
              <div className="space-y-0.5">
                <p className="text-sm font-medium text-white">{r.name}</p>
                <p className="font-mono text-[11px] text-slate-400">
                  {r.status} · {r.total}
                </p>
              </div>
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full shrink-0 ${
                  r.pass ? "bg-emerald-500 text-white" : "bg-white/10 text-slate-400"
                }`}
              >
                {r.pass ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
