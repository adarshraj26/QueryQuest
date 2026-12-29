"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Award, CheckCircle2, Flame } from "lucide-react";

/**
 * Tactile magnetic cursor pull + sliding sheen glint button wrapper.
 */
export function MagneticButton({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement | null>(null);
  const [offset, setOffset] = React.useState({ x: 0, y: 0 });

  return (
    <motion.div
      ref={ref}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: "spring", stiffness: 360, damping: 22 }}
      onPointerMove={(e) => {
        if (!ref.current) return;
        const r = ref.current.getBoundingClientRect();
        setOffset({
          x: ((e.clientX - r.left) / r.width - 0.5) * 7,
          y: ((e.clientY - r.top) / r.height - 0.5) * 5,
        });
      }}
      onPointerLeave={() => setOffset({ x: 0, y: 0 })}
      className={`inline-block qq-sheen-btn rounded-lg ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Mechanical airport-flip rolling odometer counter for XP, KPIs, and row counts.
 */
export function RollingOdometer({
  value,
  suffix = "",
  prefix = "",
  className = "",
}: {
  value: number;
  suffix?: string;
  prefix?: string;
  className?: string;
}) {
  const [shown, setShown] = React.useState(value);

  React.useEffect(() => {
    const startVal = shown;
    const diff = value - startVal;
    if (diff === 0) return;
    const startTime = performance.now();
    const duration = 520;
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setShown(Math.round(startVal + diff * eased));
      if (p < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <span className={`inline-block tabular-nums ${className}`}>
      {prefix}
      {shown.toLocaleString()}
      {suffix}
    </span>
  );
}

/**
 * Dynamic Streak Flame that morphs temperature & ember sparks with streak length!
 * 1d = Warm Amber · 7d = Blazing Orange · 30d = Violet/Blue Plasma
 */
export function StreakFlameVfx({ days }: { days: number }) {
  const tier =
    days >= 30
      ? { color: "#38BDF8", glow: "rgba(56,189,248,0.55)", ember: "#C084FC" }
      : days >= 7
      ? { color: "#FB923C", glow: "rgba(251,146,60,0.55)", ember: "#FACC15" }
      : { color: "#FBBF24", glow: "rgba(251,191,36,0.45)", ember: "#F59E0B" };

  return (
    <span className="relative inline-flex items-center justify-center">
      {days >= 1 && (
        <>
          <span
            aria-hidden="true"
            className="qq-ember absolute -top-1 left-1 h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: tier.ember, animationDelay: "0s" }}
          />
          <span
            aria-hidden="true"
            className="qq-ember absolute -top-1 right-1 h-1 w-1 rounded-full"
            style={{ backgroundColor: tier.color, animationDelay: "0.55s" }}
          />
        </>
      )}
      <motion.span
        animate={{ scale: [1, 1.12, 0.96, 1.06, 1], rotate: [-2, 2, -1, 1, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        style={{ filter: `drop-shadow(0 0 8px ${tier.glow})` }}
      >
        <Flame className="h-5 w-5" style={{ color: tier.color }} />
      </motion.span>
    </span>
  );
}

/**
 * Kinetic emerald ACCEPTED / PASSED stamp slamming over result headers!
 */
export function AcceptedStampOverlay({
  show,
  label = "ACCEPTED",
}: {
  show: boolean;
  label?: string;
}) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ scale: 2.2, opacity: 0, rotate: -18 }}
          animate={{ scale: 1, opacity: 1, rotate: -6 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 20 }}
          className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#22C55E] bg-[#22C55E]/15 px-3 py-1 font-mono text-xs font-black tracking-widest text-[#4ADE80] shadow-[0_0_24px_rgba(34,197,94,0.35)]"
        >
          <CheckCircle2 className="h-4 w-4" />
          {label}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * 3D Spinning Medal + Radial Shockwave Modal when unlocking an achievement or big milestone!
 */
export function LevelUpShockwaveModal({
  title,
  subtitle,
  onClose,
}: {
  title: string | null;
  subtitle?: string;
  onClose: () => void;
}) {
  React.useEffect(() => {
    if (!title) return;
    try {
      void confetti({
        particleCount: 75,
        spread: 80,
        origin: { y: 0.5 },
        colors: ["#8B5CF6", "#22D3EE", "#22C55E", "#FBBF24"],
      });
    } catch {
      // Ignore
    }
    const t = setTimeout(onClose, 3800);
    return () => clearTimeout(t);
  }, [title, onClose]);

  return (
    <AnimatePresence>
      {title && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/55 backdrop-blur-xs p-4 cursor-pointer"
        >
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: "spring", stiffness: 280, damping: 20 }}
            className="relative flex flex-col items-center gap-3 rounded-3xl border-2 border-[#8B5CF6] bg-[#151A24] px-10 py-8 text-center shadow-2xl"
          >
            {/* Expanding Shockwave Ring */}
            <motion.span
              aria-hidden="true"
              initial={{ scale: 0.5, opacity: 0.9 }}
              animate={{ scale: 2.3, opacity: 0 }}
              transition={{ duration: 1.1, repeat: Infinity }}
              className="pointer-events-none absolute inset-0 rounded-3xl border-2 border-[#22D3EE]"
            />
            <motion.div
              animate={{ rotateY: 360 }}
              transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
              className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#22D3EE] text-white shadow-lg"
            >
              <Award className="h-9 w-9" />
            </motion.div>
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#22D3EE]">
              Achievement Unlocked
            </p>
            <h3 className="text-xl font-bold text-white">{title}</h3>
            {subtitle && <p className="text-xs text-[#9AA4B8]">{subtitle}</p>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Live terminal typewriter animation for SQL hints.
 */
export function TypewriterHint({ text }: { text: string }) {
  const [count, setCount] = React.useState(0);

  React.useEffect(() => {
    const startId = requestAnimationFrame(() => setCount(0));
    const timer = setInterval(() => {
      setCount((c) => {
        if (c >= text.length) {
          clearInterval(timer);
          return c;
        }
        return c + 2;
      });
    }, 18);
    return () => {
      cancelAnimationFrame(startId);
      clearInterval(timer);
    };
  }, [text]);

  return (
    <span>
      {text.slice(0, count)}
      {count < text.length && (
        <span className="inline-block w-1.5 h-3.5 bg-[#FBBF24] ml-0.5 animate-pulse align-middle" />
      )}
    </span>
  );
}

/**
 * Subtle glowing audio-wave equalizer ring that reacts whenever QueryQuest plays a sound effect!
 */
export function SoundEqualizerPulse() {
  const [pulseKey, setPulseKey] = React.useState(0);

  React.useEffect(() => {
    const onPlay = () => setPulseKey((k) => k + 1);
    window.addEventListener("queryquest-sound-play", onPlay);
    return () => window.removeEventListener("queryquest-sound-play", onPlay);
  }, []);

  if (pulseKey === 0) return null;

  return (
    <span
      key={pulseKey}
      aria-hidden="true"
      className="pointer-events-none inline-flex items-end gap-[2px] h-3"
    >
      {[0, 1, 2].map((bar) => (
        <motion.span
          key={bar}
          initial={{ height: "100%" }}
          animate={{ height: ["100%", "35%", "80%", "20%"] }}
          transition={{ duration: 0.45, delay: bar * 0.06 }}
          className="w-[2px] rounded-full bg-[#22D3EE]"
        />
      ))}
    </span>
  );
}
