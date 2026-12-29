import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  GitCompare,
  Terminal,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { HeroSqlPreview } from "@/components/landing/HeroSqlPreview";
import {
  AnimatedDatasetsGrid,
  AnimatedExecutionPreview,
  AnimatedFaqSection,
  AnimatedFeatureTrio,
  AnimatedMysteryBanner,
  AnimatedQuestionFormatsGrid,
  AnimatedWorkflowStrip,
  LandingScrollRibbon,
} from "@/components/landing/LandingMotionSections";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import {
  ScribbleBurst,
  ScribbleCircle,
  ScribbleDoubleUnderline,
  ScribbleSparkle,
  ScribbleTag,
} from "@/components/ui/Scribbles";
import {
  AmbientMotionBackdrop,
  AnimatedCounter,
  HeroPipelineMotion,
  MotionReveal,
} from "@/components/ui/MotionPrimitives";
import {
  ScrollChapterHud,
  ScrollClipReveal,
  ScrollDrawDivider,
  ScrollFloatingDepthChips,
  ScrollFollowOrbitalRings,
  ScrollHeroDepth,
  ScrollParallaxStage,
  ScrollStoryRail,
  ScrollVelocitySqlMarquee,
} from "@/components/vfx/ScrollCinemaEffects";
import { auth } from "@/lib/auth";

export const dynamic = "force-dynamic";

const QUESTION_FORMATS = [
  {
    code: "A",
    title: "Write SQL",
    desc: "Author queries from scratch and validate against visible and hidden edge-case test datasets.",
  },
  {
    code: "B",
    title: "Predict Output",
    desc: "Trace JOIN, NULL, and GROUP BY behavior mentally before executing to sharpen SQL intuition.",
  },
  {
    code: "C",
    title: "Debug Broken SQL",
    desc: "Diagnose subtle bugs in grouping, join cardinality, NULL filters, and dialect incompatibilities.",
  },
  {
    code: "D",
    title: "Multiple Choice",
    desc: "Rapid conceptual checks covering query plans, window frames, constraints, and indexing.",
  },
  {
    code: "E",
    title: "Complete the Query",
    desc: "Fill missing SQL clauses in realistic multi-table analytical queries.",
  },
  {
    code: "F",
    title: "Business Cases",
    desc: "Solve open-ended stakeholder requests across retention, MRR, fraud, and funnel metrics.",
  },
];

const DATASETS = [
  {
    name: "E-Commerce Analytics",
    tables: "customers, products, categories, orders, order_items, payments, reviews",
    focus: "Revenue growth, repeat buyers, AOV, category performance",
  },
  {
    name: "Banking & Fraud",
    tables: "customers, accounts, transactions, loans, branches",
    focus: "Suspicious transfers, rolling balances, inactive accounts",
  },
  {
    name: "Food Delivery Ops",
    tables: "users, restaurants, orders, order_items, delivery_partners, ratings",
    focus: "Delivery SLAs, cohort retention, courier rankings",
  },
  {
    name: "HR & Compensation",
    tables: "employees, departments, salaries, attendance, performance_reviews",
    focus: "Department benchmarks, attrition, salary bands",
  },
  {
    name: "Social Network Graph",
    tables: "users, posts, comments, likes, followers",
    focus: "Mutual follows, engagement rates, trending posts",
  },
  {
    name: "OTT Streaming Platform",
    tables: "users, movies, genres, watch_history, subscriptions, payments",
    focus: "MRR, churn detection, watch time & genre affinity",
  },
];

const FAQS = [
  {
    q: "How does QueryQuest execute both PostgreSQL and MySQL queries?",
    a: "PostgreSQL executes directly in an isolated WebAssembly Postgres engine (PGlite) in your browser and isolated Node evaluation sandboxes. MySQL 8.0+ queries run against a dedicated, isolated MySQL 8.0 sandbox server—never simulated on SQLite or Postgres.",
  },
  {
    q: "Do I need an account to try lessons or the SQL playground?",
    a: "No. Visitors can explore sample lessons, the Visual SQL Execution Animator, and the interactive Playground right away. Signing in unlocks persistent progress, XP, streaks, achievements, detective case journals, and private saved queries.",
  },
  {
    q: "How are SQL challenges validated?",
    a: "Submissions are never graded by comparing SQL text strings. Our evaluator runs your query against visible and hidden test datasets, checking column names, normalized data types, NULL handling, duplicate rows, and ordering where required.",
  },
  {
    q: "Is QueryQuest suitable for data analyst and backend engineering interviews?",
    a: "Yes. Beyond 9 structured curriculum modules (including PostgreSQL vs MySQL dialects), QueryQuest provides timed interview rounds, alternative query comparisons (e.g., JOIN vs EXISTS, RANK vs DENSE_RANK), and an automated SQL mistake tracker.",
  },
];

