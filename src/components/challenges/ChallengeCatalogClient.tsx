"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  Filter,
  LayoutGrid,
  List,
  ListOrdered,
  RotateCcw,
  Search,
  Sparkles,
} from "lucide-react";
import { MotionItem, MotionStaggerGrid } from "@/components/ui/MotionPrimitives";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface ChallengeListItem {
  id: string;
  slug: string;
  title: string;
  difficulty: string;
  questionType: string;
  supportedEngines: string;
  topicTags: string[];
  xpReward: number;
  estimatedMinutes: number;
  popularity: number;
  datasetName: string;
  solved: boolean;
  pgSolved: boolean;
  mysqlSolved: boolean;
  bookmarked: boolean;
}

const TOPICS = [
  "ALL",
  "SELECT",
  "Filtering",
  "Sorting",
  "Aggregation",
  "GROUP BY",
  "JOINs",
  "Subqueries",
  "CTEs",
  "Window Functions",
  "Date Functions",
  "String Functions",
  "Database Design",
  "Query Optimization",
];

function diffStyle(d: string): React.CSSProperties {
  if (d === "EASY") {
    return { backgroundColor: "rgba(34,197,94,0.14)", color: "#22C55E", borderColor: "rgba(34,197,94,0.28)" };
  }
  if (d === "MEDIUM") {
    return { backgroundColor: "rgba(245,158,11,0.14)", color: "#F59E0B", borderColor: "rgba(245,158,11,0.28)" };
  }
  if (d === "HARD") {
    return { backgroundColor: "rgba(239,68,68,0.14)", color: "#EF4444", borderColor: "rgba(239,68,68,0.28)" };
  }
  return { backgroundColor: "rgba(168,85,247,0.14)", color: "#A855F7", borderColor: "rgba(168,85,247,0.28)" };
}

