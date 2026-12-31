"use client";

import * as React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Lock, Shield, Sparkles } from "lucide-react";

interface RoadmapModuleNode {
  slug: string;
  title: string;
  orderIndex: number;
  completedLessons: number;
  totalLessons: number;
}

export function QuestRoadmapStrip({
  modules,
  streakDays = 0,
}: {
  modules: RoadmapModuleNode[];
  streakDays?: number;
}) {
  const freezeTokens = Math.max(0, Math.floor(streakDays / 7));

  return (
    <div className="qq-glaze-dark-panel p-5 sm:p-6 space-y-4 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#FF5512]" />
          <h2 className="text-sm font-semibold tracking-tight text-white">SQL Skill Quest Roadmap</h2>
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-sky-300">
          <Shield className="h-3.5 w-3.5" />
          Streak Freezes: {freezeTokens}
          <span className="opacity-70 font-normal">(1 earned / 7d streak)</span>
        </div>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1">
        {modules.map((m, idx) => {
          const pct = m.totalLessons > 0 ? Math.round((m.completedLessons / m.totalLessons) * 100) : 0;
          const isDone = pct === 100 && m.totalLessons > 0;
          const prevDone = idx === 0 || (modules[idx - 1].completedLessons > 0 || m.completedLessons > 0);
          const waveOffset = idx % 2 === 0 ? "translate-y-0" : "translate-y-2";

          return (
            <React.Fragment key={m.slug}>
              <motion.div
                whileHover={{ y: -3, scale: 1.04 }}
                className={`shrink-0 ${waveOffset}`}
              >
                <Link
                  href={`/learn/${m.slug}`}
                  className="flex flex-col items-center gap-1.5 w-[92px] text-center group"
                >
                  <div
                    className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 font-mono text-sm font-bold transition-shadow"
                    style={{
                      borderColor: isDone
                        ? "#22C55E"
                        : prevDone
                        ? "#FF5512"
                        : "rgba(255,255,255,0.16)",
                      backgroundColor: isDone
                        ? "rgba(34, 197, 94, 0.18)"
                        : prevDone
                        ? "rgba(255, 85, 18, 0.2)"
                        : "rgba(255,255,255,0.05)",
                      color: isDone
                        ? "#4ADE80"
                        : prevDone
                        ? "#FFB18A"
                        : "#94A3B8",
                    }}
                  >
                    {isDone ? (
                      <Check className="h-5 w-5" />
                    ) : prevDone ? (
                      m.orderIndex
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </div>
                  <span className="text-[10.5px] font-medium text-slate-300 group-hover:text-white line-clamp-1">
                    {m.title}
                  </span>
                  <span className="font-mono text-[9.5px] text-slate-400">
                    {m.completedLessons}/{m.totalLessons}
                  </span>
                </Link>
              </motion.div>
              {idx < modules.length - 1 && (
                <div
                  className="h-0.5 w-6 shrink-0 rounded-full"
                  style={{
                    backgroundColor: isDone ? "#22C55E" : "rgba(255,255,255,0.12)",
                  }}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
