"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Columns2, Layers, ShieldAlert, X } from "lucide-react";

const MATRIX_TOKENS = ["SELECT", "FROM", "JOIN", "WHERE", "OVER", "RANK", "GROUP", "CTE"];

/**
 * Brief 420ms translucent neon SQL keyword ripple inside containers when executing queries!
 */
export function MatrixCompileBurst({ triggerKey }: { triggerKey: string | number }) {
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    if (!triggerKey) return;
    const on = requestAnimationFrame(() => setVisible(true));
    const off = setTimeout(() => setVisible(false), 430);
    return () => {
      cancelAnimationFrame(on);
      clearTimeout(off);
    };
  }, [triggerKey]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="pointer-events-none absolute inset-0 z-30 flex items-center justify-around overflow-hidden rounded-[inherit] bg-[#0B0D12]/35 backdrop-blur-[1px]"
        >
          {MATRIX_TOKENS.map((tok, i) => (
            <motion.span
              key={tok}
              initial={{ y: -24, opacity: 0 }}
              animate={{ y: 24, opacity: [0, 0.85, 0] }}
              transition={{ duration: 0.38, delay: i * 0.03 }}
              className="font-mono text-[10px] font-bold tracking-wider"
              style={{
                color: i % 2 === 0 ? "var(--accent-secondary)" : "var(--accent-primary)",
              }}
            >
              {tok}
            </motion.span>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Draggable vertical Split-Curtain Before/After Slider comparing Step 1 vs Current Step!
 */
export function SplitCurtainCompare({
  beforeLabel,
  afterLabel,
  columns,
  beforeRows,
  afterRows,
  onClose,
}: {
  beforeLabel: string;
  afterLabel: string;
  columns: string[];
  beforeRows: Array<Record<string, unknown>>;
  afterRows: Array<Record<string, unknown>>;
  onClose: () => void;
}) {
  const [splitPct, setSplitPct] = React.useState(50);

  const renderRows = (rows: Array<Record<string, unknown>>, accent: string) => (
    <table className="w-full font-mono text-[11px] border-collapse">
      <thead>
        <tr className="border-b border-white/[0.08] text-[9.5px] uppercase text-[#9AA4B8]">
          {columns.map((c) => (
            <th key={c} className="px-3 py-2 text-left">
              {c}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-white/[0.05]">
        {rows.slice(0, 8).map((r, i) => (
          <tr key={i}>
            {columns.map((c) => (
              <td key={c} className="px-3 py-1.5 whitespace-nowrap" style={{ color: accent }}>
                {r[c] === null || r[c] === undefined ? "NULL" : String(r[c])}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );

  const node = (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
      <div
        className="w-full max-w-3xl rounded-2xl border bg-[#151A24] p-5 space-y-4 shadow-2xl"
        style={{ borderColor: "var(--border-strong)" }}
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
            <Columns2 className="h-4 w-4 text-[#22D3EE]" />
            Before / After Split Curtain
          </span>
          <button type="button" onClick={onClose} className="rounded p-1 text-[#9AA4B8] hover:text-white cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative h-[300px] overflow-hidden rounded-xl border border-white/[0.1] bg-[#0D1117]">
          {/* Before Layer */}
          <div className="absolute inset-0 overflow-auto p-3">
            <span className="mb-2 inline-block rounded bg-[#F59E0B]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#FBBF24]">
              BEFORE · {beforeLabel} ({beforeRows.length} rows)
            </span>
            {renderRows(beforeRows, "#CBD5E1")}
          </div>

          {/* After Layer Clipped by Slider */}
          <div
            className="absolute inset-0 overflow-auto bg-[#0D1117] p-3"
            style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
          >
            <span className="mb-2 inline-block rounded bg-[#22C55E]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#4ADE80]">
              AFTER · {afterLabel} ({afterRows.length} rows)
            </span>
            {renderRows(afterRows, "#67E8F9")}
          </div>

          {/* Glowing Divider Handle */}
          <div
            className="pointer-events-none absolute inset-y-0 w-[2px] bg-[#22D3EE] shadow-[0_0_12px_#22D3EE]"
            style={{ left: `${splitPct}%` }}
          />
        </div>

        <div className="flex items-center gap-3 text-xs text-[#9AA4B8]">
          <span>Before</span>
          <input
            type="range"
            min={5}
            max={95}
            value={splitPct}
            onChange={(e) => setSplitPct(Number(e.target.value))}
            className="flex-1 accent-[#22D3EE] cursor-pointer"
          />
          <span>After</span>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(node, document.body) : node;
}

/**
 * 3D Exploded Table Layers Modal (Header -> Data Rows -> PK/Indexes -> Foreign Keys).
 */
export function ExplodedTable3DModal({
  tableName,
  columns,
  rowCount,
  onClose,
}: {
  tableName: string;
  columns: string[];
  rowCount: number;
  onClose: () => void;
}) {
  const [exploded, setExploded] = React.useState(true);
  const layers = [
    { label: "Layer 1 · Column Header Schema", meta: columns.join(" · "), color: "#8B5CF6", z: 95 },
    { label: "Layer 2 · Data Rows Buffer", meta: `${rowCount} rows active in memory`, color: "#22D3EE", z: 32 },
    { label: "Layer 3 · Primary Key & B-Tree Index", meta: `PK (${columns[0] ?? "id"})`, color: "#F59E0B", z: -32 },
    { label: "Layer 4 · Relational Foreign Keys", meta: "Joined dynamically via ON clause", color: "#22C55E", z: -95 },
  ];

  const node = (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs">
      <div
        className="w-full max-w-2xl rounded-2xl border bg-[#151A24] p-5 space-y-5 shadow-2xl"
        style={{ borderColor: "var(--border-strong)" }}
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-white">
            <Layers className="h-4 w-4 text-[#C4B5FD]" />
            3D Exploded Table Architecture — <code className="text-[#67E8F9]">{tableName}</code>
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setExploded((v) => !v)}
              className="rounded-lg border border-white/[0.12] bg-[#0D1117] px-2.5 py-1 text-[11px] font-semibold text-[#67E8F9] cursor-pointer"
            >
              {exploded ? "Collapse Stack" : "Explode 3D"}
            </button>
            <button type="button" onClick={onClose} className="rounded p-1 text-[#9AA4B8] hover:text-white cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          className="relative flex h-[340px] items-center justify-center rounded-xl border border-white/[0.08] qq-drafting-grid overflow-hidden"
          style={{ perspective: "1100px" }}
        >
          <div
            className="relative w-72 h-24"
            style={{ transformStyle: "preserve-3d", transform: "rotateX(52deg) rotateZ(-18deg)" }}
          >
            {layers.map((layer, idx) => (
              <motion.div
                key={layer.label}
                animate={{
                  z: exploded ? layer.z : idx * 2,
                  y: exploded ? -layer.z * 0.65 : idx * -2,
                }}
                transition={{ type: "spring", stiffness: 200, damping: 22, delay: idx * 0.05 }}
                className="absolute inset-0 rounded-xl border-2 px-4 py-3 flex flex-col justify-center shadow-xl"
                style={{
                  borderColor: layer.color,
                  backgroundColor: "rgba(13, 17, 23, 0.9)",
                  boxShadow: `0 0 20px ${layer.color}33`,
                }}
              >
                <span className="font-mono text-[10px] font-bold uppercase" style={{ color: layer.color }}>
                  {layer.label}
                </span>
                <span className="font-mono text-xs text-white truncate mt-1">{layer.meta}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== "undefined" ? createPortal(node, document.body) : node;
}

/**
 * Fading glowing spark trail inside interactive canvases when dragging/moving pointer.
 */
export function CanvasCursorTrail({ active }: { active: boolean }) {
  const [sparks, setSparks] = React.useState<Array<{ id: number; x: number; y: number }>>([]);
  const seqRef = React.useRef(0);

  if (!active) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        const id = ++seqRef.current;
        setSparks((prev) => [...prev.slice(-12), { id, x: e.clientX - r.left, y: e.clientY - r.top }]);
      }}
    >
      {sparks.map((s) => (
        <motion.span
          key={s.id}
          initial={{ opacity: 0.75, scale: 1 }}
          animate={{ opacity: 0, scale: 0.1 }}
          transition={{ duration: 0.45 }}
          style={{ left: s.x, top: s.y }}
          className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#22D3EE] shadow-[0_0_8px_#22D3EE]"
        />
      ))}
    </div>
  );
}

/**
 * Mystery Mode animated case-file dossier badge (TOP SECRET / CASE CLOSED).
 */
export function CaseFileStamp({ solved }: { solved: boolean }) {
  return (
    <motion.div
      key={solved ? "closed" : "secret"}
      initial={{ scale: 2.1, opacity: 0, rotate: -18 }}
      animate={{ scale: 1, opacity: 1, rotate: -4 }}
      transition={{ type: "spring", stiffness: 360, damping: 20 }}
      className={`inline-flex items-center gap-1.5 rounded-lg border-2 px-3 py-1 font-mono text-[11px] font-black uppercase tracking-widest ${
        solved
          ? "border-[#22C55E] bg-[#22C55E]/15 text-[#4ADE80]"
          : "border-[#F43F5E] bg-[#F43F5E]/15 text-[#FB7185]"
      }`}
    >
      <ShieldAlert className="h-3.5 w-3.5" />
      {solved ? "CASE CLOSED" : "TOP SECRET"}
    </motion.div>
  );
}
