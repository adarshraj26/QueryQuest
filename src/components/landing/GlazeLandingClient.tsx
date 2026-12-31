"use client";

import * as React from "react";
import Link from "next/link";
import gsap from "gsap";
import {
  ArrowRight,
  ChevronDown,
  Database,
  Moon,
  Search,
  Sun,
  Terminal,
} from "lucide-react";
import { GlazeKeychain } from "@/components/landing/GlazeKeychain";
import { GlazeTimelineStatement } from "@/components/landing/GlazeTimelineStatement";
import {
  CredentialFanShowcase,
  GlazeClosingCta,
  InteractivePlaygroundPreview,
  SqlMetroPeek,
  Top100CommandBento,
} from "@/components/landing/GlazeExtraSections";
import {
  GroupByDropShowcase,
  JoinFlyInShowcase,
  LogicalOrderExplodeShowcase,
  WhereLaserSweepShowcase,
} from "@/components/landing/GlazeScrollChoreographyA";
import {
  CredentialSealAssembleShowcase,
  MatteStackedDeckGrid,
  SchemaErDockShowcase,
} from "@/components/landing/GlazeScrollChoreographyB";
import { useTheme } from "@/components/theme/ThemeProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import "./glaze-landing.css";

interface QuestionFormat {
  code: string;
  title: string;
  desc: string;
}

interface DatasetItem {
  name: string;
  tables: string;
  focus: string;
}

interface FaqItem {
  q: string;
  a: string;
}

interface GlazeLandingClientProps {
  isSignedIn: boolean;
  questionFormats: QuestionFormat[];
  datasets: DatasetItem[];
  faqs: FaqItem[];
}

const TICKER_ITEMS = [
  { text: "POSTGRES", cls: "gz-wm-archivo" },
  { text: "MYSQL 8.0", cls: "gz-wm-unbounded" },
  { text: "PGLITE", cls: "gz-wm-syncopate" },
  { text: "WINDOW()", cls: "gz-wm-michroma" },
  { text: "EXPLAIN", cls: "gz-wm-wide" },
  { text: "Joins&Keys", cls: "gz-wm-tight" },
  { text: "CTE LABS", cls: "gz-wm-unbounded" },
  { text: "INDEXES", cls: "gz-wm-archivo" },
];

const LOADER_SESSION_KEY = "queryquest_glaze_loader_seen_v1";