export default async function LandingPage() {
  const session = await auth();

  return (
    <div className="relative min-h-screen bg-[#0B0D12] text-[#F3F5F9]">
      <LandingScrollRibbon />
      <ScrollStoryRail />
      <ScrollChapterHud />
      <ScrollFollowOrbitalRings />
      <ScrollFloatingDepthChips />
      <AmbientMotionBackdrop />
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0B0D12]/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-[#C4B5FD]">
              <Database className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold tracking-tight text-white">
              Query<span className="text-[#8B5CF6]">Quest</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#9AA4B8]">
            <Link href="/learn" className="hover:text-white transition-colors">
              Curriculum
            </Link>
            <Link href="/playground" className="hover:text-white transition-colors">
              Playground
            </Link>
            <Link href="/animator" className="hover:text-white transition-colors">
              Animator
            </Link>
            <Link href="/challenges" className="hover:text-white transition-colors">
              Challenges
            </Link>
            <Link href="/mystery" className="hover:text-white transition-colors">
              SQL Detective
            </Link>
            <Link href="/projects" className="hover:text-white transition-colors">
              Projects
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <ThemeSwitcher />
            {session?.user ? (
              <Button asChild size="sm">
                <Link href="/dashboard">
                  Open Dashboard
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            ) : (
              <>
                <Button asChild variant="ghost" size="sm">
                  <Link href="/auth/signin">Sign In</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/auth/signup">Start Free</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-14 pb-20 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3 py-1 text-xs font-medium text-[#C4B5FD]">
                <GitCompare className="h-3.5 w-3.5 text-[#22D3EE]" />
                PostgreSQL &amp; MySQL 8.0 Dual-Engine SQL Platform
              </div>
              <ScribbleTag>write real queries!</ScribbleTag>
            </div>

            <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl leading-[1.22]">
              SQL Skills{" "}
              <ScribbleDoubleUnderline className="mx-1">
                <span className="font-handwritten text-5xl sm:text-[3.5rem] font-bold text-[#22D3EE] leading-none">
                  Are Built
                </span>
              </ScribbleDoubleUnderline>
              <ScribbleBurst className="-mt-6 ml-0.5 align-top" />
              <br />
              <span className="font-editorial italic font-normal text-5xl sm:text-[3.5rem] text-[#E2E8F0]">
                by Solving
              </span>{" "}
              <ScribbleCircle strokeClassName="text-[#A78BFA]" className="ml-1">
                <span className="text-[#C4B5FD]">Problems.</span>
              </ScribbleCircle>
              <span className="ml-2 inline-flex items-center gap-1 font-handwritten text-2xl font-semibold text-[#F472B6] align-middle">
                <ScribbleSparkle />
                query-smart!
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#9AA4B8] leading-relaxed max-w-xl">
              Learn SQL through interactive lessons, real-world challenges, visual
              query execution and detective-style investigations.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg">
                <Link href="/learn">
                  Start Learning
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/playground">
                  <Terminal className="h-4 w-4 text-[#22D3EE]" />
                  Explore SQL Playground
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/[0.08] max-w-lg">
              <div>
                <p className="text-xl font-bold text-white">
                  <AnimatedCounter value={72} suffix="+" />
                </p>
                <p className="text-xs text-[#9AA4B8]">Structured Lessons</p>
              </div>
              <div>
                <p className="text-xl font-bold text-white">
                  <AnimatedCounter value={188} suffix="+" />
                </p>
                <p className="text-xs text-[#9AA4B8]">Verified Challenges</p>
              </div>
              <div>
                <p className="text-xl font-bold text-white">6 + 6</p>
                <p className="text-xs text-[#9AA4B8]">Mysteries &amp; Projects</p>
              </div>
            </div>
          </div>

          <ScrollHeroDepth className="lg:col-span-6">
            <div className="space-y-4">
              <HeroSqlPreview />
              <HeroPipelineMotion />
            </div>
          </ScrollHeroDepth>
        </div>
      </section>

      {/* Scroll-Velocity Dual-Row SQL Marquee */}
      <ScrollVelocitySqlMarquee />

      {/* How QueryQuest Works */}
      <section className="relative z-10 border-t border-white/[0.08] bg-[#10131B]/60 py-16">
        <ScrollParallaxStage className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-10">
            <ScrollClipReveal className="max-w-2xl space-y-2">
              <Badge variant="cyan">Workflow</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                How QueryQuest Works
              </h2>
              <p className="text-sm sm:text-base text-[#9AA4B8]">
                Move from reading syntax to writing production-grade analytical SQL in four cohesive stages.
              </p>
            </ScrollClipReveal>

            <AnimatedWorkflowStrip />
          </div>
        </ScrollParallaxStage>
      </section>

      {/* Interactive SQL Learning & Animator Preview */}
      <ScrollDrawDivider />
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <ScrollParallaxStage>
          <div className="grid gap-8 lg:grid-cols-2 items-center">
            <MotionReveal className="space-y-4">
              <Badge>Interactive Learning</Badge>
              <h2 className="text-2xl sm:text-3xl font-bold text-white">
                See What SQL Actually Does to Your Rows
              </h2>
              <p className="text-sm sm:text-base text-[#9AA4B8] leading-relaxed">
                Most beginners memorize syntax order without learning logical query evaluation.
                Our Visual Execution Animator steps through{" "}
                <code className="text-[#67E8F9]">FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY</code>{" "}
                on live PostgreSQL and MySQL tables.
              </p>
              <ul className="space-y-2.5 text-sm text-[#CBD5E1]">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                  Interactive row matching during INNER and LEFT JOINs
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                  Bucket grouping animation for GROUP BY and HAVING filters
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#22C55E]" />
                  Window frame partitions, ROW_NUMBER, LAG/LEAD, and running totals
                </li>
              </ul>
              <Button asChild variant="cyan" className="mt-2">
                <Link href="/animator">
                  Launch Query Animator
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </MotionReveal>

            <AnimatedExecutionPreview />
          </div>
        </ScrollParallaxStage>
      </section>

      {/* Practice Question Categories */}
      <section className="relative z-10 border-t border-white/[0.08] bg-[#10131B]/50 py-16">
        <ScrollParallaxStage className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="space-y-8">
            <ScrollClipReveal className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2">
                <Badge>6 Question Formats</Badge>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">
                  Practice Beyond Fill-in-the-Blank
                </h2>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/challenges">Browse All Challenges</Link>
              </Button>
            </ScrollClipReveal>
            <AnimatedQuestionFormatsGrid formats={QUESTION_FORMATS} />
          </div>
        </ScrollParallaxStage>
      </section>

      {/* Mystery Mode & Real-World Datasets */}
      <ScrollDrawDivider flip />
      <section className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
        <ScrollParallaxStage>
          <AnimatedMysteryBanner />
        </ScrollParallaxStage>

        <ScrollParallaxStage>
          <div className="space-y-6">
            <ScrollClipReveal className="flex flex-wrap items-end justify-between gap-4">
              <div className="space-y-2">
                <Badge variant="success">Real-World SQL Lab</Badge>
                <h2 className="text-2xl sm:text-3xl font-bold text-white">
                  6 Production-Style Analytical Datasets
                </h2>
              </div>
              <Button asChild variant="outline" size="sm">
                <Link href="/projects">Explore SQL Projects</Link>
              </Button>
            </ScrollClipReveal>
            <AnimatedDatasetsGrid datasets={DATASETS} />
          </div>
        </ScrollParallaxStage>
      </section>

      {/* Progress & Achievements */}
      <section className="relative z-10 border-t border-white/[0.08] bg-[#10131B]/50 py-16">
        <ScrollParallaxStage className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <AnimatedFeatureTrio />
        </ScrollParallaxStage>
      </section>

      {/* FAQ */}
      <ScrollParallaxStage tilt={false}>
        <AnimatedFaqSection faqs={FAQS} />
      </ScrollParallaxStage>

      {/* Footer */}
      <footer className="border-t border-white/[0.08] py-8 text-center text-xs text-[#687389]">
        <div className="mx-auto max-w-7xl px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>QueryQuest — PostgreSQL & MySQL Interactive Learning Platform</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/learn" className="hover:text-[#F3F5F9]">Learn</Link>
            <Link href="/playground" className="hover:text-[#F3F5F9]">Playground</Link>
            <Link href="/challenges" className="hover:text-[#F3F5F9]">Challenges</Link>
            <Link href="/help" className="hover:text-[#F3F5F9]">Docs</Link>
            <Link href="/privacy" className="hover:text-[#F3F5F9]">Privacy</Link>
            <Link href="/terms" className="hover:text-[#F3F5F9]">Terms</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
