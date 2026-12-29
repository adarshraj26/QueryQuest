"use client";

import * as React from "react";
import gsap from "gsap";
import confetti from "canvas-confetti";

/**
 * Interactive 3D Magnetic Tilt + Holographic Cursor Spotlight wrapper powered by GSAP.
 * Gives every SQL table / result / app card tactile depth without hurting readability.
 */
export function GsapTiltSpotlight({
  children,
  accentColor,
  enabled = true,
  className = "",
  style,
}: {
  children: React.ReactNode;
  accentColor: string;
  enabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) {
  const cardRef = React.useRef<HTMLDivElement | null>(null);
  const glowRef = React.useRef<HTMLDivElement | null>(null);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!enabled || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width - 0.5;
    const py = y / rect.height - 0.5;

    gsap.to(cardRef.current, {
      rotateY: px * 5.5,
      rotateX: -py * 4.5,
      transformPerspective: 1000,
      duration: 0.35,
      ease: "power2.out",
      overwrite: "auto",
    });

    if (glowRef.current) {
      glowRef.current.style.opacity = "1";
      glowRef.current.style.background = `radial-gradient(240px circle at ${x}px ${y}px, ${accentColor}26, transparent 70%)`;
    }
  };

  const handleLeave = () => {
    if (!cardRef.current) return;
    gsap.to(cardRef.current, {
      rotateY: 0,
      rotateX: 0,
      duration: 0.55,
      ease: "elastic.out(1, 0.5)",
      overwrite: "auto",
    });
    if (glowRef.current) {
      glowRef.current.style.opacity = "0";
    }
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`relative will-change-transform ${className}`}
      style={{ transformStyle: "preserve-3d", ...style }}
    >
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] opacity-0 transition-opacity duration-300"
      />
      {children}
    </div>
  );
}

/**
 * GSAP vertical plasma scanline sweeping over the DATABASE table whenever a new SQL step fires.
 */
export function GsapDataScanline({
  triggerKey,
  color,
  enabled = true,
}: {
  triggerKey: string;
  color: string;
  enabled?: boolean;
}) {
  const beamRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!enabled || !beamRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        beamRef.current,
        { yPercent: -120, opacity: 0.95 },
        {
          yPercent: 950,
          opacity: 0,
          duration: 0.95,
          ease: "power2.inOut",
        }
      );
    });
    return () => ctx.revert();
  }, [triggerKey, enabled]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-[inherit]"
    >
      <div
        ref={beamRef}
        className="h-10 w-full opacity-0"
        style={{
          background: `linear-gradient(180deg, transparent, ${color}55, transparent)`,
          borderBottom: `1.5px solid ${color}`,
          boxShadow: `0 0 18px ${color}`,
        }}
      />
    </div>
  );
}

export interface PhotonCurve {
  d: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
}

/**
 * Fiber-optic dual-layer SVG conduit with real GSAP-animated photon orbs racing along each bezier path
 * plus pulsing sonar anchor rings!
 */
