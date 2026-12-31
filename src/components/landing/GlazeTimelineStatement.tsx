"use client";

import * as React from "react";
import gsap from "gsap";
import { Pause, Play } from "lucide-react";

const TILES = [
  { id: 0, slotClass: "gz-clip-slot-1", label: "FROM" },
  { id: 1, slotClass: "gz-clip-slot-2", label: "JOIN" },
  { id: 2, slotClass: "gz-clip-slot-3", label: "WHERE" },
  { id: 3, slotClass: "gz-clip-slot-4", label: "GROUP BY" },
  { id: 4, slotClass: "gz-clip-slot-5", label: "ORDER BY" },
];

/** Five live SQL motion-graphics tiles matching Glaze's exact visual palette */
function SqlMotionTile({ index }: { index: number }) {
  if (index === 0) {
    // Tile 1: Puffy pale sky-blue pillow squircle with glossy tangerine 3D star
    return (
      <div
        className="gz-tile"
        style={{
          background:
            "radial-gradient(circle at 32% 28%, #f1f8ff 0%, #c6defd 52%, #8fb8f4 100%)",
        }}
      >
        <svg
          viewBox="0 0 120 120"
          className="w-[74%] h-[74%]"
          style={{ animation: "gz-float-slow 4.6s ease-in-out infinite" }}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id="gz-t1-star" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#ffb37a" />
              <stop offset="46%" stopColor="#ff5f1a" />
              <stop offset="100%" stopColor="#b82c00" />
            </radialGradient>
          </defs>
          <path
            d="M60 12 C67 34, 86 53, 108 60 C86 67, 67 86, 60 108 C53 86, 34 67, 12 60 C34 53, 53 34, 60 12 Z"
            fill="url(#gz-t1-star)"
            stroke="#ff9158"
            strokeWidth="2"
          />
          <circle cx="48" cy="48" r="7" fill="rgba(255,255,255,0.45)" />
        </svg>
      </div>
    );
  }

  if (index === 1) {
    // Tile 2: Deep cobalt tile with glowing white lowercase "join" wordmark
    return (
      <div
        className="gz-tile"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, #2b59ff 0%, #102a99 58%, #07113f 100%)",
        }}
      >
        <span
          className="select-none font-semibold tracking-[-0.04em] text-white"
          style={{
            fontSize: "clamp(10px, 24%, 42px)",
            textShadow: "0 0 18px rgba(255,255,255,0.92), 0 0 36px rgba(103,182,255,0.85)",
            animation: "gz-glow-pulse 3.2s ease-in-out infinite",
          }}
        >
          join
        </span>
      </div>
    );
  }

  if (index === 2) {
    // Tile 3: Orange-and-cobalt halftone dot blob
    return (
      <div
        className="gz-tile"
        style={{
          background: "linear-gradient(135deg, #0b1645 0%, #10267f 55%, #09133a 100%)",
        }}
      >
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="gz-t3-blob" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#ff7426" />
              <stop offset="55%" stopColor="#ff5512" />
              <stop offset="100%" stopColor="#2654ff" />
            </radialGradient>
          </defs>
          <g style={{ transformOrigin: "60px 60px", animation: "gz-float-slow 5.2s ease-in-out infinite" }}>
            {[20, 36, 52, 68, 84, 100].map((y, rIdx) =>
              [20, 36, 52, 68, 84, 100].map((x, cIdx) => {
                const dist = Math.hypot(x - 60, y - 60);
                const radius = Math.max(1.8, 7.6 - dist * 0.088);
                return (
                  <circle
                    key={`${rIdx}-${cIdx}`}
                    cx={x}
                    cy={y}
                    r={radius}
                    fill={dist < 32 ? "#ff681e" : dist < 48 ? "#ff9d57" : "#4270ff"}
                  />
                );
              })
            )}
          </g>
        </svg>
      </div>
    );
  }

  if (index === 3) {
    // Tile 4: Electric blue vertical light streaks behind bold orange "GROUP / BY"
    return (
      <div
        className="gz-tile"
        style={{
          background:
            "linear-gradient(90deg, #061038 0%, #1d4dff 24%, #0b2278 46%, #3169ff 70%, #07123d 100%)",
        }}
      >
        <div
          className="absolute inset-0 opacity-65"
          style={{
            background:
              "repeating-linear-gradient(90deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 2px, transparent 2px, transparent 11px)",
            animation: "gz-streak-shift 3.6s ease-in-out infinite",
          }}
        />
        <div
          className="relative z-10 text-center leading-[0.9] font-black tracking-[-0.03em] text-[#ff5a17] select-none"
          style={{
            fontFamily: "var(--font-archivo-black), sans-serif",
            fontSize: "clamp(7px, 16%, 22px)",
            textShadow: "-2px 0 0 rgba(56,189,248,0.65), 2px 0 0 rgba(255,255,255,0.35)",
          }}
        >
          <div>GROUP</div>
          <div>BY</div>
        </div>
      </div>
    );
  }

  // Tile 5: Vibrant tangerine tile with stacked warped white "RANKED" marquee rows
  return (
    <div
      className="gz-tile"
      style={{
        background: "linear-gradient(160deg, #ff7024 0%, #ff4d0a 58%, #e03700 100%)",
      }}
    >
      <div
        className="flex flex-col items-center justify-center w-full select-none"
        style={{
          height: "200%",
          animation: "gz-scroll-marquee-y 5.5s linear infinite",
        }}
      >
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="w-full text-center font-black uppercase text-white tracking-[-0.04em] leading-[1.02]"
            style={{
              fontFamily: "var(--font-archivo-black), sans-serif",
              fontSize: "clamp(6px, 15%, 19px)",
              transform: `scaleX(${1 + (i % 3 === 1 ? 0.14 : -0.05)}) skewX(${i % 2 === 0 ? -4 : 4}deg)`,
              opacity: i % 2 === 0 ? 0.96 : 0.72,
            }}
          >
            RANKED
          </div>
        ))}
      </div>
    </div>
  );
}

