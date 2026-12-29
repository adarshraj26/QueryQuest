"use client";

import * as React from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { useTheme } from "@/components/theme/ThemeProvider";

/**
 * Interactive HTML5 Canvas Particle Constellation Mesh.
 * Connects nearby dots subtly and gently drifts away/toward cursor motion.
 * Automatically disables on reduced-motion and lowers opacity in light mode.
 */
export function InteractiveConstellationBg() {
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const { theme } = useTheme();

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const count = Math.min(22, Math.max(12, Math.floor((width * height) / 68000)));
    const mouse = { x: -9999, y: -9999 };

    const dots = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: 1.2 + Math.random() * 1.4,
    }));

    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -9999;
      mouse.y = -9999;
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);

    let rafId = 0;
    let lastFrame = 0;
    const FRAME_INTERVAL_MS = 34; // ~30fps cap to keep clicks & scrolls silky fast
    const primary = theme.colors.accentPrimary;
    const secondary = theme.colors.accentSecondary;
    const baseAlpha = theme.mode === "light" ? 0.14 : 0.22;

    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (document.hidden || now - lastFrame < FRAME_INTERVAL_MS) return;
      lastFrame = now;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < dots.length; i++) {
        const d = dots[i];
        d.x += d.vx;
        d.y += d.vy;
        if (d.x < 0 || d.x > width) d.vx *= -1;
        if (d.y < 0 || d.y > height) d.vy *= -1;

        const dxM = mouse.x - d.x;
        const dyM = mouse.y - d.y;
        const distM = Math.hypot(dxM, dyM);
        if (distM < 130 && distM > 0) {
          d.x -= (dxM / distM) * 0.45;
          d.y -= (dyM / distM) * 0.45;
        }

        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = i % 2 === 0 ? primary : secondary;
        ctx.globalAlpha = baseAlpha + 0.18;
        ctx.fill();

        for (let j = i + 1; j < dots.length; j++) {
          const d2 = dots[j];
          const dist = Math.hypot(d.x - d2.x, d.y - d2.y);
          if (dist < 135) {
            ctx.beginPath();
            ctx.moveTo(d.x, d.y);
            ctx.lineTo(d2.x, d2.y);
            ctx.strokeStyle = primary;
            ctx.globalAlpha = (1 - dist / 135) * baseAlpha;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, [theme.colors.accentPrimary, theme.colors.accentSecondary, theme.mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-75"
    />
  );
}

/**
 * Razor-thin glowing gradient scroll progress ribbon along the top viewport edge.
 */
export function ScrollProgressRibbon() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{
        scaleX,
        transformOrigin: "left",
        background:
          "linear-gradient(90deg, var(--accent-primary), var(--accent-secondary), #22C55E)",
      }}
      className="pointer-events-none fixed top-0 left-0 right-0 z-[70] h-[2.5px] opacity-90"
    />
  );
}

/**
 * Organic slow-breathing SVG liquid wave backdrop synced to active theme colors.
 */
export function MorphingLiquidBlob({ className = "" }: { className?: string }) {
  return (
    <motion.svg
      aria-hidden="true"
      viewBox="0 0 600 260"
      className={`pointer-events-none absolute -z-0 opacity-30 ${className}`}
      animate={{ scale: [1, 1.06, 1], x: [0, 12, 0] }}
      transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
    >
      <defs>
        <linearGradient id="qq-blob-grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="var(--accent-primary)" stopOpacity="0.5" />
          <stop offset="100%" stopColor="var(--accent-secondary)" stopOpacity="0.25" />
        </linearGradient>
      </defs>
      <motion.path
        fill="url(#qq-blob-grad)"
        animate={{
          d: [
            "M45,140 C95,40 240,10 340,70 C440,130 560,60 580,150 C600,240 420,250 300,235 C180,220 -5,240 45,140 Z",
            "M35,120 C120,25 260,55 370,40 C480,25 570,115 565,180 C560,245 390,225 270,245 C150,265 -15,215 35,120 Z",
            "M45,140 C95,40 240,10 340,70 C440,130 560,60 580,150 C600,240 420,250 300,235 C180,220 -5,240 45,140 Z",
          ],
        }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.svg>
  );
}