export function GlazeLandingClient({
  isSignedIn,
  questionFormats,
  datasets,
  faqs,
}: GlazeLandingClientProps) {
  const { colorMode, toggleColorMode } = useTheme();
  const [compactHeader, setCompactHeader] = React.useState(false);
  const [openFaq, setOpenFaq] = React.useState<number | null>(0);
  const [loaderDone, setLoaderDone] = React.useState(false);
  const [heroStarted, setHeroStarted] = React.useState(false);

  const loaderRef = React.useRef<HTMLDivElement>(null);
  const loaderTextRef = React.useRef<HTMLSpanElement>(null);
  const headlineRef = React.useRef<HTMLHeadingElement>(null);
  const subRef = React.useRef<HTMLParagraphElement>(null);
  const actionsRef = React.useRef<HTMLDivElement>(null);
  const pillLeftRef = React.useRef<HTMLDivElement>(null);
  const pillRightRef = React.useRef<HTMLDivElement>(null);

  const tickerSectionRef = React.useRef<HTMLElement>(null);
  const marqueeTrackRef = React.useRef<HTMLDivElement>(null);
  const marqueeListRef = React.useRef<HTMLDivElement>(null);

  // Header compact transition past scrollY > 40
  React.useEffect(() => {
    const sync = () => setCompactHeader(window.scrollY > 40);
    window.addEventListener("scroll", sync, { passive: true });
    sync();
    return () => window.removeEventListener("scroll", sync);
  }, []);

  // Entrance loader wipe (once per session, instant on repeat visits / reduced motion)
  React.useEffect(() => {
    const reduced = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    let alreadySeen = false;
    try {
      alreadySeen = sessionStorage.getItem(LOADER_SESSION_KEY) === "1";
    } catch {
      alreadySeen = false;
    }

    const runEntrance = () => {
      requestAnimationFrame(() => setHeroStarted(true));
      if (reduced) return;
      if (headlineRef.current) {
        gsap.fromTo(
          headlineRef.current,
          { yPercent: 105 },
          { yPercent: 0, duration: 1.15, delay: 0.22, ease: "expo.out" }
        );
      }
      const rightEls = [subRef.current, actionsRef.current].filter(Boolean);
      if (rightEls.length) {
        gsap.fromTo(
          rightEls,
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.95, delay: 0.36, stagger: 0.1, ease: "expo.out" }
        );
      }
      const pills = [pillLeftRef.current, pillRightRef.current].filter(Boolean);
      if (pills.length) {
        gsap.fromTo(
          pills,
          { y: -20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, delay: 0.28, stagger: 0.08, ease: "expo.out" }
        );
      }
    };

    if (reduced || alreadySeen) {
      if (loaderRef.current) loaderRef.current.style.display = "none";
      const raf = requestAnimationFrame(() => setLoaderDone(true));
      runEntrance();
      return () => cancelAnimationFrame(raf);
    }

    try {
      sessionStorage.setItem(LOADER_SESSION_KEY, "1");
    } catch {
      // ignore storage failure
    }

    const loaderEl = loaderRef.current;
    const textEl = loaderTextRef.current;
    if (!loaderEl || !textEl) {
      const raf = requestAnimationFrame(() => setLoaderDone(true));
      runEntrance();
      return () => cancelAnimationFrame(raf);
    }

    const tl = gsap.timeline({
      onComplete: () => setLoaderDone(true),
    });

    tl.to(textEl, {
      yPercent: 0,
      duration: 0.65,
      delay: 0.12,
      ease: "expo.out",
    })
      .to(textEl, {
        yPercent: -110,
        duration: 0.5,
        delay: 0.45,
        ease: "expo.in",
      })
      .to(
        loaderEl,
        {
          clipPath: "inset(0 0 100% 0)",
          duration: 0.78,
          ease: "expo.inOut",
          onStart: runEntrance,
        },
        "-=0.14"
      );

    return () => {
      tl.kill();
    };
  }, []);

  // Drifting wordmark marquee with scroll velocity boost
  React.useEffect(() => {
    const section = tickerSectionRef.current;
    const track = marqueeTrackRef.current;
    const list = marqueeListRef.current;
    if (!section || !track || !list) return;

    const reduced = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    if (reduced) return;

    let x = 0;
    let boost = 0;
    let lastScrollY = window.scrollY;
    let visible = false;
    let lastNow = performance.now();

    const onScroll = () => {
      const cur = window.scrollY;
      boost += Math.abs(cur - lastScrollY) * 2.1;
      lastScrollY = cur;
    };

    const obs = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0 }
    );
    obs.observe(section);
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId = 0;
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
      lastNow = now;
      if (!visible || document.hidden) return;
      const w = list.offsetWidth;
      if (w <= 0) return;
      const phoneMul = window.innerWidth <= 820 ? 2.4 : 1;
      x -= (70 + boost) * dt * (window.innerWidth / 1536) * phoneMul;
      if (x <= -w) x += w;
      boost *= Math.pow(0.04, dt);
      track.style.transform = `translate3d(${x.toFixed(2)}px,0,0)`;
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div className="gz-root">
      {/* First-visit Loader Wipe */}
      {!loaderDone && (
        <div ref={loaderRef} className="gz-loader" aria-hidden="true">
          <p>
            <span ref={loaderTextRef}>Press play on fresh queries.</span>
          </p>
        </div>
      )}

      {/* Fixed Dual-Pill Header */}
      <header className={`gz-header ${compactHeader ? "is-compact" : ""}`}>
        <div ref={pillLeftRef} className="gz-pill gz-pill-left">
          <Link href="/" className="gz-logo" aria-label="QueryQuest home">
            QueryQuest<span className="gz-logo-dot" />
          </Link>

          <nav className="gz-nav" aria-label="Primary">
            <Link href="/learn">Learn</Link>
            <Link href="/playground">Playground</Link>
            <Link href="/animator">Animator</Link>
            <Link href="/challenges">Challenges</Link>
            <Link href="/mystery">Detective</Link>
            <Link href="/projects">Projects</Link>
          </nav>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className="gz-more-btn cursor-pointer" aria-label="More QueryQuest tools">
                <svg viewBox="0 0 4 16" fill="currentColor" style={{ width: "calc(4 * var(--u))", height: "calc(16 * var(--u))", minWidth: 4, minHeight: 14 }} aria-hidden="true">
                  <circle cx="2" cy="2" r="2" />
                  <circle cx="2" cy="14" r="2" />
                </svg>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-52">
              <DropdownMenuItem asChild>
                <Link href="/top-100">Top SQL 100</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/labs">14 Interactive SQL Labs</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/interview">Interview Practice</Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href="/help">Docs &amp; Cheat Sheet</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div ref={pillRightRef} className="gz-pill gz-pill-right">
          <button
            type="button"
            onClick={(e) => toggleColorMode({ x: e.clientX, y: e.clientY })}
            title={colorMode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label={colorMode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
            className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer"
          >
            {colorMode === "dark" ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-slate-700" />
            )}
          </button>

          {isSignedIn ? (
            <Link href="/dashboard" className="gz-try-chip">
              Dashboard
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <>
              <Link href="/auth/signin" className="gz-login-link">
                Login
              </Link>
              <Link href="/auth/signup" className="gz-try-chip">
                Try for free
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Section 1: Glaze Hero with Live Interactive 5-Charm SQL Keychain */}
      <section className="gz-hero">
        <GlazeKeychain started={heroStarted} />

        <div className="gz-hero-content">
          <div className="gz-headline-mask">
            <h1 ref={headlineRef} className="gz-hero-headline">
              Crafted for
              <br />
              Queries
            </h1>
          </div>

          <div className="gz-hero-right">
            <p ref={subRef} className="gz-hero-sub">
              QueryQuest, the SQL platform
              <br />
              you can build on.
            </p>
            <div ref={actionsRef} className="gz-hero-actions">
              <Link href="/learn" className="gz-hero-cta">
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/playground" className="gz-hero-cta-secondary">
                <Terminal className="h-4 w-4" />
                Playground
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Drifting Ecosystem Wordmark Ticker */}
      <section ref={tickerSectionRef} className="gz-ticker-section">
        <p className="gz-ticker-caption">
          Built on real PostgreSQL &amp; MySQL 8.0 engines for modern data learners
        </p>

        <div className="gz-marquee">
          <div ref={marqueeTrackRef} className="gz-marquee-track">
            <div ref={marqueeListRef} className="gz-marquee-list">
              {TICKER_ITEMS.map((item) => (
                <span key={item.text} className={`gz-marquee-item ${item.cls}`}>
                  {item.text}
                </span>
              ))}
            </div>
            <div className="gz-marquee-list" aria-hidden="true">
              {TICKER_ITEMS.map((item) => (
                <span key={`dup-${item.text}`} className={`gz-marquee-item ${item.cls}`}>
                  {item.text}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Dark Editor SQL Timeline -> Statement FLIP Flight */}
      <GlazeTimelineStatement />

      {/* Section 4: Key Platform Numbers Strip */}
      <section className="gz-section-band pt-2">
        <div className="gz-surface-card p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { value: "72+", label: "Interactive Lessons", sub: "9 structured modules" },
            { value: "188+", label: "Verified Challenges", sub: "Hidden test datasets" },
            { value: "14", label: "Visual SQL Labs", sub: "JOINs, NULLs, CTEs & more" },
            { value: "6 + 6", label: "Mysteries & Projects", sub: "Real analytical schemas" },
          ].map((stat) => (
            <div key={stat.label} className="space-y-1">
              <p
                className="text-3xl sm:text-4xl font-semibold tracking-tight"
                style={{ color: "var(--gz-ink)" }}
              >
                {stat.value}
              </p>
              <p className="text-sm font-medium" style={{ color: "var(--gz-ink)" }}>
                {stat.label}
              </p>
              <p className="text-xs" style={{ color: "var(--gz-ink-soft)" }}>
                {stat.sub}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* #1 — Interactive Live Playground Split Preview */}
      <InteractivePlaygroundPreview />

      {/* #3 — Scroll-Driven SQL Metro Line Peek (01 -> 09) */}
      <SqlMetroPeek />

      {/* #3 — Exploded Logical Execution Order Deck */}
      <LogicalOrderExplodeShowcase />

      {/* #1 — Shattered Tables -> Clean JOIN Fly-In */}
      <JoinFlyInShowcase />

      {/* #6 — WHERE Laser Sweep & Filter */}
      <WhereLaserSweepShowcase />

      {/* #2 — Scattered Rows -> GROUP BY Bucket Drop */}
      <GroupByDropShowcase />

      {/* #4 — Matte Stacked Card Deck -> Fan-Out Grid (6 Question Formats) */}
      <MatteStackedDeckGrid formats={questionFormats} />

      {/* #6 — Top SQL 100 Interactive Squircle Command Bento */}
      <Top100CommandBento />

      {/* Section 6: Dark Editorial SQL Detective Spotlight */}
      <section className="gz-section-band">
        <div
          data-dark-panel="true"
          className="rounded-[32px] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
          style={{
            background: "var(--gz-panel)",
            color: "#f4f7fb",
            boxShadow: "var(--gz-panel-shadow)",
          }}
        >
          <div className="space-y-3 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium text-orange-300">
              <Search className="h-3.5 w-3.5" />
              SQL Detective Mode
            </span>
            <h2 className="text-3xl sm:text-4xl font-medium tracking-tight text-white">
              Investigate incidents with live database clues
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Query logs, trace missing payments, join witness tables, and solve six
              interactive production mysteries across real PostgreSQL &amp; MySQL sandboxes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/mystery"
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-[#ff5512] px-6 text-sm font-medium text-white transition-transform duration-200 hover:scale-105 hover:bg-[#ff6a2f]"
            >
              Open Case Files
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/top-100"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 text-sm font-medium text-white hover:bg-white/10 transition-colors"
            >
              Top SQL 100
            </Link>
          </div>
        </div>
      </section>

      {/* Section 7: 6 Real-World Analytical Datasets */}
      <section className="gz-section-band space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-xl">
            <span className="gz-eyebrow">
              <Database className="h-3.5 w-3.5" />
              Real-World SQL Lab
            </span>
            <h2
              className="text-3xl sm:text-4xl font-medium tracking-tight"
              style={{ color: "var(--gz-ink)" }}
            >
              Six production-style schemas
            </h2>
          </div>
          <Link href="/projects" className="gz-hero-cta-secondary h-11 px-5 text-sm">
            Explore Projects
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {datasets.map((ds) => (
            <div key={ds.name} className="gz-surface-card p-6 space-y-3">
              <h3 className="text-lg font-medium tracking-tight" style={{ color: "var(--gz-ink)" }}>
                {ds.name}
              </h3>
              <p
                className="font-mono text-xs rounded-xl p-3 leading-relaxed"
                style={{
                  background: "var(--gz-surface-muted)",
                  color: "var(--gz-ink-2)",
                }}
              >
                {ds.tables}
              </p>
              <p className="text-sm" style={{ color: "var(--gz-ink-2)" }}>
                {ds.focus}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* #7 — Floating Schema Nodes -> Live ER Diagram Docking */}
      <SchemaErDockShowcase />

      {/* #4 — 3-Card Collectible Shareable Credential Fan */}
      <CredentialFanShowcase />

      {/* #8 — Floating XP Shards -> Verified Credential Seal Assemble */}
      <CredentialSealAssembleShowcase />

      {/* Section 8: Minimal FAQ */}
      <section className="gz-section-band max-w-4xl space-y-8">
        <div className="text-center space-y-2">
          <span className="gz-eyebrow">FAQ</span>
          <h2
            className="text-3xl sm:text-4xl font-medium tracking-tight"
            style={{ color: "var(--gz-ink)" }}
          >
            Common questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="gz-surface-card overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-base font-medium" style={{ color: "var(--gz-ink)" }}>
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180" : ""
                    }`}
                    style={{ color: "var(--gz-ink-soft)" }}
                  />
                </button>
                {isOpen && (
                  <p
                    className="px-6 pb-5 text-sm leading-relaxed"
                    style={{ color: "var(--gz-ink-2)" }}
                  >
                    {faq.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* #9 — Monumental Floating Final CTA Banner */}
      <GlazeClosingCta />

      {/* Minimal Footer */}
      <footer
        className="mt-10 border-t py-10 px-6"
        style={{ borderColor: "var(--gz-border)", color: "var(--gz-ink-soft)" }}
      >
        <div className="mx-auto max-w-[1280px] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <p className="font-medium" style={{ color: "var(--gz-ink)" }}>
            QueryQuest — PostgreSQL &amp; MySQL 8.0 Interactive Learning Platform
          </p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/learn" className="hover:opacity-100 opacity-80">Learn</Link>
            <Link href="/playground" className="hover:opacity-100 opacity-80">Playground</Link>
            <Link href="/challenges" className="hover:opacity-100 opacity-80">Challenges</Link>
            <Link href="/top-100" className="hover:opacity-100 opacity-80">Top 100</Link>
            <Link href="/labs" className="hover:opacity-100 opacity-80">Labs</Link>
            <Link href="/help" className="hover:opacity-100 opacity-80">Docs</Link>
            <Link href="/privacy" className="hover:opacity-100 opacity-80">Privacy</Link>
            <Link href="/terms" className="hover:opacity-100 opacity-80">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
