"use client";

import * as React from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  Award,
  Database,
  Flame,
  Network,
  ShieldCheck,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* ============================================================================
 * #4 — Matte Stacked Card Deck → Fan-Out Grid (No gloss / clean editorial!)
 * Six cards start stacked neatly in the center and deal outward on scroll.
 * ========================================================================== */
interface FormatItem {
  code: string;
  title: string;
  desc: string;
}

export function MatteStackedDeckGrid({ formats }: { formats: FormatItem[] }) {
  const sectionRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const cards = el.querySelectorAll<HTMLElement>(".md-deal-card");
      cards.forEach((card, i) => {
        const colOffset = (i % 3) - 1; // -1, 0, 1
        const rowOffset = i < 3 ? 1 : -1;
        gsap.fromTo(
          card,
          {
            x: -colOffset * 110,
            y: rowOffset * 68,
            rotation: colOffset * -7,
            scale: 0.9,
            opacity: 0.65,
          },
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 1,
            opacity: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 78%",
              end: "center 52%",
              scrub: 0.65,
            },
          }
        );
      });
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="gz-section-band space-y-8 overflow-hidden">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2.5 max-w-xl">
          <span className="gz-eyebrow">Practice Modes</span>
          <h2
            className="text-3xl sm:text-4xl font-medium tracking-[-0.025em]"
            style={{ color: "var(--gz-ink)" }}
          >
            Six ways to build real SQL fluency
          </h2>
        </div>
        <Link href="/challenges" className="gz-hero-cta-secondary h-11 px-5 text-sm">
          Browse All Challenges
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {formats.map((item) => (
          <Link
            key={item.code}
            href="/challenges"
            className="md-deal-card rounded-[24px] p-6 space-y-3 border transition-colors hover:border-[#ff5512]/50"
            style={{
              background: "var(--gz-surface)",
              borderColor: "var(--gz-border)",
            }}
          >
            <span
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-sm font-semibold"
              style={{
                background: "var(--gz-chip-bg)",
                color: "var(--gz-chip-fg)",
              }}
            >
              {item.code}
            </span>
            <h3
              className="text-lg font-medium tracking-tight"
              style={{ color: "var(--gz-ink)" }}
            >
              {item.title}
            </h3>
            <p
              className="text-sm leading-relaxed"
              style={{ color: "var(--gz-ink-2)" }}
            >
              {item.desc}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ============================================================================
 * #7 — Floating Schema Nodes → Live ER Diagram Docking
 * 4 table chips spread from center into a dark canvas as FK lines draw in.
 * ========================================================================== */
const ER_NODES = [
  { id: "users", label: "users", fields: "PK id · email", pos: "left-6 top-6", dx: 120, dy: 55 },
  { id: "orders", label: "orders", fields: "PK id · FK user_id", pos: "right-6 top-6", dx: -120, dy: 55 },
  { id: "items", label: "order_items", fields: "FK order_id · qty", pos: "left-6 bottom-6", dx: 120, dy: -55 },
  { id: "payments", label: "payments", fields: "FK order_id · total", pos: "right-6 bottom-6", dx: -120, dy: -55 },
];

export function SchemaErDockShowcase() {
  const sectionRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const nodes = el.querySelectorAll<HTMLElement>(".er-dock-node");
      nodes.forEach((node) => {
        const dx = Number(node.dataset.dx || 0);
        const dy = Number(node.dataset.dy || 0);
        gsap.fromTo(
          node,
          { x: dx, y: dy, scale: 0.85, opacity: 0.5 },
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: el,
              start: "top 72%",
              end: "center 52%",
              scrub: 0.65,
            },
          }
        );
      });

      gsap.fromTo(
        ".er-fk-line",
        { strokeDashoffset: 400, opacity: 0.2 },
        {
          strokeDashoffset: 0,
          opacity: 1,
          ease: "power2.out",
          scrollTrigger: {
            trigger: el,
            start: "top 64%",
            end: "center 48%",
            scrub: 0.6,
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
            <Network className="h-3.5 w-3.5 text-[#ff5512]" />
            Scroll Choreography · ER Diagram
          </span>
          <h2
            className="text-3xl sm:text-4xl font-medium tracking-[-0.025em]"
            style={{ color: "var(--gz-ink)" }}
          >
            Tables dock into live foreign-key graphs
          </h2>
        </div>
        <Link href="/playground" className="gz-hero-cta-secondary h-11 px-5 text-sm">
          Open ER Canvas
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div
        data-dark-panel="true"
        className="relative h-[280px] sm:h-[310px] rounded-[32px] border border-white/10 overflow-hidden"
        style={{ background: "var(--gz-panel)", boxShadow: "var(--gz-panel-shadow)" }}
      >
        {/* Subtle grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
            backgroundSize: "36px 36px",
          }}
        />

        {/* Animated SVG Connector Lines */}
        <svg
          viewBox="0 0 800 300"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <path
            className="er-fk-line"
            d="M210,72 L590,72"
            fill="none"
            stroke="#2b59ff"
            strokeWidth="2.5"
            strokeDasharray="400"
            strokeDashoffset="0"
          />
          <path
            className="er-fk-line"
            d="M590,96 C460,150 340,150 210,224"
            fill="none"
            stroke="#ff5512"
            strokeWidth="2.5"
            strokeDasharray="400"
            strokeDashoffset="0"
          />
          <path
            className="er-fk-line"
            d="M640,96 L640,210"
            fill="none"
            stroke="#10b981"
            strokeWidth="2.5"
            strokeDasharray="400"
            strokeDashoffset="0"
          />
        </svg>

        {ER_NODES.map((n) => (
          <div
            key={n.id}
            data-dx={n.dx}
            data-dy={n.dy}
            className={`er-dock-node absolute ${n.pos} w-[150px] sm:w-[200px] rounded-2xl border border-white/15 bg-[#151a24] p-3.5 sm:p-4 shadow-xl`}
          >
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-white">
              <Database className="h-3.5 w-3.5 text-[#ff5512]" />
              {n.label}
            </div>
            <p className="font-mono text-[10.5px] text-slate-400 mt-1.5">{n.fields}</p>
          </div>
        ))}

        {/* Center 1:N badge */}
        <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-[#12151b] px-3 py-1 font-mono text-[10.5px] font-bold text-[#ff5512]">
          1 : N FK
        </span>
      </div>
    </section>
  );
}

/* ============================================================================
 * #8 — Floating XP Shards → Verified Credential Seal Assemble
 * Six orbiting skill shards converge inward to lock onto the Level seal!
 * ========================================================================== */
const SHARDS = [
  { label: "SELECT", x: -175, y: -74, rot: -14, color: "#2b59ff" },
  { label: "JOIN", x: 175, y: -74, rot: 12, color: "#ff5512" },
  { label: "7d Streak", x: -215, y: 12, rot: 9, color: "#f59e0b" },
  { label: "100 XP", x: 215, y: 12, rot: -10, color: "#10b981" },
  { label: "PostgreSQL", x: -155, y: 88, rot: -8, color: "#38bdf8" },
  { label: "MySQL 8.0", x: 155, y: 88, rot: 10, color: "#f43f5e" },
];

export function CredentialSealAssembleShowcase() {
  const sectionRef = React.useRef<HTMLElement>(null);

  React.useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const shards = el.querySelectorAll<HTMLElement>(".xp-shard");
      shards.forEach((shard) => {
        const dx = Number(shard.dataset.x || 0);
        const dy = Number(shard.dataset.y || 0);
        const rot = Number(shard.dataset.rot || 0);
        gsap.fromTo(
          shard,
          { x: dx, y: dy, rotation: rot, scale: 1.05, opacity: 0.75 },
          {
            x: 0,
            y: 0,
            rotation: 0,
            scale: 0.4,
            opacity: 0,
            ease: "power2.in",
            scrollTrigger: {
              trigger: el,
              start: "top 72%",
              end: "center 48%",
              scrub: 0.65,
            },
          }
        );
      });

      gsap.fromTo(
        ".xp-seal-core",
        { scale: 0.88 },
        {
          scale: 1.04,
          ease: "back.out(1.8)",
          scrollTrigger: {
            trigger: el,
            start: "top 65%",
            end: "center 45%",
            scrub: 0.65,
          },
        }
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="gz-section-band">
      <div
        data-dark-panel="true"
        className="relative overflow-hidden rounded-[36px] border border-white/10 p-8 sm:p-14 text-center space-y-6"
        style={{ background: "var(--gz-panel)", boxShadow: "var(--gz-panel-shadow)" }}
      >
        <div className="space-y-2 max-w-xl mx-auto relative z-20">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-medium text-orange-300">
            <Award className="h-3.5 w-3.5" />
            Scroll Choreography · Milestones
          </span>
          <h2 className="text-3xl sm:text-4xl font-medium tracking-[-0.025em] text-white">
            Every solved query powers your seal
          </h2>
        </div>

        {/* Center Seal Assembly Stage */}
        <div className="relative h-[220px] flex items-center justify-center">
          {SHARDS.map((s) => (
            <span
              key={s.label}
              data-x={s.x}
              data-y={s.y}
              data-rot={s.rot}
              className="xp-shard absolute z-10 inline-flex items-center gap-1.5 rounded-2xl px-3.5 py-2 font-mono text-xs font-bold text-white shadow-lg"
              style={{ backgroundColor: s.color }}
            >
              {s.label === "7d Streak" && <Flame className="h-3.5 w-3.5" />}
              {s.label}
            </span>
          ))}

          <div
            className="xp-seal-core relative z-20 flex h-36 w-36 items-center justify-center rounded-full p-[4px]"
            style={{
              background: "conic-gradient(from 45deg, #2b59ff, #ff5512, #ff8b42, #2b59ff)",
            }}
          >
            <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-[#10131b]">
              <ShieldCheck className="h-6 w-6 text-[#ff5512] mb-1" />
              <span className="font-mono text-[10px] font-bold tracking-[0.18em] text-slate-400">
                VERIFIED
              </span>
              <span className="text-lg font-semibold text-white tracking-tight">
                SQL Rank
              </span>
            </div>
          </div>
        </div>

        <Link
          href="/progress"
          className="relative z-20 inline-flex h-11 items-center gap-2 rounded-xl bg-[#ff5512] px-6 text-sm font-medium text-white hover:bg-[#ff6a2f] transition-transform hover:scale-105 keep-white"
        >
          View Your Credential
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
