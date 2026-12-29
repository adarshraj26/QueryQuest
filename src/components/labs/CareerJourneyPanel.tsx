"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Briefcase,
  CheckCircle2,
  GitBranch,
  Lock,
  Sparkles,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/primitives";

const CAREER_LEVELS = [
  {
    level: 1,
    role: "Junior SQL Developer",
    skills: ["SELECT", "WHERE", "ORDER BY", "LIMIT", "NULLs"],
    capstone: "Company Directory & Filter Report",
    href: "/learn/sql-fundamentals",
    color: "#38BDF8",
    unlocked: true,
    progress: 100,
  },
  {
    level: 2,
    role: "Data Analyst",
    skills: ["JOINs", "GROUP BY", "HAVING", "Business KPIs"],
    capstone: "E-Commerce Revenue Dashboard",
    href: "/projects",
    color: "#34D399",
    unlocked: true,
    progress: 65,
  },
  {
    level: 3,
    role: "Backend Developer",
    skills: ["Transactions", "Constraints", "Schema Design", "CRUD"],
    capstone: "Banking Ledger & Schema Architect",
    href: "/studio?lab=architect",
    color: "#FBBF24",
    unlocked: true,
    progress: 35,
  },
  {
    level: 4,
    role: "Database Engineer",
    skills: ["Indexes", "EXPLAIN ANALYZE", "Query Plans", "Tuning"],
    capstone: "Slow Query Optimization Arena",
    href: "/studio?lab=optimize",
    color: "#A78BFA",
    unlocked: true,
    progress: 20,
  },
  {
    level: 5,
    role: "Senior Data Engineer",
    skills: ["Window Functions", "CTEs", "Incidents", "Log Forensics"],
    capstone: "Production Revenue Incident & Escape Room",
    href: "/studio?lab=incident",
    color: "#FB7185",
    unlocked: false,
    progress: 0,
  },
];

const RANKS = [
  { name: "Rookie", xp: 0, color: "#94A3B8" },
  { name: "Explorer", xp: 100, color: "#38BDF8" },
  { name: "Analyst", xp: 300, color: "#34D399" },
  { name: "Specialist", xp: 700, color: "#FBBF24" },
  { name: "Architect", xp: 1500, color: "#A78BFA" },
  { name: "Master", xp: 3000, color: "#FB7185" },
];

const SKILL_TREE = [
  { id: "basics", label: "SELECT & WHERE", prereq: "Start", mastered: true, col: 0 },
  { id: "agg", label: "GROUP BY & HAVING", prereq: "SELECT", mastered: true, col: 1 },
  { id: "joins", label: "JOINs & Self-Joins", prereq: "SELECT", mastered: true, col: 1 },
  { id: "sub", label: "Subqueries & EXISTS", prereq: "JOINs", mastered: false, col: 2 },
  { id: "cte", label: "CTEs & Recursive", prereq: "GROUP BY", mastered: false, col: 2 },
  { id: "win", label: "Window Functions", prereq: "CTEs", mastered: false, col: 3 },
  { id: "opt", label: "Indexing & EXPLAIN", prereq: "JOINs", mastered: false, col: 3 },
];

export function CareerJourneyPanel({ totalXp = 90 }: { totalXp?: number }) {
  const currentRank =
    [...RANKS].reverse().find((r) => totalXp >= r.xp) ?? RANKS[0];

  return (
    <div className="space-y-6">
      {/* SQL Rank Ladder */}
      <Card className="p-5 space-y-4 bg-[#151A24] border-[#8B5CF6]/30">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Award className="h-5 w-5 text-[#FBBF24]" />
              SQL Rank Progression
            </h2>
            <p className="text-xs text-[#9AA4B8]">
              Current Rank: <strong style={{ color: currentRank.color }}>{currentRank.name}</strong> · {totalXp} XP
            </p>
          </div>
          <Badge variant="cyan">{currentRank.name}</Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {RANKS.map((r) => {
            const unlocked = totalXp >= r.xp;
            return (
              <div
                key={r.name}
                className="rounded-xl border p-3 text-center space-y-1 transition-transform hover:-translate-y-0.5"
                style={{
                  borderColor: unlocked ? r.color : "var(--border-subtle)",
                  backgroundColor: unlocked ? `${r.color}18` : "var(--bg-editor)",
                  opacity: unlocked ? 1 : 0.58,
                }}
              >
                <div className="font-mono text-xs font-bold" style={{ color: r.color }}>
                  {r.name}
                </div>
                <div className="text-[10px] font-mono text-[#9AA4B8]">
                  {r.xp}+ XP
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 5-Level Career Learning Journey */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <Briefcase className="h-4 w-4 text-[#22D3EE]" />
          Career Learning Journey: Beginner → Database Engineer
        </h3>
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {CAREER_LEVELS.map((lvl) => (
            <motion.div key={lvl.level} whileHover={{ y: -3 }}>
              <Card
                className="h-full p-4 flex flex-col justify-between gap-3 bg-[#151A24]"
                style={{ borderTopWidth: "3px", borderTopColor: lvl.color }}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span
                      className="rounded-full px-2 py-0.5 font-mono text-[10px] font-bold"
                      style={{ backgroundColor: `${lvl.color}20`, color: lvl.color }}
                    >
                      Level {lvl.level}
                    </span>
                    {lvl.progress === 100 ? (
                      <CheckCircle2 className="h-4 w-4 text-[#4ADE80]" />
                    ) : !lvl.unlocked ? (
                      <Lock className="h-4 w-4 text-[#687389]" />
                    ) : null}
                  </div>
                  <h4 className="text-sm font-bold text-white">{lvl.role}</h4>
                  <div className="flex flex-wrap gap-1">
                    {lvl.skills.map((s) => (
                      <span
                        key={s}
                        className="rounded bg-[#0D1117] px-1.5 py-0.5 font-mono text-[10px] text-[#CBD5E1] border border-white/[0.06]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-[#9AA4B8]">
                    Capstone: <strong className="text-white">{lvl.capstone}</strong>
                  </p>
                </div>
                <div className="space-y-2">
                  <Progress value={lvl.progress} />
                  <Button asChild size="sm" variant="secondary" className="w-full h-7 text-xs">
                    <Link href={lvl.href}>
                      Open Stage <ArrowRight className="h-3 w-3" />
                    </Link>
                  </Button>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Interactive Prerequisite Skill Tree */}
      <Card className="p-5 space-y-3 bg-[#151A24]">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-[#C4B5FD]" />
            SQL Prerequisite Skill Tree
          </h3>
          <span className="text-[11px] text-[#9AA4B8]">Master left → unlock right</span>
        </div>
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {SKILL_TREE.map((node) => (
            <div
              key={node.id}
              className="rounded-xl border p-3 flex items-center justify-between gap-2"
              style={{
                borderColor: node.mastered ? "rgba(34,197,94,0.45)" : "var(--border-subtle)",
                backgroundColor: node.mastered ? "rgba(34,197,94,0.1)" : "var(--bg-editor)",
              }}
            >
              <div>
                <p className="text-xs font-bold text-white">{node.label}</p>
                <p className="text-[10px] font-mono text-[#9AA4B8]">
                  Prereq: {node.prereq}
                </p>
              </div>
              {node.mastered ? (
                <Sparkles className="h-4 w-4 text-[#4ADE80] shrink-0" />
              ) : (
                <Lock className="h-3.5 w-3.5 text-[#687389] shrink-0" />
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