export function PhotonConnectorOverlay({
  curves,
  enabled = true,
}: {
  curves: PhotonCurve[];
  enabled?: boolean;
}) {
  const pathRefs = React.useRef<Array<SVGPathElement | null>>([]);
  const orbRefs = React.useRef<Array<SVGCircleElement | null>>([]);
  const tailRefs = React.useRef<Array<SVGCircleElement | null>>([]);

  React.useEffect(() => {
    if (!enabled || curves.length === 0) return;

    const anims: gsap.core.Tween[] = [];
    curves.forEach((_, idx) => {
      const pathEl = pathRefs.current[idx];
      const orbEl = orbRefs.current[idx];
      const tailEl = tailRefs.current[idx];
      if (!pathEl || !orbEl) return;

      const totalLen = pathEl.getTotalLength();
      if (!totalLen) return;
      const state = { t: 0 };

      const tween = gsap.to(state, {
        t: 1,
        duration: 1.35,
        repeat: -1,
        ease: "power1.inOut",
        delay: idx * 0.28,
        onUpdate: () => {
          const p = pathEl.getPointAtLength(state.t * totalLen);
          orbEl.setAttribute("cx", String(p.x));
          orbEl.setAttribute("cy", String(p.y));
          if (tailEl) {
            const pTail = pathEl.getPointAtLength(Math.max(0, state.t - 0.09) * totalLen);
            tailEl.setAttribute("cx", String(pTail.x));
            tailEl.setAttribute("cy", String(pTail.y));
          }
        },
      });
      anims.push(tween);
    });

    return () => {
      anims.forEach((a) => a.kill());
    };
  }, [curves, enabled]);

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 h-full w-full overflow-visible"
    >
      <defs>
        <filter id="qq-photon-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {curves.map((c, idx) => (
        <g key={idx}>
          {/* Ambient neon conduit halo */}
          {enabled && (
            <path
              d={c.d}
              fill="none"
              stroke={c.color}
              strokeWidth={6}
              strokeOpacity={0.18}
              strokeLinecap="round"
            />
          )}

          {/* Crisp marching dashed beam */}
          <path
            ref={(el) => {
              pathRefs.current[idx] = el;
            }}
            d={c.d}
            fill="none"
            stroke={c.color}
            strokeWidth={2.2}
            strokeDasharray="6 4"
            className="qq-marching-dash"
          />

          {/* Sonar expanding anchor rings */}
          {enabled && (
            <>
              <circle
                cx={c.x1}
                cy={c.y1}
                r={5}
                fill="none"
                stroke={c.color}
                strokeWidth={1.5}
                className="qq-sonar-ring"
              />
              <circle
                cx={c.x2}
                cy={c.y2}
                r={5}
                fill="none"
                stroke={c.color}
                strokeWidth={1.5}
                className="qq-sonar-ring"
              />
            </>
          )}

          {/* Static anchor pins */}
          <circle cx={c.x1} cy={c.y1} r={4} fill={c.color} />
          <circle
            cx={c.x2}
            cy={c.y2}
            r={4}
            fill="var(--bg-main)"
            stroke={c.color}
            strokeWidth={2.2}
          />

          {/* Traveling GSAP photon comet orb + glowing tail */}
          {enabled && (
            <>
              <circle
                ref={(el) => {
                  tailRefs.current[idx] = el;
                }}
                cx={c.x1}
                cy={c.y1}
                r={3.2}
                fill={c.color}
                opacity={0.55}
                filter="url(#qq-photon-glow)"
              />
              <circle
                ref={(el) => {
                  orbRefs.current[idx] = el;
                }}
                cx={c.x1}
                cy={c.y1}
                r={4.8}
                fill="#FFFFFF"
                stroke={c.color}
                strokeWidth={2}
                filter="url(#qq-photon-glow)"
              />
            </>
          )}
        </g>
      ))}
    </svg>
  );
}

const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%*";

/**
 * Rapid cyber-decode text scramble whenever an annotation or badge changes!
 */
export function ScrambleBadgeText({ text }: { text: string }) {
  const [display, setDisplay] = React.useState(text);

  React.useEffect(() => {
    let frame = 0;
    const totalFrames = Math.min(18, Math.max(8, text.length));
    const timer = setInterval(() => {
      frame++;
      if (frame >= totalFrames) {
        setDisplay(text);
        clearInterval(timer);
        return;
      }
      const revealCount = Math.floor((frame / totalFrames) * text.length);
      const next = text
        .split("")
        .map((ch, idx) => {
          if (ch === " " || ch === "→" || ch === "·" || idx < revealCount) return ch;
          return SCRAMBLE_GLYPHS[(idx * 7 + frame * 3) % SCRAMBLE_GLYPHS.length];
        })
        .join("");
      setDisplay(next);
    }, 24);
    return () => clearInterval(timer);
  }, [text]);

  return <>{display}</>;
}

/**
 * Fires a refined, theme-colored micro spark burst using canvas-confetti.
 */
export function fireThemeSparkBurst(primary: string, secondary: string) {
  if (typeof window === "undefined") return;
  try {
    void confetti({
      particleCount: 28,
      spread: 52,
      startVelocity: 24,
      scalar: 0.72,
      gravity: 0.9,
      ticks: 65,
      origin: { x: 0.56, y: 0.34 },
      colors: [primary, secondary, "#22C55E", "#FBBF24"],
    });
  } catch {
    // Ignore canvas errors in headless environments
  }
}