export function GlazeTimelineStatement() {
  const sectionRef = React.useRef<HTMLElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const statementWrapRef = React.useRef<HTMLDivElement>(null);
  const squirclePathRef = React.useRef<SVGPathElement>(null);
  const clipSlotRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const clipBlockRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const clipInner0Ref = React.useRef<HTMLDivElement>(null);
  const targetSlotRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const playheadRef = React.useRef<HTMLDivElement>(null);
  const playheadPillRef = React.useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = React.useState(true);
  const isPlayingRef = React.useRef(true);
  const playTimeRef = React.useRef(2.4);

  React.useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  // Build exact n = 4.2 superellipse squircle clipPath (160 points)
  React.useEffect(() => {
    const pathEl = squirclePathRef.current;
    if (!pathEl) return;
    const n = 4.2;
    const pts = 160;
    const exp = 2 / n;
    let d = "";
    for (let i = 0; i < pts; i++) {
      const t = (i / pts) * Math.PI * 2;
      const ct = Math.cos(t);
      const st = Math.sin(t);
      const x = 0.5 + 0.5 * Math.sign(ct) * Math.pow(Math.abs(ct), exp);
      const y = 0.5 + 0.5 * Math.sign(st) * Math.pow(Math.abs(st), exp);
      d += (i === 0 ? "M" : "L") + x.toFixed(5) + "," + y.toFixed(5);
    }
    pathEl.setAttribute("d", `${d}Z`);
  }, []);

  // Playhead loop (pauses when off-screen, tab hidden, paused, or reduced motion)
  React.useEffect(() => {
    const section = sectionRef.current;
    const head = playheadRef.current;
    const pill = playheadPillRef.current;
    if (!section || !head || !pill) return;

    const reduced = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);

    const renderHead = (t: number) => {
      const leftPct = 8 + (89.6 * t) / 6;
      head.style.left = `${leftPct.toFixed(3)}%`;
      const secs = Math.floor(t);
      const cs = Math.floor((t - secs) * 100);
      pill.textContent = `00:${String(secs).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
    };

    renderHead(playTimeRef.current);
    if (reduced) return;

    let visible = false;
    const obs = new IntersectionObserver(
      (entries) => {
        visible = Boolean(entries[0]?.isIntersecting);
      },
      { rootMargin: "150px 0px" }
    );
    obs.observe(section);

    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.08, Math.max(0, (now - last) / 1000));
      last = now;
      if (!visible || document.hidden || !isPlayingRef.current) return;
      playTimeRef.current = (playTimeRef.current + dt) % 6;
      renderHead(playTimeRef.current);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      obs.disconnect();
    };
  }, []);

  // Bidirectional FLIP scroll flight: Timeline Tracks <-> Statement Inline Slots
  React.useEffect(() => {
    const statementWrap = statementWrapRef.current;
    const stage = stageRef.current;
    if (!statementWrap || !stage) return;

    const reduced = Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
    let inStatement = false;
    let activeTl: gsap.core.Timeline | null = null;
    let lastScrollY = window.scrollY;
    let firstDropDone = false;

    const computeTarget = (i: number) => {
      const target = targetSlotRefs.current[i];
      const origin = clipSlotRefs.current[i];
      if (!target || !origin) return { x: 0, y: 0, scale: 1 };
      const tRect = target.getBoundingClientRect();
      const oRect = origin.getBoundingClientRect();
      if (!oRect.width) return { x: 0, y: 0, scale: 1 };
      return {
        scale: tRect.width / oRect.width,
        x: tRect.left - oRect.left + (tRect.width - oRect.width) / 2,
        y: tRect.top - oRect.top + (tRect.height - oRect.height) / 2,
      };
    };

    const snap = (toStatement: boolean) => {
      if (activeTl) {
        activeTl.kill();
        activeTl = null;
      }
      clipBlockRefs.current.forEach((blk, i) => {
        if (!blk) return;
        if (toStatement) {
          const tgt = computeTarget(i);
          gsap.set(blk, { x: tgt.x, y: tgt.y, scale: tgt.scale, rotation: 0 });
        } else {
          gsap.set(blk, { x: 0, y: 0, scale: 1, rotation: 0 });
        }
      });
    };

    const fly = (toStatement: boolean) => {
      if (inStatement === toStatement) return;
      inStatement = toStatement;
      if (reduced) {
        snap(toStatement);
        return;
      }

      if (activeTl) activeTl.kill();
      const tl = gsap.timeline();
      const stagger = toStatement ? 0.095 : 0.05;

      clipBlockRefs.current.forEach((blk, i) => {
        if (!blk) return;
        const startAt = i * stagger;
        const tgt = toStatement ? computeTarget(i) : { x: 0, y: 0, scale: 1 };
        const wobble = Math.random() * 30 - 15;
        tl.to(
          blk,
          {
            x: tgt.x,
            y: tgt.y,
            scale: tgt.scale,
            duration: 1.35,
            ease: "power2.inOut",
          },
          startAt
        );
        tl.to(blk, { rotation: wobble, duration: 0.68, ease: "power2.in" }, startAt).to(
          blk,
          { rotation: 0, duration: 0.67, ease: "power2.out" },
          startAt + 0.68
        );
      });
      activeTl = tl;
    };

    const onScroll = () => {
      const curY = window.scrollY;
      const goingDown = curY > lastScrollY;
      const goingUp = curY < lastScrollY;
      lastScrollY = curY;

      if (!firstDropDone && !reduced && !inStatement && clipInner0Ref.current) {
        const sRect = stage.getBoundingClientRect();
        if (sRect.top <= window.innerHeight + 220) {
          firstDropDone = true;
          gsap.fromTo(
            clipInner0Ref.current,
            { y: -220, rotation: 14 },
            { y: 0, rotation: 0, duration: 1.85, ease: "power2.out" }
          );
        }
      }

      const stRect = statementWrap.getBoundingClientRect();
      const inView = stRect.top < window.innerHeight * 0.96 && stRect.bottom > 0;
      if (!inView) return;

      if (goingDown) fly(true);
      else if (goingUp) fly(false);
    };

    const onResize = () => snap(inStatement);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => snap(inStatement));
    }
    snap(false);

    return () => {
      if (activeTl) activeTl.kill();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="gz-timeline"
      className={`gz-timeline-section ${!isPlaying ? "gz-tile-anim-paused" : ""}`}
    >
      {/* Hidden SVG Squircle ClipPath */}
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <defs>
          <clipPath id="gz-squircle-clip" clipPathUnits="objectBoundingBox">
            <path ref={squirclePathRef} d="M0,0H1V1H0Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="gz-timeline-wrap">
        <div ref={stageRef} className="gz-timeline-stage">
          <div className="gz-timeline-panel" />

          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? "Pause timeline playback" : "Resume timeline playback"}
            className="gz-pause-btn cursor-pointer"
          >
            {isPlaying ? (
              <Pause className="w-[34%] h-[34%] fill-current" />
            ) : (
              <Play className="w-[34%] h-[34%] fill-current ml-0.5" />
            )}
          </button>

          <div className="gz-ruler" aria-hidden="true">
            <span className="gz-ruler-major">0s</span>
            <span className="gz-ruler-minor" />
            <span className="gz-ruler-minor minor-alt" />
            <span className="gz-ruler-major">1s</span>
            <span className="gz-ruler-minor" />
            <span className="gz-ruler-minor minor-alt" />
            <span className="gz-ruler-major">2s</span>
            <span className="gz-ruler-minor" />
            <span className="gz-ruler-minor minor-alt" />
            <span className="gz-ruler-major">3s</span>
            <span className="gz-ruler-minor" />
            <span className="gz-ruler-minor minor-alt" />
            <span className="gz-ruler-major">4s</span>
            <span className="gz-ruler-minor" />
            <span className="gz-ruler-minor minor-alt" />
            <span className="gz-ruler-major">5s</span>
            <span className="gz-ruler-minor" />
            <span className="gz-ruler-minor minor-alt" />
            <span className="gz-ruler-major">6s</span>
          </div>

          <div className="gz-lane gz-lane-v1" />
          <div className="gz-lane gz-lane-v2" />
          <span className="gz-lane-label gz-lane-label-v1">S1</span>
          <span className="gz-lane-label gz-lane-label-v2">S2</span>

          {TILES.map((t, idx) => (
            <div
              key={t.id}
              ref={(el) => {
                clipSlotRefs.current[idx] = el;
              }}
              className={`gz-clip-slot ${t.slotClass}`}
              title={t.label}
            >
              <div
                ref={(el) => {
                  clipBlockRefs.current[idx] = el;
                }}
                className="gz-clip-block"
              >
                <div
                  ref={idx === 0 ? clipInner0Ref : undefined}
                  className="gz-clip-inner"
                >
                  <SqlMotionTile index={idx} />
                </div>
              </div>
            </div>
          ))}

          {/* Sweeping orange playhead */}
          <div ref={playheadRef} className="gz-playhead">
            <div ref={playheadPillRef} className="gz-playhead-pill">
              00:02.40
            </div>
          </div>
        </div>
      </div>

      {/* Centred 3-line statement with 5 inline target slots */}
      <div ref={statementWrapRef} className="gz-statement-wrap">
        <h2 className="gz-statement">
          QueryQuest{" "}
          <span
            ref={(el) => {
              targetSlotRefs.current[0] = el;
            }}
            className="gz-slot"
          />{" "}
          is the first SQL{" "}
          <span
            ref={(el) => {
              targetSlotRefs.current[1] = el;
            }}
            className="gz-slot"
          />{" "}
          platform where learners can{" "}
          <span
            ref={(el) => {
              targetSlotRefs.current[2] = el;
            }}
            className="gz-slot"
          />{" "}
          write, trace and debug{" "}
          <span
            ref={(el) => {
              targetSlotRefs.current[3] = el;
            }}
            className="gz-slot"
          />{" "}
          real-world queries{" "}
          <span
            ref={(el) => {
              targetSlotRefs.current[4] = el;
            }}
            className="gz-slot"
          />{" "}
          right in the browser.
        </h2>
      </div>
    </section>
  );
}
