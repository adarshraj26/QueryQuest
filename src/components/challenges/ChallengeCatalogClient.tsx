"use client";

import * as React from "react";
import Link from "next/link";
import {
  Bookmark,
  CheckCircle2,
  Clock,
  Filter,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getMinimalAccent } from "@/lib/minimal-accents";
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
  const [page, setPage] = React.useState(1);
  const pageSize = 24;

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = challenges.filter((c) => {
      if (q && !c.title.toLowerCase().includes(q) && !c.topicTags.some((t) => t.toLowerCase().includes(q))) {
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

  const diffBadge = (d: string) => {
    if (d === "EASY") return "success";
    if (d === "MEDIUM") return "warning";
    if (d === "HARD") return "destructive";
    return "default";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Badge>188+ Verified Challenges</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            SQL Practice Challenges
          </h1>
          <p className="text-sm text-[#9AA4B8]">
            Filter across difficulty, topic, 6 question formats, and PostgreSQL / MySQL 8.0 engine support.
          </p>
        </div>
        <div className="text-xs text-[#9AA4B8] font-mono">
          Showing {filtered.length} of {challenges.length} challenges
        </div>
      </div>

      {/* Filters Toolbar */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#687389]" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search challenges by title or SQL topic..."
              className="pl-9"
            />
          </div>

          <Select value={difficulty} onValueChange={setDifficulty}>
            <SelectTrigger className="w-[140px]">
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

          <Select value={qType} onValueChange={setQType}>
            <SelectTrigger className="w-[170px]">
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

          <Select value={engineFilter} onValueChange={setEngineFilter}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Engine" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Engines</SelectItem>
              <SelectItem value="POSTGRESQL">PostgreSQL Compatible</SelectItem>
              <SelectItem value="MYSQL">MySQL 8.0 Compatible</SelectItem>
              <SelectItem value="POSTGRESQL_ONLY">PostgreSQL Only</SelectItem>
              <SelectItem value="MYSQL_ONLY">MySQL Only</SelectItem>
            </SelectContent>
          </Select>

          <Select value={topic} onValueChange={setTopic}>
            <SelectTrigger className="w-[165px]">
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

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Status</SelectItem>
              <SelectItem value="SOLVED">Solved</SelectItem>
              <SelectItem value="UNSOLVED">Unsolved</SelectItem>
              <SelectItem value="BOOKMARKED">Bookmarked</SelectItem>
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-[140px]">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="popularity">Popular</SelectItem>
              <SelectItem value="difficulty">Difficulty</SelectItem>
              <SelectItem value="xp">Highest XP</SelectItem>
              <SelectItem value="status">Unsolved First</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </Card>

      {/* Challenge Table / List */}
      {paginated.length === 0 ? (
        <Card className="p-10 text-center space-y-2">
          <Filter className="h-6 w-6 text-[#687389] mx-auto" />
          <p className="text-sm font-medium text-white">No challenges match these filters</p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setSearch("");
              setDifficulty("ALL");
              setTopic("ALL");
              setQType("ALL");
              setEngineFilter("ALL");
              setStatusFilter("ALL");
            }}
          >
            Reset Filters
          </Button>
        </Card>
      ) : (
        <MotionStaggerGrid className="space-y-2" stagger={0.03}>
          {paginated.map((c, idx) => {
            const accent = getMinimalAccent(idx);
            return (
            <MotionItem key={c.id}>
            <Link
              href={`/challenges/${c.slug}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#151A24] px-4 py-3.5 hover:border-[#8B5CF6]/50 transition-all"
              style={{
                borderLeftWidth: "3px",
                borderLeftColor: c.solved ? "#22C55E" : accent.hex,
              }}
            >
              <div className="flex items-start sm:items-center gap-3 min-w-0">
                <div className="mt-0.5 sm:mt-0 shrink-0">
                  {c.solved ? (
                    <CheckCircle2 className="h-5 w-5 text-[#22C55E]" />
                  ) : (
                    <div
                      className="h-5 w-5 rounded-full border-2"
                      style={{ borderColor: accent.borderTint, backgroundColor: accent.softBg }}
                    />
                  )}
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-white truncate">
                      {c.title}
                    </span>
                    {c.bookmarked && (
                      <Bookmark className="h-3.5 w-3.5 text-[#FBBF24] fill-[#FBBF24]" />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#9AA4B8]">
                    <span>{c.datasetName}</span>
                    <span>·</span>
                    <span>{c.questionType.replace("_", " ")}</span>
                    <span>·</span>
                    <span>{c.topicTags.slice(0, 3).join(", ")}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {c.supportedEngines === "BOTH" ? (
                  <Badge variant="muted" className="text-[10px]">PG + MySQL</Badge>
                ) : c.supportedEngines === "POSTGRESQL" ? (
                  <Badge variant="pg" className="text-[10px]">PostgreSQL</Badge>
                ) : (
                  <Badge variant="mysql" className="text-[10px]">MySQL</Badge>
                )}
                <Badge variant={diffBadge(c.difficulty) as "success" | "warning" | "destructive" | "default"}>
                  {c.difficulty}
                </Badge>
                <Badge variant="cyan">+{c.xpReward} XP</Badge>
                <span className="hidden md:inline-flex items-center gap-1 text-xs text-[#687389] font-mono">
                  <Clock className="h-3 w-3" /> {c.estimatedMinutes}m
                </span>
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
          <span className="text-xs text-[#9AA4B8]">
            Page {safePage} of {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