export function ChallengeCatalogClient({
  challenges,
  initialTopic = "ALL",
  initialType = "ALL",
  initialEngine = "ALL",
}: {
  challenges: ChallengeListItem[];
  initialTopic?: string;
  initialType?: string;
  initialEngine?: string;
}) {
  const [search, setSearch] = React.useState("");
  const [difficulty, setDifficulty] = React.useState("ALL");
  const [topic, setTopic] = React.useState(initialTopic);
  const [qType, setQType] = React.useState(initialType);
  const [engineFilter, setEngineFilter] = React.useState(initialEngine);
  const [statusFilter, setStatusFilter] = React.useState("ALL");
  const [sortBy, setSortBy] = React.useState("popularity");
  const [viewMode, setViewMode] = React.useState<"list" | "grid">("list");
  const [page, setPage] = React.useState(1);
  const pageSize = 24;

  const stats = React.useMemo(() => {
    let solved = 0;
    let easySolved = 0;
    let medSolved = 0;
    let hardSolved = 0;
    let easyTotal = 0;
    let medTotal = 0;
    let hardTotal = 0;
    for (const c of challenges) {
      if (c.solved) solved++;
      if (c.difficulty === "EASY") {
        easyTotal++;
        if (c.solved) easySolved++;
      } else if (c.difficulty === "MEDIUM") {
        medTotal++;
        if (c.solved) medSolved++;
      } else {
        hardTotal++;
        if (c.solved) hardSolved++;
      }
    }
    const pct = challenges.length > 0 ? Math.round((solved / challenges.length) * 100) : 0;
    return { solved, pct, easySolved, medSolved, hardSolved, easyTotal, medTotal, hardTotal };
  }, [challenges]);

  const hasActiveFilter =
    Boolean(search.trim()) ||
    difficulty !== "ALL" ||
    topic !== "ALL" ||
    qType !== "ALL" ||
    engineFilter !== "ALL" ||
    statusFilter !== "ALL";

  const resetFilters = () => {
    setSearch("");
    setDifficulty("ALL");
    setTopic("ALL");
    setQType("ALL");
    setEngineFilter("ALL");
    setStatusFilter("ALL");
    setPage(1);
  };

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = challenges.filter((c) => {
      if (
        q &&
        !c.title.toLowerCase().includes(q) &&
        !c.topicTags.some((t) => t.toLowerCase().includes(q)) &&
        !c.datasetName.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (difficulty !== "ALL" && c.difficulty !== difficulty) return false;
      if (topic !== "ALL" && !c.topicTags.includes(topic)) return false;
      if (qType !== "ALL" && c.questionType !== qType) return false;
      if (engineFilter !== "ALL") {
        if (engineFilter === "POSTGRESQL" && c.supportedEngines === "MYSQL") return false;
        if (engineFilter === "MYSQL" && c.supportedEngines === "POSTGRESQL") return false;
        if (engineFilter === "POSTGRESQL_ONLY" && c.supportedEngines !== "POSTGRESQL") return false;
        if (engineFilter === "MYSQL_ONLY" && c.supportedEngines !== "MYSQL") return false;
      }
      if (statusFilter === "SOLVED" && !c.solved) return false;
      if (statusFilter === "UNSOLVED" && c.solved) return false;
      if (statusFilter === "BOOKMARKED" && !c.bookmarked) return false;
      return true;
    });

    const diffOrder: Record<string, number> = { EASY: 1, MEDIUM: 2, HARD: 3, EXPERT: 4 };
    list.sort((a, b) => {
      if (sortBy === "difficulty") return (diffOrder[a.difficulty] ?? 0) - (diffOrder[b.difficulty] ?? 0);
      if (sortBy === "xp") return b.xpReward - a.xpReward;
      if (sortBy === "status") return Number(a.solved) - Number(b.solved);
      return b.popularity - a.popularity;
    });

    return list;
  }, [challenges, search, difficulty, topic, qType, engineFilter, statusFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const ringSize = 80;
  const ringStroke = 6;
  const ringR = (ringSize - ringStroke) / 2;
  const ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc - (stats.pct / 100) * ringCirc;

  return (
    <div className="space-y-5">
      {/* Glaze Dark Hero Console with Live Stats + Top SQL 100 Spotlight */}
      <div className="qq-glaze-dark-panel relative overflow-hidden p-6 sm:p-8">
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, #2b59ff 0%, #ff5512 65%, transparent 100%)" }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ff5512]/20 border border-[#ff5512]/35 px-3 py-1 text-xs font-semibold text-[#ffb18a]">
                <Sparkles className="h-3.5 w-3.5" />
                {challenges.length}+ Verified Challenges
              </span>
              <span className="inline-flex items-center rounded-full bg-white/10 border border-white/10 px-3 py-1 text-xs text-slate-300 font-mono">
                6 Formats · Dual Engine
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-medium tracking-[-0.035em] leading-[1.04] text-white">
              SQL Practice Arena
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Filter across difficulty, topic, question format, and live PostgreSQL &amp; MySQL 8.0 execution support.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              <Link
                href="/top-100"
                className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#ff5512] px-4 text-xs font-semibold text-white hover:bg-[#ff6a2f] transition-colors keep-white shadow-sm shadow-[#ff5512]/25"
              >
                <ListOrdered className="h-4 w-4" />
                Top SQL 100 Study Plan
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <span className="font-mono text-xs text-slate-400 tabular-nums px-2">
                Showing {filtered.length} of {challenges.length}
              </span>
            </div>
          </div>

          {/* Right Live Mastery Progress Box */}
          <div className="flex items-center gap-5 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 shrink-0">
            <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: ringSize, height: ringSize }}>
              <svg width={ringSize} height={ringSize} viewBox={`0 0 ${ringSize} ${ringSize}`} className="-rotate-90">
                <circle cx={ringSize / 2} cy={ringSize / 2} r={ringR} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={ringStroke} />
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={ringR}
                  fill="none"
                  stroke="#ff5512"
                  strokeWidth={ringStroke}
                  strokeLinecap="round"
                  strokeDasharray={ringCirc}
                  strokeDashoffset={ringOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-lg font-bold text-white leading-none tabular-nums">
                  {stats.solved}
                </span>
                <span className="font-mono text-[9px] text-slate-400 mt-0.5 tabular-nums">
                  /{challenges.length}
                </span>
              </div>
            </div>

            <div className="space-y-1.5 text-xs font-mono tabular-nums min-w-[126px]">
              <div className="flex justify-between gap-3">
                <span className="text-emerald-400">EASY</span>
                <span className="text-slate-300">{stats.easySolved}/{stats.easyTotal}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-amber-400">MED</span>
                <span className="text-slate-300">{stats.medSolved}/{stats.medTotal}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-rose-400">HARD+</span>
                <span className="text-slate-300">{stats.hardSolved}/{stats.hardTotal}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Clean 2-Row Symmetrical Filter Deck */}
      <div className="qq-glaze-card rounded-[24px] border border-white/[0.08] bg-[#151A24] p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 opacity-50" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search challenges by title, SQL topic, or dataset..."
              className="h-10 w-full rounded-xl border border-white/[0.09] bg-black/20 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-[#ff5512]/60"
              style={{ color: "var(--text-primary)" }}
            />
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="qq-glaze-pill-control inline-flex h-10 items-center gap-1.5 !rounded-xl px-3.5 text-xs font-medium cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}

          {/* List / Grid View Switcher */}
          <div className="inline-flex h-10 items-center gap-1 rounded-xl border border-white/[0.08] bg-black/15 p-1">
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                viewMode === "list"
                  ? "bg-[#ff5512] text-white"
                  : "text-[#9AA4B8] hover:text-white"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-[#ff5512] text-white"
                  : "text-[#9AA4B8] hover:text-white"
              }`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Equal-width 6-column dropdown row (no orphan!) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          <Select value={difficulty} onValueChange={(v) => { setDifficulty(v); setPage(1); }}>
            <SelectTrigger className="h-9 rounded-xl text-xs">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Levels</SelectItem>
              <SelectItem value="EASY">Easy</SelectItem>
              <SelectItem value="MEDIUM">Medium</SelectItem>
              <SelectItem value="HARD">Hard</SelectItem>
              <SelectItem value="EXPERT">Expert</SelectItem>
            </SelectContent>
          </Select>

          <Select value={qType} onValueChange={(v) => { setQType(v); setPage(1); }}>
            <SelectTrigger className="h-9 rounded-xl text-xs">
              <SelectValue placeholder="Question Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All 6 Formats</SelectItem>
              <SelectItem value="WRITE_SQL">Write SQL</SelectItem>
              <SelectItem value="BUSINESS_CASE">Business Case</SelectItem>
              <SelectItem value="COMPLETE_QUERY">Complete Query</SelectItem>
              <SelectItem value="DEBUG_SQL">Debug SQL</SelectItem>
              <SelectItem value="PREDICT_OUTPUT">Predict Output</SelectItem>
              <SelectItem value="MULTIPLE_CHOICE">Multiple Choice</SelectItem>
            </SelectContent>
          </Select>

          <Select value={engineFilter} onValueChange={(v) => { setEngineFilter(v); setPage(1); }}>
            <SelectTrigger className="h-9 rounded-xl text-xs">
              <SelectValue placeholder="Engine" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Engines</SelectItem>
              <SelectItem value="POSTGRESQL">PostgreSQL</SelectItem>
              <SelectItem value="MYSQL">MySQL 8.0</SelectItem>
              <SelectItem value="POSTGRESQL_ONLY">PG Only</SelectItem>
              <SelectItem value="MYSQL_ONLY">MySQL Only</SelectItem>
            </SelectContent>
          </Select>

          <Select value={topic} onValueChange={(v) => { setTopic(v); setPage(1); }}>
            <SelectTrigger className="h-9 rounded-xl text-xs">
              <SelectValue placeholder="Topic" />
            </SelectTrigger>
            <SelectContent>
              {TOPICS.map((t) => (
                <SelectItem key={t} value={t}>
                  {t === "ALL" ? "All Topics" : t}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
            <SelectTrigger className="h-9 rounded-xl text-xs">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Status</SelectItem>
              <SelectItem value="SOLVED">Solved</SelectItem>
              <SelectItem value="UNSOLVED">Unsolved</SelectItem>
              <SelectItem value="BOOKMARKED">Bookmarked</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(v) => { setSortBy(v); setPage(1); }}>
            <SelectTrigger className="h-9 rounded-xl text-xs">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popularity">Sort: Popular</SelectItem>
              <SelectItem value="difficulty">Sort: Difficulty</SelectItem>
              <SelectItem value="xp">Sort: Highest XP</SelectItem>
              <SelectItem value="status">Sort: Unsolved</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Challenge Deck (List or Grid — Zero Colored Side Borders!) */}
      {paginated.length === 0 ? (
        <div className="qq-glaze-card rounded-[24px] border border-white/[0.08] bg-[#151A24] p-12 text-center space-y-3">
          <Filter className="h-6 w-6 opacity-50 mx-auto" />
          <p className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
            No challenges match these filters
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="qq-glaze-pill-control inline-flex h-9 items-center gap-1.5 !rounded-xl px-4 text-xs font-medium cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : viewMode === "list" ? (
        <MotionStaggerGrid className="space-y-2" stagger={0.025}>
          {paginated.map((c, idx) => {
            const num = String((safePage - 1) * pageSize + idx + 1).padStart(2, "0");
            return (
              <MotionItem key={c.id}>
                <Link
                  href={`/challenges/${c.slug}`}
                  className="qq-glaze-card group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-[20px] border border-white/[0.08] bg-[#151A24] px-4 py-3.5 transition-all duration-200 hover:-translate-y-0.5 hover:border-white/[0.2]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border font-mono text-[11px] font-bold tabular-nums"
                      style={
                        c.solved
                          ? {
                              backgroundColor: "rgba(34,197,94,0.16)",
                              borderColor: "rgba(34,197,94,0.35)",
                              color: "#22C55E",
                            }
                          : {
                              backgroundColor: "rgba(127,127,127,0.08)",
                              borderColor: "var(--border-subtle)",
                              color: "var(--text-muted)",
                            }
                      }
                    >
                      {c.solved ? <Check className="h-4 w-4" /> : num}
                    </div>

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="text-sm font-medium tracking-tight truncate group-hover:text-[#ff5512] transition-colors"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {c.title}
                        </span>
                        {c.bookmarked && (
                          <Bookmark className="h-3.5 w-3.5 text-amber-400 fill-amber-400 shrink-0" />
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px]" style={{ color: "var(--text-muted)" }}>
                        <span>{c.datasetName}</span>
                        <span>·</span>
                        <span>{c.questionType.replace("_", " ")}</span>
                        <span>·</span>
                        <span>{c.topicTags.slice(0, 3).join(", ")}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <span
                      className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium"
                      style={{
                        backgroundColor: "rgba(127,127,127,0.08)",
                        borderColor: "var(--border-subtle)",
                        color: "var(--text-secondary)",
                      }}
                    >
                      {c.supportedEngines === "BOTH"
                        ? "PG + MySQL"
                        : c.supportedEngines === "POSTGRESQL"
                        ? "PostgreSQL"
                        : "MySQL"}
                    </span>
                    <span
                      className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold"
                      style={diffStyle(c.difficulty)}
                    >
                      {c.difficulty}
                    </span>
                    <span
                      className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums"
                      style={{
                        backgroundColor: "rgba(255,85,18,0.12)",
                        borderColor: "rgba(255,85,18,0.24)",
                        color: "#ff5512",
                      }}
                    >
                      +{c.xpReward} XP
                    </span>
                    <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-mono tabular-nums" style={{ color: "var(--text-muted)" }}>
                      <Clock className="h-3 w-3" /> {c.estimatedMinutes}m
                    </span>
                    <span
                      className="hidden sm:inline-flex h-7 w-7 items-center justify-center rounded-full border transition-all group-hover:bg-[#ff5512] group-hover:border-[#ff5512] group-hover:text-white"
                      style={{ borderColor: "var(--border-subtle)", color: "var(--text-muted)" }}
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </MotionItem>
            );
          })}
        </MotionStaggerGrid>
      ) : (
        <MotionStaggerGrid className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3" stagger={0.025}>
          {paginated.map((c, idx) => {
            const num = String((safePage - 1) * pageSize + idx + 1).padStart(2, "0");
            return (
              <MotionItem key={c.id} className="h-full">
                <Link
                  href={`/challenges/${c.slug}`}
                  className="qq-glaze-card group relative overflow-hidden flex h-full flex-col justify-between gap-4 rounded-[24px] border border-white/[0.08] bg-[#151A24] p-5 transition-all duration-200 hover:-translate-y-1 hover:border-white/[0.2]"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute -top-2 right-3 font-mono text-[60px] font-bold leading-none opacity-[0.05]"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {num}
                  </span>

                  <div className="space-y-2.5 relative z-10">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold"
                        style={diffStyle(c.difficulty)}
                      >
                        {c.difficulty}
                      </span>
                      {c.solved ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                          <Check className="h-3 w-3" /> Solved
                        </span>
                      ) : c.bookmarked ? (
                        <Bookmark className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                      ) : null}
                    </div>

                    <h3
                      className="text-base font-medium tracking-tight leading-snug group-hover:text-[#ff5512] transition-colors"
                      style={{ color: "var(--text-primary)" }}
                    >
                      {c.title}
                    </h3>

                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {c.datasetName} · {c.questionType.replace("_", " ")}
                    </p>
                  </div>

                  <div className="space-y-3 relative z-10">
                    <div className="flex flex-wrap gap-1.5">
                      {c.topicTags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border px-2 py-0.5 text-[10px]"
                          style={{
                            borderColor: "var(--border-subtle)",
                            color: "var(--text-secondary)",
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="font-mono text-[11px] font-semibold text-[#ff5512] tabular-nums">
                        +{c.xpReward} XP
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-mono tabular-nums" style={{ color: "var(--text-muted)" }}>
                        <Clock className="h-3 w-3" /> {c.estimatedMinutes}m
                      </span>
                    </div>
                  </div>
                </Link>
              </MotionItem>
            );
          })}
        </MotionStaggerGrid>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <span className="font-mono text-xs tabular-nums" style={{ color: "var(--text-muted)" }}>
            Page {safePage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="qq-glaze-pill-control h-9 !rounded-xl px-4 text-xs font-medium disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="qq-glaze-pill-control h-9 !rounded-xl px-4 text-xs font-medium disabled:opacity-40 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
