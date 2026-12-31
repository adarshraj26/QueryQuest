"use client";

import * as React from "react";
import {
  Check,
  Copy,
  Download,
  Flame,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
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

type CardVariant = "obsidian" | "sky" | "holo";

const VARIANTS: Array<{
  id: CardVariant;
  label: string;
  swatch: string;
}> = [
  {
    id: "obsidian",
    label: "Obsidian",
    swatch: "linear-gradient(135deg, #12151b 0%, #242b38 100%)",
  },
  {
    id: "sky",
    label: "Glaze Sky",
    swatch: "linear-gradient(135deg, #dbe3ee 0%, #f8fbff 100%)",
  },
  {
    id: "holo",
    label: "Holo Foil",
    swatch: "linear-gradient(135deg, #6366f1 0%, #ec4899 50%, #ff5512 100%)",
  },
];

function computeSerial(name: string, totalXp: number): string {
  let hash = 2166136261;
  const seed = `${name.trim().toLowerCase()}-${totalXp}`;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const code = ((hash >>> 0) % 900000 + 100000).toString(16).toUpperCase().padStart(6, "0");
  return `QQ-2026-${code}`;
}

function parseLevelNum(levelTitle: string): string {
  const m = levelTitle.match(/Level\s+(\d+)/i);
  return m ? m[1] : "1";
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function ShareableMasteryCard({
  name,
  levelTitle,
  totalXp,
  questionsSolved,
  currentStreak,
  pgMasteryPct = 0,
  mysqlMasteryPct = 0,
}: ShareableMasteryCardProps) {
  const [variant, setVariant] = React.useState<CardVariant>("obsidian");
  const [copied, setCopied] = React.useState(false);
  const [tilt, setTilt] = React.useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const serial = React.useMemo(() => computeSerial(name, totalXp), [name, totalXp]);
  const levelNum = React.useMemo(() => parseLevelNum(levelTitle), [levelTitle]);
  const issuedDate = React.useMemo(() => {
    try {
      return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric" }).format(
        new Date()
      );
    } catch {
      return "2026";
    }
  }, []);

  const isLight = variant === "sky";
  const isHolo = variant === "holo";

  const linkedInCaption = `Just reached ${levelTitle} (${totalXp} XP) on QueryQuest!\n\n📊 SQL Progress Snapshot:\n• Challenges Solved: ${questionsSolved}\n• Active Streak: ${currentStreak} days\n• PostgreSQL Mastery: ${pgMasteryPct}%\n• MySQL 8.0 Mastery: ${mysqlMasteryPct}%\n\nPracticing real dual-engine SQL queries every day. #SQL #PostgreSQL #MySQL #DataAnalytics #LearningInPublic`;

  const handleCopySummary = async () => {
    const summary = `QueryQuest Verified SQL Credential — ${name} | ${levelTitle} (${totalXp} XP) | ${questionsSolved} solved | ${currentStreak}-day streak | PostgreSQL ${pgMasteryPct}% · MySQL 8.0 ${mysqlMasteryPct}% | ID: ${serial}`;
    await navigator.clipboard.writeText(summary);
    setCopied(true);
    toast.success("Credential summary copied to clipboard!");
    setTimeout(() => setCopied(false), 1800);
  };

  const handleShareLinkedIn = async () => {
    try {
      await navigator.clipboard.writeText(linkedInCaption);
    } catch {
      // ignore clipboard errors
    }
    toast.success("LinkedIn post caption copied! Attach your downloaded PNG to post.");
    window.open(
      "https://www.linkedin.com/feed/?shareActive=true",
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleDownloadPng = () => {
    // High-resolution 2x LinkedIn / OpenGraph card (1200x630 logical -> 2400x1260 px)
    const W = 1200;
    const H = 630;
    const scale = 2;
    const canvas = document.createElement("canvas");
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.scale(scale, scale);

    // Background base
    const outerBg = isLight ? "#e5ecf5" : "#07090d";
    ctx.fillStyle = outerBg;
    ctx.fillRect(0, 0, W, H);

    // Main pass card container
    const pad = 34;
    const cw = W - pad * 2;
    const ch = H - pad * 2;
    ctx.save();
    drawRoundedRect(ctx, pad, pad, cw, ch, 40);
    ctx.clip();

    if (isLight) {
      const bgGrad = ctx.createLinearGradient(pad, pad, W - pad, H - pad);
      bgGrad.addColorStop(0, "#ffffff");
      bgGrad.addColorStop(0.55, "#f4f7fb");
      bgGrad.addColorStop(1, "#e7eff9");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(pad, pad, cw, ch);
    } else if (isHolo) {
      const bgGrad = ctx.createLinearGradient(pad, pad, W - pad, H - pad);
      bgGrad.addColorStop(0, "#0f1022");
      bgGrad.addColorStop(0.45, "#17112c");
      bgGrad.addColorStop(1, "#1e1220");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(pad, pad, cw, ch);

      // Subtle holographic aurora ribbons
      const r1 = ctx.createRadialGradient(220, 120, 10, 220, 120, 420);
      r1.addColorStop(0, "rgba(99, 102, 241, 0.36)");
      r1.addColorStop(1, "rgba(99, 102, 241, 0)");
      ctx.fillStyle = r1;
      ctx.fillRect(pad, pad, cw, ch);

      const r2 = ctx.createRadialGradient(980, 160, 10, 980, 160, 400);
      r2.addColorStop(0, "rgba(236, 72, 153, 0.32)");
      r2.addColorStop(1, "rgba(236, 72, 153, 0)");
      ctx.fillStyle = r2;
      ctx.fillRect(pad, pad, cw, ch);

      const r3 = ctx.createRadialGradient(840, 500, 10, 840, 500, 360);
      r3.addColorStop(0, "rgba(255, 85, 18, 0.32)");
      r3.addColorStop(1, "rgba(255, 85, 18, 0)");
      ctx.fillStyle = r3;
      ctx.fillRect(pad, pad, cw, ch);
    } else {
      const bgGrad = ctx.createLinearGradient(pad, pad, W - pad, H - pad);
      bgGrad.addColorStop(0, "#10131b");
      bgGrad.addColorStop(0.65, "#12151b");
      bgGrad.addColorStop(1, "#0b0e14");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(pad, pad, cw, ch);

      // Signature Glaze tangerine + cobalt ambient glows
      const g1 = ctx.createRadialGradient(980, 120, 20, 980, 120, 420);
      g1.addColorStop(0, "rgba(34, 68, 255, 0.34)");
      g1.addColorStop(1, "rgba(34, 68, 255, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(pad, pad, cw, ch);

      const g2 = ctx.createRadialGradient(200, 480, 20, 200, 480, 340);
      g2.addColorStop(0, "rgba(255, 85, 18, 0.2)");
      g2.addColorStop(1, "rgba(255, 85, 18, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(pad, pad, cw, ch);
    }

    // Fine architectural grid texture
    ctx.strokeStyle = isLight ? "rgba(17,20,24,0.035)" : "rgba(255,255,255,0.035)";
    ctx.lineWidth = 1;
    for (let x = pad; x < W - pad; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, pad);
      ctx.lineTo(x, H - pad);
      ctx.stroke();
    }
    for (let y = pad; y < H - pad; y += 48) {
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(W - pad, y);
      ctx.stroke();
    }

    // Top-row brand wordmark
    ctx.fillStyle = isLight ? "#111418" : "#f4f7fb";
    ctx.font = "italic bold 34px Georgia, serif";
    ctx.fillText("QueryQuest", 90, 108);
    const wmW = ctx.measureText("QueryQuest").width;
    ctx.fillStyle = "#ff5512";
    ctx.beginPath();
    ctx.arc(90 + wmW + 9, 102, 5, 0, Math.PI * 2);
    ctx.fill();

    // Verified credential pill on right
    drawRoundedRect(ctx, 848, 76, 260, 40, 20);
    ctx.fillStyle = isLight ? "rgba(17,20,24,0.06)" : "rgba(255,255,255,0.08)";
    ctx.fill();
    ctx.strokeStyle = isLight ? "rgba(17,20,24,0.12)" : "rgba(255,255,255,0.14)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = isLight ? "#111418" : "#f4f7fb";
    ctx.font = "600 13px ui-monospace, monospace";
    ctx.fillText(`VERIFIED · ${serial}`, 872, 101);

    // Subtitle label
    ctx.fillStyle = "#ff5512";
    ctx.font = "700 14px ui-monospace, monospace";
    ctx.fillText("DUAL-ENGINE SQL MASTERY CREDENTIAL", 90, 186);

    // Recipient name
    ctx.fillStyle = isLight ? "#111418" : "#ffffff";
    ctx.font = "600 66px system-ui, -apple-system, sans-serif";
    const displayName = name.length > 22 ? `${name.slice(0, 21)}…` : name;
    ctx.fillText(displayName, 90, 256);

    // Level & XP pill line
    ctx.fillStyle = isLight ? "#4b5565" : "#cbd5e1";
    ctx.font = "500 24px system-ui, -apple-system, sans-serif";
    ctx.fillText(`${levelTitle}   ·   ${totalXp.toLocaleString()} XP`, 90, 302);

    // PostgreSQL & MySQL timeline bars
    const barX = 90;
    const barW = 540;
    const drawMeter = (label: string, pct: number, y: number, color: string) => {
      ctx.fillStyle = isLight ? "#111418" : "#e2e8f0";
      ctx.font = "600 16px system-ui, sans-serif";
      ctx.fillText(label, barX, y);
      ctx.fillStyle = isLight ? "#4b5565" : "#94a3b8";
      ctx.font = "600 16px ui-monospace, monospace";
      const pctText = `${pct}%`;
      const tw = ctx.measureText(pctText).width;
      ctx.fillText(pctText, barX + barW - tw, y);

      drawRoundedRect(ctx, barX, y + 12, barW, 12, 6);
      ctx.fillStyle = isLight ? "rgba(17,20,24,0.08)" : "rgba(255,255,255,0.1)";
      ctx.fill();

      const fw = Math.max(pct > 0 ? 18 : 0, Math.round(barW * (pct / 100)));
      if (fw > 0) {
        drawRoundedRect(ctx, barX, y + 12, fw, 12, 6);
        ctx.fillStyle = color;
        ctx.fill();
      }
      // Playhead notch
      ctx.fillStyle = color;
      drawRoundedRect(ctx, barX + fw - 3, y + 7, 6, 22, 3);
      ctx.fill();
    };

    drawMeter("PostgreSQL", pgMasteryPct, 368, "#2b59ff");
    drawMeter("MySQL 8.0", mysqlMasteryPct, 428, "#ff5512");

    // Right column: Verified Seal Emblem
    const sx = 950;
    const sy = 258;
    const sealRing = ctx.createLinearGradient(sx - 92, sy - 92, sx + 92, sy + 92);
    sealRing.addColorStop(0, isHolo ? "#a855f7" : "#2b59ff");
    sealRing.addColorStop(0.5, isHolo ? "#ec4899" : "#ff5512");
    sealRing.addColorStop(1, "#ff8b42");
    ctx.beginPath();
    ctx.arc(sx, sy, 88, 0, Math.PI * 2);
    ctx.strokeStyle = sealRing;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sx, sy, 74, 0, Math.PI * 2);
    ctx.fillStyle = isLight ? "rgba(255,255,255,0.9)" : "rgba(255,255,255,0.06)";
    ctx.fill();
    ctx.strokeStyle = isLight ? "rgba(17,20,24,0.09)" : "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = "#ff5512";
    ctx.font = "700 13px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.fillText("LEVEL", sx, sy - 22);
    ctx.fillStyle = isLight ? "#111418" : "#ffffff";
    ctx.font = "700 60px system-ui, sans-serif";
    ctx.fillText(levelNum, sx, sy + 28);
    ctx.fillStyle = isLight ? "#4b5565" : "#94a3b8";
    ctx.font = "600 12px ui-monospace, monospace";
    ctx.fillText("SQL RANK", sx, sy + 50);
    ctx.textAlign = "left";

    // Right column compact stat pills
    const drawStatPill = (x: number, label: string, val: string) => {
      drawRoundedRect(ctx, x, 376, 134, 72, 18);
      ctx.fillStyle = isLight ? "rgba(17,20,24,0.04)" : "rgba(255,255,255,0.06)";
      ctx.fill();
      ctx.strokeStyle = isLight ? "rgba(17,20,24,0.08)" : "rgba(255,255,255,0.1)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.textAlign = "center";
      ctx.fillStyle = isLight ? "#4b5565" : "#94a3b8";
      ctx.font = "600 11px ui-monospace, monospace";
      ctx.fillText(label, x + 67, 400);
      ctx.fillStyle = isLight ? "#111418" : "#ffffff";
      ctx.font = "700 28px system-ui, sans-serif";
      ctx.fillText(val, x + 67, 434);
      ctx.textAlign = "left";
    };
    drawStatPill(806, "SOLVED", String(questionsSolved));
    drawStatPill(958, "STREAK", `${currentStreak}d`);

    // Dashed credential perforation line
    const divY = 496;
    ctx.save();
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = isLight ? "rgba(17,20,24,0.14)" : "rgba(255,255,255,0.16)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad + 24, divY);
    ctx.lineTo(W - pad - 24, divY);
    ctx.stroke();
    ctx.restore();

    // Footer verification metadata
    ctx.fillStyle = isLight ? "#4b5565" : "#94a3b8";
    ctx.font = "500 15px ui-monospace, monospace";
    ctx.fillText(`ISSUED ${issuedDate.toUpperCase()}   ·   POSTGRESQL & MYSQL 8.0   ·   QUERYQUEST.APP`, 90, 546);

    // Decorative crisp barcode on bottom right
    const bxStart = 964;
    const widths = [3, 1.5, 4, 2, 1.5, 3, 2, 4, 1.5, 2, 3, 1.5, 3, 2, 1.5, 4, 2, 3];
    let bx = bxStart;
    ctx.fillStyle = isLight ? "rgba(17,20,24,0.65)" : "rgba(255,255,255,0.68)";
    widths.forEach((bw, idx) => {
      ctx.fillRect(bx, 524, bw, idx % 3 === 0 ? 32 : 24);
      bx += bw + 4;
    });

    ctx.restore();

    // Pass border + side ticket notches
    drawRoundedRect(ctx, pad, pad, cw, ch, 40);
    ctx.strokeStyle = isLight
      ? "rgba(17,20,24,0.1)"
      : isHolo
      ? "rgba(236,72,153,0.45)"
      : "rgba(255,255,255,0.14)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Ticket notches
    ctx.fillStyle = outerBg;
    ctx.beginPath();
    ctx.arc(pad, 496, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(W - pad, 496, 16, 0, Math.PI * 2);
    ctx.fill();

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `queryquest-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-credential.png`;
    a.click();
    playSuccessChime();
    toast.success("Downloaded 2400×1260 HD LinkedIn Credential PNG!");
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    setTilt({
      rx: (0.5 - py) * 5,
      ry: (px - 0.5) * 6,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  // Visual theme styles for the live pass preview
  const cardBgStyle: React.CSSProperties = isLight
    ? {
        background: "linear-gradient(135deg, #ffffff 0%, #f4f7fb 55%, #e7eff9 100%)",
        color: "#111418",
        borderColor: "rgba(17,20,24,0.1)",
        boxShadow: "0 30px 60px -28px rgba(24,38,78,0.28)",
      }
    : isHolo
    ? {
        background: "linear-gradient(135deg, #0f1022 0%, #17112c 48%, #1e1220 100%)",
        color: "#ffffff",
        borderColor: "rgba(236,72,153,0.4)",
        boxShadow: "0 30px 70px -26px rgba(168,85,247,0.38)",
      }
    : {
        background: "linear-gradient(135deg, #10131b 0%, #12151b 65%, #0b0e14 100%)",
        color: "#f4f7fb",
        borderColor: "rgba(255,255,255,0.12)",
        boxShadow: "0 30px 65px -24px rgba(0,0,0,0.7)",
      };

  const inkPrimary = isLight ? "#111418" : "#ffffff";
  const inkSecondary = isLight ? "#4b5565" : "#cbd5e1";
  const inkMuted = isLight ? "#6b7280" : "#8d97a8";
  const subtleBg = isLight ? "rgba(17,20,24,0.045)" : "rgba(255,255,255,0.06)";
  const subtleBorder = isLight ? "rgba(17,20,24,0.1)" : "rgba(255,255,255,0.12)";

  return (
    <div className="space-y-4">
      {/* Control Bar: Card Theme Switcher + Share / Export Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1.5 rounded-full p-1 qq-glaze-pill-control !rounded-full">
          {VARIANTS.map((v) => {
            const active = variant === v.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => setVariant(v.id)}
                className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-all cursor-pointer"
                style={
                  active
                    ? {
                        background: "#FF5512",
                        color: "#ffffff",
                        boxShadow: "0 4px 14px -4px rgba(255,85,18,0.6)",
                      }
                    : {
                        color: "var(--text-secondary)",
                      }
                }
              >
                <span
                  className="h-3 w-3 rounded-full border border-white/40 shrink-0"
                  style={{ background: v.swatch }}
                />
                {v.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopySummary}
            className="qq-glaze-pill-control inline-flex h-9 items-center gap-1.5 !rounded-xl px-3.5 text-xs font-medium cursor-pointer"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-500" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? "Copied" : "Copy Summary"}
          </button>

          <button
            type="button"
            onClick={handleShareLinkedIn}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#0A66C2] px-3.5 text-xs font-semibold text-white hover:bg-[#0958a8] transition-colors cursor-pointer keep-white"
          >
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
              <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
            </svg>
            Share on LinkedIn
          </button>

          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#FF5512] px-4 text-xs font-semibold text-white hover:bg-[#FF6A2F] transition-colors shadow-sm shadow-[#FF5512]/25 cursor-pointer keep-white"
          >
            <Download className="h-3.5 w-3.5" />
            Download HD PNG
          </button>
        </div>
      </div>

      {/* Interactive 3D-Tilt Verified Credential Pass */}
      <div
        className="relative"
        style={{ perspective: "1200px" }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div
          className="relative overflow-hidden rounded-[32px] border transition-transform duration-200 ease-out"
          style={{
            ...cardBgStyle,
            transform: tilt.active
              ? `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
              : "rotateX(0deg) rotateY(0deg)",
          }}
        >
          {/* Ambient radial blooms */}
          {!isLight && !isHolo && (
            <>
              <div
                className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-30 blur-3xl"
                style={{ background: "radial-gradient(circle, #2b59ff 0%, transparent 70%)" }}
              />
              <div
                className="pointer-events-none absolute -left-20 bottom-6 h-64 w-64 rounded-full opacity-20 blur-3xl"
                style={{ background: "radial-gradient(circle, #ff5512 0%, transparent 70%)" }}
              />
            </>
          )}
          {isHolo && (
            <>
              <div
                className="pointer-events-none absolute -left-16 -top-16 h-80 w-80 rounded-full opacity-40 blur-3xl"
                style={{ background: "radial-gradient(circle, #6366f1 0%, transparent 70%)" }}
              />
              <div
                className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full opacity-35 blur-3xl"
                style={{ background: "radial-gradient(circle, #ec4899 0%, transparent 70%)" }}
              />
              <div
                className="pointer-events-none absolute right-24 bottom-0 h-64 w-64 rounded-full opacity-30 blur-3xl"
                style={{ background: "radial-gradient(circle, #ff5512 0%, transparent 70%)" }}
              />
            </>
          )}

          {/* Architectural grid */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: isLight
                ? "linear-gradient(to right, rgba(17,20,24,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,20,24,0.035) 1px, transparent 1px)"
                : "linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />

          {/* Interactive specular glare following mouse */}
          <div
            className="pointer-events-none absolute inset-0 transition-opacity duration-300"
            style={{
              opacity: tilt.active ? 1 : 0,
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, ${
                isLight ? "rgba(255,255,255,0.72)" : "rgba(255,255,255,0.14)"
              } 0%, transparent 48%)`,
            }}
          />

          {/* Main Pass Content */}
          <div className="relative z-10 p-7 sm:p-10 space-y-8">
            {/* Top Bar: Brand Wordmark + Verified Serial */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className="qq-glaze-wordmark text-[28px] leading-none"
                style={{ color: inkPrimary }}
              >
                QueryQuest<span className="qq-glaze-wordmark-dot" />
              </span>

              <span
                className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[11px] font-semibold tracking-wider"
                style={{
                  background: subtleBg,
                  borderColor: subtleBorder,
                  color: inkPrimary,
                }}
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#ff5512]" />
                VERIFIED · {serial}
              </span>
            </div>

            {/* Body Split: Identity & Engine Meters | Crest Seal & Key Stats */}
            <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-2">
                  <p className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#ff5512]">
                    Dual-Engine SQL Mastery Credential
                  </p>
                  <h2
                    className="text-4xl sm:text-[52px] font-medium leading-[1.02] tracking-[-0.035em]"
                    style={{ color: inkPrimary }}
                  >
                    {name}
                  </h2>
                  <p
                    className="text-base sm:text-lg font-medium tabular-nums"
                    style={{ color: inkSecondary }}
                  >
                    {levelTitle} · {totalXp.toLocaleString()} XP
                  </p>
                </div>

                {/* Timeline-style Engine Meters */}
                <div className="space-y-3.5 max-w-md pt-1">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span style={{ color: inkPrimary }}>PostgreSQL</span>
                      <span className="font-mono tabular-nums" style={{ color: inkSecondary }}>
                        {pgMasteryPct}%
                      </span>
                    </div>
                    <div
                      className="relative h-2.5 w-full rounded-full"
                      style={{ background: subtleBg }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${pgMasteryPct}%`,
                          background: "#2b59ff",
                        }}
                      />
                      <span
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-1.5 rounded-full"
                        style={{ left: `${pgMasteryPct}%`, background: "#2b59ff" }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span style={{ color: inkPrimary }}>MySQL 8.0</span>
                      <span className="font-mono tabular-nums" style={{ color: inkSecondary }}>
                        {mysqlMasteryPct}%
                      </span>
                    </div>
                    <div
                      className="relative h-2.5 w-full rounded-full"
                      style={{ background: subtleBg }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${mysqlMasteryPct}%`,
                          background: "#ff5512",
                        }}
                      />
                      <span
                        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-1.5 rounded-full"
                        style={{ left: `${mysqlMasteryPct}%`, background: "#ff5512" }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column: Verified Level Seal + Stat Pills */}
              <div className="lg:col-span-5 flex flex-col items-center justify-center gap-5">
                <div
                  className="relative flex h-36 w-36 items-center justify-center rounded-full p-[3px]"
                  style={{
                    background: isHolo
                      ? "conic-gradient(from 45deg, #6366f1, #ec4899, #ff5512, #6366f1)"
                      : "conic-gradient(from 45deg, #2b59ff, #ff5512, #ff8b42, #2b59ff)",
                  }}
                >
                  <div
                    className="flex h-full w-full flex-col items-center justify-center rounded-full"
                    style={{
                      background: isLight ? "#f8fbff" : "#10131b",
                    }}
                  >
                    <span className="font-mono text-[10px] font-bold tracking-[0.2em] text-[#ff5512]">
                      LEVEL
                    </span>
                    <span
                      className="text-5xl font-semibold leading-none tracking-[-0.04em] tabular-nums"
                      style={{ color: inkPrimary }}
                    >
                      {levelNum}
                    </span>
                    <span
                      className="font-mono text-[9px] font-semibold tracking-[0.16em] mt-1"
                      style={{ color: inkMuted }}
                    >
                      SQL RANK
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 w-full max-w-[290px]">
                  <div
                    className="rounded-2xl border px-4 py-3 text-center"
                    style={{ background: subtleBg, borderColor: subtleBorder }}
                  >
                    <div
                      className="font-mono text-[10px] font-semibold uppercase tracking-wider"
                      style={{ color: inkMuted }}
                    >
                      Solved
                    </div>
                    <div
                      className="text-2xl font-semibold tabular-nums mt-0.5"
                      style={{ color: inkPrimary }}
                    >
                      {questionsSolved}
                    </div>
                  </div>
                  <div
                    className="rounded-2xl border px-4 py-3 text-center"
                    style={{ background: subtleBg, borderColor: subtleBorder }}
                  >
                    <div
                      className="font-mono text-[10px] font-semibold uppercase tracking-wider inline-flex items-center gap-1"
                      style={{ color: inkMuted }}
                    >
                      <Flame className="h-3 w-3 text-[#ff5512]" />
                      Streak
                    </div>
                    <div
                      className="text-2xl font-semibold tabular-nums mt-0.5"
                      style={{ color: inkPrimary }}
                    >
                      {currentStreak}d
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Perforation Divider with Ticket Notches */}
          <div className="relative flex items-center">
            <span
              className="absolute -left-3 h-6 w-6 rounded-full"
              style={{ background: "var(--bg-main, #0b0d12)" }}
              aria-hidden="true"
            />
            <div
              className="w-full border-t border-dashed mx-5"
              style={{ borderColor: subtleBorder }}
            />
            <span
              className="absolute -right-3 h-6 w-6 rounded-full"
              style={{ background: "var(--bg-main, #0b0d12)" }}
              aria-hidden="true"
            />
          </div>

          {/* Footer Verification Strip */}
          <div className="relative z-10 px-7 sm:px-10 py-5 flex flex-wrap items-center justify-between gap-4">
            <div
              className="font-mono text-[11px] font-medium tracking-wider flex flex-wrap items-center gap-x-3 gap-y-1"
              style={{ color: inkMuted }}
            >
              <span>ISSUED {issuedDate.toUpperCase()}</span>
              <span>·</span>
              <span>POSTGRESQL &amp; MYSQL 8.0</span>
              <span>·</span>
              <span>QUERYQUEST.APP</span>
            </div>

            {/* Crisp Geometric Verification Barcode */}
            <div className="flex items-end gap-[3px] h-6" aria-hidden="true">
              {[3, 1.5, 4, 2, 1.5, 3, 2, 4, 1.5, 2, 3, 1.5, 3, 2, 1.5, 4, 2, 3].map((w, idx) => (
                <span
                  key={idx}
                  className="rounded-[1px]"
                  style={{
                    width: `${w}px`,
                    height: idx % 3 === 0 ? "100%" : "72%",
                    background: isLight ? "rgba(17,20,24,0.65)" : "rgba(255,255,255,0.65)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <p className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
        <Sparkles className="h-3.5 w-3.5 text-[#ff5512]" />
        Hover to tilt · Switch between Obsidian, Glaze Sky, and Holo Foil · Exports at crisp 2400×1260 Retina resolution for LinkedIn, X, and GitHub.
      </p>
    </div>
  );
}
