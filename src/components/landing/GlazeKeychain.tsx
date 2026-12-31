"use client";

import * as React from "react";

interface CharmConfig {
  id: string;
  label: string;
  /** Offset from top keyring center in SVG rig coordinates (u-scaled) */
  anchorX: number;
  restAngle: number; // degrees from vertical
  chainLen: number; // u units
  z: number;
  stiffness: number;
  damping: number;
  mass: number;
}

const CHARMS: CharmConfig[] = [
  {
    id: "cassette",
    label: "SELECT * holographic cassette",
    anchorX: -48,
    restAngle: 28,
    chainLen: 158,
    z: 2,
    stiffness: 18,
    damping: 3.1,
    mass: 1.25,
  },
  {
    id: "beads",
    label: "ROWS cobalt bead strand",
    anchorX: -20,
    restAngle: 11,
    chainLen: 222,
    z: 3,
    stiffness: 20,
    damping: 3.0,
    mass: 0.9,
  },
  {
    id: "pearl",
    label: "JOIN pearl ring",
    anchorX: 12,
    restAngle: -7,
    chainLen: 186,
    z: 5,
    stiffness: 17,
    damping: 3.0,
    mass: 1.15,
  },
  {
    id: "letterQ",
    label: "QueryQuest orange 3D Q",
    anchorX: 38,
    restAngle: -21,
    chainLen: 206,
    z: 4,
    stiffness: 19,
    damping: 3.2,
    mass: 1.18,
  },
  {
    id: "key",
    label: "PRIMARY KEY brushed steel key",
    anchorX: 60,
    restAngle: -34,
    chainLen: 162,
    z: 1,
    stiffness: 22,
    damping: 3.3,
    mass: 0.95,
  },
];

