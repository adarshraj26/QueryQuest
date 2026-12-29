"use client";

import * as React from "react";
import { Award, Copy, Download, Flame, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Button } from "@/components/ui/button";
import { playSuccessChime } from "@/lib/sound-fx";

interface ShareableMasteryCardProps {
  name: string;
  levelTitle: string;
  totalXp: number;
  questionsSolved: number;
  currentStreak: number;
  pgMasteryPct?: number;
  mysqlMasteryPct?: number;
}

export function ShareableMasteryCard({
  name,
  levelTitle,
  totalXp,
  questionsSolved,
  currentStreak,
  pgMasteryPct = 68,
  mysqlMasteryPct = 45,
}: ShareableMasteryCardProps) {
  const { theme } = useTheme();
  const primary = theme.colors.accentPrimary;
  const secondary = theme.colors.accentSecondary;

  const handleCopySummary = async () => {
    const summary = `QueryQuest SQL Mastery — ${name} | ${levelTitle} (${totalXp} XP) | ${questionsSolved} solved | ${currentStreak}-day streak | PostgreSQL ${pgMasteryPct}% · MySQL ${mysqlMasteryPct}%`;
    await navigator.clipboard.writeText(summary);
    toast.success("Shareable SQL summary copied!");
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 960;
    canvas.height = 500;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = theme.colors.bgMain;
    ctx.fillRect(0, 0, 960, 500);

    const grad = ctx.createLinearGradient(0, 0, 960, 500);
    grad.addColorStop(0, `${primary}44`);
    grad.addColorStop(1, `${secondary}22`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 960, 500);

    ctx.strokeStyle = primary;
    ctx.lineWidth = 4;
    ctx.strokeRect(24, 24, 912, 452);

    ctx.fillStyle = secondary;
    ctx.font = "bold 22px monospace";
    ctx.fillText("QUERYQUEST · VERIFIED SQL MASTERY CARD", 64, 88);

    ctx.fillStyle = theme.mode === "light" ? "#0f172a" : "#ffffff";
    ctx.font = "bold 46px sans-serif";
    ctx.fillText(name, 64, 165);

    ctx.fillStyle = primary;
    ctx.font = "bold 26px sans-serif";
    ctx.fillText(`${levelTitle}  ·  ${totalXp} XP`, 64, 212);

    ctx.fillStyle = theme.mode === "light" ? "#334155" : "#cbd5e1";
    ctx.font = "22px monospace";
    ctx.fillText(`Solved: ${questionsSolved}    Streak: ${currentStreak} days`, 64, 286);
    ctx.fillText(`PostgreSQL Mastery: ${pgMasteryPct}%    MySQL 8.0 Mastery: ${mysqlMasteryPct}%`, 64, 336);

    ctx.fillStyle = primary;
    ctx.fillRect(64, 380, Math.round(360 * (pgMasteryPct / 100)), 14);
    ctx.fillStyle = secondary;
    ctx.fillRect(460, 380, Math.round(360 * (mysqlMasteryPct / 100)), 14);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `queryquest-${name.toLowerCase().replace(/\s+/g, "-")}-mastery.png`;
    a.click();
    playSuccessChime();
    toast.success("Downloaded SQL Mastery Card PNG!");
  };

  return (
    <div
      className="rounded-2xl border-2 p-6 space-y-5 relative overflow-hidden"
      style={{
        borderColor: primary,
        background: `linear-gradient(135deg, color-mix(in srgb, ${primary} 12%, var(--bg-card)), color-mix(in srgb, ${secondary} 8%, var(--bg-card)))`,
        boxShadow: `4px 4px 0 ${primary}44`,
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#22D3EE]">
            <Award className="h-3.5 w-3.5" /> QueryQuest Certificate Card
          </p>
          <h2 className="text-2xl font-bold text-white">{name}</h2>
          <p className="text-sm font-semibold" style={{ color: primary }}>
            {levelTitle} · {totalXp} XP
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" onClick={handleCopySummary}>
            <Copy className="h-3.5 w-3.5" /> Copy Summary
          </Button>
          <Button size="sm" onClick={handleDownloadPng}>
            <Download className="h-3.5 w-3.5" /> Download PNG
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
        <div
          className="rounded-xl border p-3 transition-transform hover:-translate-y-0.5"
          style={{
            borderColor: theme.mode === "light" ? "rgba(124, 58, 237, 0.22)" : "rgba(139, 92, 246, 0.28)",
            background:
              theme.mode === "light"
                ? "linear-gradient(145deg, rgba(245, 243, 255, 0.96), rgba(237, 233, 254, 0.72))"
                : "linear-gradient(145deg, rgba(139, 92, 246, 0.14), rgba(13, 17, 23, 0.9))",
          }}
        >
          <div
            className="text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: theme.mode === "light" ? "#6D28D9" : "#C4B5FD" }}
          >
            Solved
          </div>
          <div
            className="font-mono text-lg font-bold mt-0.5"
            style={{ color: theme.mode === "light" ? "#4C1D95" : "#EDE9FE" }}
          >
            {questionsSolved}
          </div>
        </div>
        <div
          className="rounded-xl border p-3 transition-transform hover:-translate-y-0.5"
          style={{
            borderColor: theme.mode === "light" ? "rgba(217, 119, 6, 0.24)" : "rgba(245, 158, 11, 0.3)",
            background:
              theme.mode === "light"
                ? "linear-gradient(145deg, rgba(255, 251, 235, 0.98), rgba(254, 243, 199, 0.75))"
                : "linear-gradient(145deg, rgba(245, 158, 11, 0.14), rgba(13, 17, 23, 0.9))",
          }}
        >
          <div
            className="text-[10px] font-semibold uppercase tracking-wider flex items-center justify-center gap-1"
            style={{ color: theme.mode === "light" ? "#B45309" : "#FDE68A" }}
          >
            <Flame className="h-3 w-3 text-[#F59E0B]" /> Streak
          </div>
          <div
            className="font-mono text-lg font-bold mt-0.5"
            style={{ color: theme.mode === "light" ? "#92400E" : "#FBBF24" }}
          >
            {currentStreak}d
          </div>
        </div>
        <div
          className="rounded-xl border p-3 transition-transform hover:-translate-y-0.5"
          style={{
            borderColor: theme.mode === "light" ? "rgba(2, 132, 199, 0.22)" : "rgba(56, 189, 248, 0.28)",
            background:
              theme.mode === "light"
                ? "linear-gradient(145deg, rgba(240, 249, 255, 0.98), rgba(224, 242, 254, 0.75))"
                : "linear-gradient(145deg, rgba(56, 189, 248, 0.14), rgba(13, 17, 23, 0.9))",
          }}
        >
          <div
            className="text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: theme.mode === "light" ? "#0369A1" : "#BAE6FD" }}
          >
            PostgreSQL
          </div>
          <div
            className="font-mono text-lg font-bold mt-0.5"
            style={{ color: theme.mode === "light" ? "#0C4A6E" : "#7DD3FC" }}
          >
            {pgMasteryPct}%
          </div>
        </div>
        <div
          className="rounded-xl border p-3 transition-transform hover:-translate-y-0.5"
          style={{
            borderColor: theme.mode === "light" ? "rgba(234, 88, 12, 0.22)" : "rgba(251, 146, 60, 0.28)",
            background:
              theme.mode === "light"
                ? "linear-gradient(145deg, rgba(255, 247, 237, 0.98), rgba(255, 237, 213, 0.75))"
                : "linear-gradient(145deg, rgba(251, 146, 60, 0.14), rgba(13, 17, 23, 0.9))",
          }}
        >
          <div
            className="text-[10px] font-semibold uppercase tracking-wider"
            style={{ color: theme.mode === "light" ? "#C2410C" : "#FED7AA" }}
          >
            MySQL 8.0
          </div>
          <div
            className="font-mono text-lg font-bold mt-0.5"
            style={{ color: theme.mode === "light" ? "#9A3412" : "#FDBA74" }}
          >
            {mysqlMasteryPct}%
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1.5 text-[11px] text-[#9AA4B8]">
        <Sparkles className="h-3.5 w-3.5" style={{ color: secondary }} />
        Theme-synced export — share your progress on LinkedIn, GitHub, or your portfolio.
      </div>
    </div>
  );
}