function MetalChain({ length, isBeads }: { length: number; isBeads?: boolean }) {
  const count = isBeads ? 9 : Math.max(6, Math.round(length / 22));
  const step = length / count;

  if (isBeads) {
    return (
      <svg
        viewBox={`0 0 26 ${length}`}
        className="block w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="gz-bead-grad" cx="34%" cy="30%" r="68%">
            <stop offset="0%" stopColor="#8ca8ff" />
            <stop offset="32%" stopColor="#2647f0" />
            <stop offset="78%" stopColor="#1227b5" />
            <stop offset="100%" stopColor="#09135c" />
          </radialGradient>
        </defs>
        <line x1="13" y1="0" x2="13" y2={length} stroke="#0e1f8c" strokeWidth="2.5" />
        {Array.from({ length: count }).map((_, i) => (
          <g key={i}>
            <circle cx="13" cy={i * step + step * 0.52} r="9.2" fill="url(#gz-bead-grad)" />
            <ellipse
              cx="9.8"
              cy={i * step + step * 0.34}
              rx="2.6"
              ry="1.8"
              fill="rgba(255,255,255,0.68)"
              transform={`rotate(-25 9.8 ${i * step + step * 0.34})`}
            />
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg
      viewBox={`0 0 24 ${length}`}
      className="block w-full h-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="gz-steel-link" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#eef2f7" />
          <stop offset="35%" stopColor="#9ea7b8" />
          <stop offset="68%" stopColor="#d7dde8" />
          <stop offset="100%" stopColor="#6c7587" />
        </linearGradient>
      </defs>
      {Array.from({ length: count }).map((_, i) => {
        const y = i * step;
        const edge = i % 2 === 1;
        return edge ? (
          <rect
            key={i}
            x="9.5"
            y={y + 2}
            width="5"
            height={step + 3}
            rx="2.5"
            fill="url(#gz-steel-link)"
          />
        ) : (
          <rect
            key={i}
            x="4.5"
            y={y + 1}
            width="15"
            height={step + 4}
            rx="7.5"
            fill="none"
            stroke="url(#gz-steel-link)"
            strokeWidth="4"
          />
        );
      })}
    </svg>
  );
}

function CharmVisual({ id }: { id: string }) {
  if (id === "cassette") {
    return (
      <svg width="132" height="168" viewBox="0 0 132 168" className="block overflow-visible drop-shadow-[0_22px_28px_rgba(32,50,110,0.22)]">
        <defs>
          <linearGradient id="gz-holo-foil" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#b8f1ff" />
            <stop offset="22%" stopColor="#c9b8ff" />
            <stop offset="44%" stopColor="#ffc2ec" />
            <stop offset="64%" stopColor="#fff1b8" />
            <stop offset="82%" stopColor="#b8ffd9" />
            <stop offset="100%" stopColor="#9fc4ff" />
          </linearGradient>
          <linearGradient id="gz-glass-rim" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.92)" />
            <stop offset="45%" stopColor="rgba(218,232,255,0.52)" />
            <stop offset="100%" stopColor="rgba(182,198,255,0.85)" />
          </linearGradient>
          <linearGradient id="gz-reel-metal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5f7fb" />
            <stop offset="50%" stopColor="#98a2b3" />
            <stop offset="100%" stopColor="#e5eaf2" />
          </linearGradient>
        </defs>
        {/* Top metal loop */}
        <ellipse cx="66" cy="11" rx="7" ry="10" fill="none" stroke="url(#gz-reel-metal)" strokeWidth="4.2" />
        {/* Clear iridescent glass shell */}
        <rect x="8" y="18" width="116" height="142" rx="18" fill="rgba(233,238,255,0.55)" stroke="url(#gz-glass-rim)" strokeWidth="3.5" />
        <rect x="13" y="23" width="106" height="132" rx="14" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1.2" />
        {/* Holographic rainbow label */}
        <rect x="24" y="34" width="84" height="110" rx="10" fill="url(#gz-holo-foil)" opacity="0.94" />
        {/* Cobalt cassette window */}
        <rect x="49" y="53" width="34" height="72" rx="9" fill="#22368d" />
        <rect x="52" y="56" width="28" height="66" rx="7" fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
        {/* Twin steel reels */}
        <circle cx="66" cy="72" r="10.5" fill="none" stroke="url(#gz-reel-metal)" strokeWidth="4.5" />
        <circle cx="66" cy="106" r="10.5" fill="none" stroke="url(#gz-reel-metal)" strokeWidth="4.5" />
        <circle cx="66" cy="72" r="3" fill="#0f172a" />
        <circle cx="66" cy="106" r="3" fill="#0f172a" />
        {/* Tiny SELECT label */}
        <text
          x="66"
          y="47"
          textAnchor="middle"
          fontSize="7.5"
          fontWeight="700"
          letterSpacing="1.6"
          fill="rgba(28,36,80,0.72)"
          fontFamily="ui-monospace, monospace"
        >
          SELECT *
        </text>
        {/* Specular glass reflection */}
        <path d="M20 34 C36 22, 86 22, 108 32" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }

  if (id === "beads") {
    return (
      <svg width="36" height="44" viewBox="0 0 36 44" className="block overflow-visible drop-shadow-[0_14px_20px_rgba(20,48,224,0.34)]">
        <defs>
          <radialGradient id="gz-cobalt-orb" cx="32%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#a3baff" />
            <stop offset="28%" stopColor="#2647f2" />
            <stop offset="76%" stopColor="#1227b2" />
            <stop offset="100%" stopColor="#09135c" />
          </radialGradient>
        </defs>
        <circle cx="18" cy="20" r="15" fill="url(#gz-cobalt-orb)" />
        <ellipse cx="12.5" cy="13.5" rx="4.4" ry="2.8" fill="rgba(255,255,255,0.75)" transform="rotate(-28 12.5 13.5)" />
      </svg>
    );
  }

  if (id === "pearl") {
    return (
      <svg width="154" height="164" viewBox="0 0 154 164" className="block overflow-visible drop-shadow-[0_24px_30px_rgba(68,54,96,0.2)]">
        <defs>
          <radialGradient id="gz-pearl-body" cx="36%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="40%" stopColor="#f6eef7" />
            <stop offset="74%" stopColor="#e6e1f2" />
            <stop offset="92%" stopColor="#f7dcee" />
            <stop offset="100%" stopColor="#d4cbe6" />
          </radialGradient>
          <linearGradient id="gz-pearl-loop" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f6f8fc" />
            <stop offset="50%" stopColor="#949eb0" />
            <stop offset="100%" stopColor="#e1e6ef" />
          </linearGradient>
          <mask id="gz-donut-hole">
            <rect width="154" height="164" fill="white" />
            <circle cx="77" cy="92" r="29" fill="black" />
          </mask>
        </defs>
        <ellipse cx="77" cy="12" rx="7" ry="10" fill="none" stroke="url(#gz-pearl-loop)" strokeWidth="4.4" />
        <circle cx="77" cy="92" r="62" fill="url(#gz-pearl-body)" mask="url(#gz-donut-hole)" />
        {/* Soft inner rim bevel */}
        <circle cx="77" cy="92" r="34" fill="none" stroke="rgba(255,255,255,0.68)" strokeWidth="4" />
        {/* Outer specular sheen */}
        <path
          d="M36 62 A50 50 0 0 1 114 58"
          fill="none"
          stroke="rgba(255,255,255,0.9)"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <text
          x="77"
          y="46"
          textAnchor="middle"
          fontSize="9"
          fontWeight="700"
          letterSpacing="2"
          fill="rgba(75,65,98,0.45)"
          fontFamily="ui-monospace, monospace"
        >
          JOIN
        </text>
      </svg>
    );
  }

  if (id === "letterQ") {
    return (
      <svg width="144" height="166" viewBox="0 0 144 166" className="block overflow-visible drop-shadow-[0_24px_30px_rgba(255,85,18,0.3)]">
        <defs>
          <linearGradient id="gz-q-front" x1="15%" y1="5%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#ff8842" />
            <stop offset="42%" stopColor="#ff5512" />
            <stop offset="100%" stopColor="#c83504" />
          </linearGradient>
          <linearGradient id="gz-q-depth" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#c23606" />
            <stop offset="100%" stopColor="#7f1d00" />
          </linearGradient>
          <linearGradient id="gz-q-metal" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5f7fb" />
            <stop offset="50%" stopColor="#9aa3b4" />
            <stop offset="100%" stopColor="#e2e7ef" />
          </linearGradient>
        </defs>
        <ellipse cx="72" cy="11" rx="7" ry="10" fill="none" stroke="url(#gz-q-metal)" strokeWidth="4.2" />
        {/* 3D Extruded Back Face */}
        <g transform="translate(-8, 8)">
          <text
            x="74"
            y="130"
            textAnchor="middle"
            fontSize="132"
            fontWeight="900"
            fill="url(#gz-q-depth)"
            stroke="url(#gz-q-depth)"
            strokeWidth="12"
            strokeLinejoin="round"
            fontFamily="var(--font-archivo-black), var(--font-inter-tight), sans-serif"
          >
            Q
          </text>
        </g>
        {/* 3D Mid Bevel Layer */}
        <g transform="translate(-4, 4)">
          <text
            x="74"
            y="130"
            textAnchor="middle"
            fontSize="132"
            fontWeight="900"
            fill="#e44408"
            stroke="#e44408"
            strokeWidth="12"
            strokeLinejoin="round"
            fontFamily="var(--font-archivo-black), var(--font-inter-tight), sans-serif"
          >
            Q
          </text>
        </g>
        {/* Glossy Front Face */}
        <text
          x="74"
          y="130"
          textAnchor="middle"
          fontSize="132"
          fontWeight="900"
          fill="url(#gz-q-front)"
          stroke="url(#gz-q-front)"
          strokeWidth="10"
          strokeLinejoin="round"
          fontFamily="var(--font-archivo-black), var(--font-inter-tight), sans-serif"
        >
          Q
        </text>
        {/* Subtle rim specular highlight */}
        <path
          d="M44 50 C58 32, 88 30, 102 48"
          fill="none"
          stroke="rgba(255,220,196,0.72)"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // House / Primary Key
  return (
    <svg width="76" height="196" viewBox="0 0 76 196" className="block overflow-visible drop-shadow-[0_20px_26px_rgba(30,41,59,0.24)]">
      <defs>
        <linearGradient id="gz-key-metal" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#cfd5e0" />
          <stop offset="28%" stopColor="#f8fafd" />
          <stop offset="56%" stopColor="#aab3c4" />
          <stop offset="82%" stopColor="#eef2f7" />
          <stop offset="100%" stopColor="#858fa3" />
        </linearGradient>
        <linearGradient id="gz-key-side" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#8a94a6" />
          <stop offset="100%" stopColor="#5b6475" />
        </linearGradient>
      </defs>
      <ellipse cx="38" cy="11" rx="6.5" ry="9.5" fill="none" stroke="url(#gz-key-metal)" strokeWidth="4" />
      {/* Extruded edge depth */}
      <path
        transform="translate(-4, 2)"
        d="M38 20 A28 28 0 1 0 49 74 L49 180 L40 190 L32 182 L32 174 L44 166 L44 156 L36 149 L44 140 L44 130 L35 123 L44 114 L44 102 L49 95 L49 74 A28 28 0 0 0 38 20 Z M38 30 A7 7 0 1 1 37.99 30 Z"
        fill="url(#gz-key-side)"
        fillRule="evenodd"
      />
      {/* Polished silver key face */}
      <path
        d="M38 20 A28 28 0 1 0 49 74 L49 180 L40 190 L32 182 L32 174 L44 166 L44 156 L36 149 L44 140 L44 130 L35 123 L44 114 L44 102 L49 95 L49 74 A28 28 0 0 0 38 20 Z M38 30 A7 7 0 1 1 37.99 30 Z"
        fill="url(#gz-key-metal)"
        stroke="rgba(255,255,255,0.65)"
        strokeWidth="1.2"
        fillRule="evenodd"
      />
      <text
        x="38"
        y="61"
        textAnchor="middle"
        fontSize="10"
        fontWeight="800"
        letterSpacing="1"
        fill="rgba(30,41,59,0.78)"
        fontFamily="ui-monospace, monospace"
      >
        PK
      </text>
    </svg>
  );
}

export function GlazeKeychain({ started }: { started: boolean }) {
  const stageRef = React.useRef<HTMLDivElement>(null);
  const rigRef = React.useRef<HTMLDivElement>(null);
  const armRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const reducedMotionRef = React.useRef(false);

  // Lightweight damped harmonic pendulum state per charm (angle in deg, vel in deg/s)
  const simRef = React.useRef(
    CHARMS.map((c, idx) => ({
      angle: c.restAngle + (idx % 2 === 0 ? -12 : 12),
      vel: 0,
      shiftX: 0,
    }))
  );
  const dragRef = React.useRef<{ idx: number; lastX: number } | null>(null);
  const pointerRef = React.useRef<{ x: number; y: number; vx: number; active: boolean }>({
    x: 0,
    y: 0,
    vx: 0,
    active: false,
  });

  React.useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    reducedMotionRef.current = Boolean(mq?.matches);

    const stage = stageRef.current;
    if (!stage) return;

    // Gentle elastic entrance drop on the whole rig
    if (rigRef.current && !reducedMotionRef.current) {
      rigRef.current.style.transform = started ? "translate3d(0,0,0)" : "translate3d(0,-34%,0)";
      rigRef.current.style.transition = started
        ? "transform 1.35s cubic-bezier(0.22, 1.28, 0.36, 1)"
        : "none";
    } else if (rigRef.current) {
      rigRef.current.style.transform = "translate3d(0,0,0)";
    }

    if (started && !reducedMotionRef.current) {
      // Give a tiny organic swing impulse when dropping in
      simRef.current.forEach((s, i) => {
        s.vel += (i % 2 === 0 ? 1 : -1) * (14 + i * 3);
      });
    }
  }, [started]);

  React.useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const reduced = Boolean(mq?.matches);

    const applyStatic = () => {
      armRefs.current.forEach((el, i) => {
        if (!el) return;
        const c = CHARMS[i];
        el.style.transform = `translate3d(calc(-50% + ${c.anchorX} * var(--u)), 0, 0) rotate(${c.restAngle}deg)`;
      });
    };

    if (reduced) {
      applyStatic();
      return;
    }

    let visible = true;
    const obs = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
      },
      { threshold: 0 }
    );
    obs.observe(stage);

    const onMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      if (e.clientY < rect.top || e.clientY > rect.bottom) {
        pointerRef.current.active = false;
        return;
      }
      const nx = e.clientX;
      const ny = e.clientY;
      pointerRef.current.vx = pointerRef.current.active ? Math.max(-60, Math.min(60, nx - pointerRef.current.x)) : 0;
      pointerRef.current.x = nx;
      pointerRef.current.y = ny;
      pointerRef.current.active = true;

      if (dragRef.current) {
        const { idx, lastX } = dragRef.current;
        const dx = nx - lastX;
        dragRef.current.lastX = nx;
        simRef.current[idx].vel += dx * 2.4;
      } else {
        // Gentle magnetic cursor push on nearby charms
        armRefs.current.forEach((el, i) => {
          if (!el) return;
          const b = el.getBoundingClientRect();
          const cx = b.left + b.width * 0.5;
          const cy = b.top + b.height * 0.72;
          const dist = Math.hypot(cx - nx, cy - ny);
          if (dist < 165) {
            const push = (1 - dist / 165) * (cx >= nx ? 1 : -1);
            const speedBoost = Math.abs(pointerRef.current.vx) * 0.14;
            simRef.current[i].vel -= push * (2.6 + speedBoost);
          }
        });
      }
    };

    const onUp = () => {
      dragRef.current = null;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
      last = now;
      if (!visible || document.hidden) return;
      elapsed += dt;

      for (let i = 0; i < CHARMS.length; i++) {
        const c = CHARMS[i];
        const s = simRef.current[i];
        // Tiny ambient breeze so the keychain always feels alive
        const breeze = Math.sin(elapsed * (0.9 + i * 0.17) + i * 1.4) * 1.4;
        const target = c.restAngle + breeze;
        const springForce = ((target - s.angle) * c.stiffness) / c.mass;
        const dampForce = (-s.vel * c.damping) / c.mass;
        s.vel += (springForce + dampForce) * dt;
        s.angle += s.vel * dt;
        // Clamp wild angles
        if (s.angle > 58) {
          s.angle = 58;
          s.vel *= -0.4;
        } else if (s.angle < -58) {
          s.angle = -58;
          s.vel *= -0.4;
        }

        const el = armRefs.current[i];
        if (el) {
          el.style.transform = `translate3d(calc(-50% + ${c.anchorX} * var(--u)), 0, 0) rotate(${s.angle.toFixed(2)}deg)`;
        }
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <div ref={stageRef} className="gz-keychain-stage" aria-hidden="true">
      <div ref={rigRef} className="gz-keychain-rig">
        {/* Main Steel Keyring at Top Center (partially tucked above viewport edge just like Glaze) */}
        <svg
          width="160"
          height="112"
          viewBox="0 0 160 112"
          className="absolute left-1/2 -translate-x-1/2 pointer-events-none"
          style={{ top: "calc(-12 * var(--u))", width: "calc(160 * var(--u))", height: "calc(112 * var(--u))", zIndex: 6 }}
        >
          <defs>
            <linearGradient id="gz-main-ring" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f5f8fc" />
              <stop offset="40%" stopColor="#9aa3b5" />
              <stop offset="72%" stopColor="#e2e7f0" />
              <stop offset="100%" stopColor="#6c7587" />
            </linearGradient>
          </defs>
          <circle cx="80" cy="30" r="64" fill="none" stroke="url(#gz-main-ring)" strokeWidth="11" />
        </svg>

        {/* Five Hanging Charms */}
        {CHARMS.map((c, idx) => (
          <div
            key={c.id}
            ref={(el) => {
              armRefs.current[idx] = el;
            }}
            className="gz-charm-arm flex flex-col items-center"
            style={{
              zIndex: c.z,
              transform: `translate3d(calc(-50% + ${c.anchorX} * var(--u)), 0, 0) rotate(${c.restAngle}deg)`,
            }}
            title={c.label}
            onPointerDown={(e) => {
              dragRef.current = { idx, lastX: e.clientX };
            }}
          >
            {/* Chain / Bead Strand scaled with --u */}
            <div style={{ width: `calc(${c.id === "beads" ? 26 : 24} * var(--u))`, height: `calc(${c.chainLen} * var(--u))` }}>
              <div className="w-full h-full flex justify-center">
                <div
                  style={{
                    transform: "scale(1)",
                    width: "100%",
                    height: "100%",
                  }}
                >
                  <MetalChain length={c.chainLen} isBeads={c.id === "beads"} />
                </div>
              </div>
            </div>
            {/* Charm Body */}
            <div
              className="-mt-1.5"
              style={{
                transformOrigin: "50% 0%",
                width:
                  c.id === "cassette"
                    ? "calc(132 * var(--u))"
                    : c.id === "beads"
                    ? "calc(36 * var(--u))"
                    : c.id === "pearl"
                    ? "calc(154 * var(--u))"
                    : c.id === "letterQ"
                    ? "calc(144 * var(--u))"
                    : "calc(76 * var(--u))",
              }}
            >
              <div className="[&>svg]:w-full [&>svg]:h-auto">
                <CharmVisual id={c.id} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
