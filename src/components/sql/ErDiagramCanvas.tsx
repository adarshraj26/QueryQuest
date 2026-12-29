"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { Copy, KeyRound, Link2, Maximize2, Minimize2, Minus, Plus, Scan, Table2 } from "lucide-react";
import { toast } from "sonner";
import type { TableSchemaInfo } from "@/lib/sql-engine/types";
import { useTheme } from "@/components/theme/ThemeProvider";

interface ErDiagramCanvasProps {
  tables: TableSchemaInfo[];
  onInsertSql?: (snippet: string) => void;
}

interface RelationEdge {
  fromTable: string;
  fromCol: string;
  toTable: string;
  toCol: string;
}

export function ErDiagramCanvas({ tables, onInsertSql }: ErDiagramCanvasProps) {
  const { theme } = useTheme();
  const primary = theme.colors.accentPrimary;
  const secondary = theme.colors.accentSecondary;

  const [zoom, setZoom] = React.useState(1);
  const [isFullscreen, setIsFullscreen] = React.useState(false);
  const [selectedTable, setSelectedTable] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isFullscreen]);
  const [positions, setPositions] = React.useState<Record<string, { x: number; y: number }>>({});
  const stageRef = React.useRef<HTMLDivElement | null>(null);

  // Build FK edges from real schema metadata (plus smart *_id inference fallback)
  const edges = React.useMemo<RelationEdge[]>(() => {
    const out: RelationEdge[] = [];
    const tableNames = new Set(tables.map((t) => t.name));
    for (const t of tables) {
      for (const c of t.columns) {
        if (c.foreignKey && tableNames.has(c.foreignKey.table)) {
          out.push({
            fromTable: t.name,
            fromCol: c.name,
            toTable: c.foreignKey.table,
            toCol: c.foreignKey.column || "id",
          });
        } else if (/_id$/i.test(c.name)) {
          const stem = c.name.replace(/_id$/i, "");
          const match = tables.find(
            (cand) =>
              cand.name !== t.name &&
              (cand.name === stem || cand.name === `${stem}s` || cand.name === `${stem}es`)
          );
          if (match) {
            out.push({
              fromTable: t.name,
              fromCol: c.name,
              toTable: match.name,
              toCol: "id",
            });
          }
        }
      }
    }
    return out;
  }, [tables]);

  const colsPerRow = isFullscreen
    ? Math.max(2, Math.min(4, tables.length))
    : Math.max(1, Math.min(3, tables.length));
  const cardW = 224;
  const colGap = 46;
  const colStep = cardW + colGap;
  const rowStep = 236;
  const totalRows = Math.max(1, Math.ceil(tables.length / colsPerRow));
  const stageWidth = colsPerRow * cardW + (colsPerRow - 1) * colGap + 48;
  const heightPx = totalRows * rowStep + 24;

  const getPos = (t: TableSchemaInfo, idx: number) => {
    if (positions[t.name]) return positions[t.name];
    const row = Math.floor(idx / colsPerRow);
    const col = idx % colsPerRow;
    const countInRow =
      row === totalRows - 1
        ? tables.length - row * colsPerRow
        : colsPerRow;
    const rowContentW = countInRow * cardW + (countInRow - 1) * colGap;
    const startX = (stageWidth - rowContentW) / 2;
    return { x: startX + col * colStep, y: 20 + row * rowStep };
  };

  const handleJoinCopy = (edge: RelationEdge) => {
    const snippet = `SELECT *\nFROM ${edge.fromTable} a\nINNER JOIN ${edge.toTable} b\n  ON a.${edge.fromCol} = b.${edge.toCol};`;
    if (onInsertSql) {
      onInsertSql(snippet);
      toast.success(`Inserted JOIN: ${edge.fromTable} ↔ ${edge.toTable}`);
    } else {
      void navigator.clipboard.writeText(snippet);
      toast.success("JOIN snippet copied!");
    }
  };

  const diagramNode = (
    <div
      className={
        isFullscreen
          ? "fixed inset-0 z-[9999] flex flex-col h-screen w-screen rounded-none border-0 overflow-hidden qq-drafting-grid shadow-2xl"
          : "flex flex-col h-full rounded-xl border border-white/[0.08] overflow-hidden qq-drafting-grid"
      }
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-3 py-2 bg-[#10131B]/95"
        style={{ borderColor: "var(--border-subtle)" }}
      >
        <div className="flex items-center gap-2 text-xs">
          <Link2 className="h-4 w-4" style={{ color: secondary }} />
          <span className="font-bold text-white">Interactive ER Schema Map</span>
          <span className="font-mono text-[10.5px] text-[#9AA4B8]">
            {tables.length} tables · {edges.length} relationships
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.65, Number((z - 0.1).toFixed(2))))}
            className="rounded-md border border-white/[0.1] p-1 text-[#CBD5E1] hover:text-white cursor-pointer"
            title="Zoom out"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setPositions({});
            }}
            className="rounded-md border border-white/[0.1] p-1 text-[#CBD5E1] hover:text-white cursor-pointer"
            title="Reset layout & zoom"
          >
            <Scan className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.35, Number((z + 0.1).toFixed(2))))}
            className="rounded-md border border-white/[0.1] p-1 text-[#CBD5E1] hover:text-white cursor-pointer"
            title="Zoom in"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen((v) => !v)}
            className="rounded-md border border-white/[0.1] p-1 text-[#67E8F9] hover:text-white cursor-pointer"
            title={isFullscreen ? "Exit full window (Esc)" : "Open full window"}
            aria-label={isFullscreen ? "Exit full window" : "Open full window"}
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      <div className="relative flex-1 overflow-auto p-6 flex">
        <div
          ref={stageRef}
          className="relative m-auto shrink-0 origin-center transition-transform"
          style={{
            width: `${stageWidth}px`,
            height: `${heightPx}px`,
            transform: `scale(${zoom})`,
          }}
        >
          {/* SVG Relation Lines */}
          <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
            {edges.map((e, i) => {
              const fromIdx = tables.findIndex((t) => t.name === e.fromTable);
              const toIdx = tables.findIndex((t) => t.name === e.toTable);
              if (fromIdx === -1 || toIdx === -1) return null;
              const p1 = getPos(tables[fromIdx], fromIdx);
              const p2 = getPos(tables[toIdx], toIdx);
              const x1 = p1.x + 224;
              const y1 = p1.y + 52;
              const x2 = p2.x;
              const y2 = p2.y + 52;
              const midX = (x1 + x2) / 2;
              const isHighlighted =
                selectedTable === e.fromTable || selectedTable === e.toTable;
              return (
                <g key={i}>
                  <path
                    d={`M ${x1} ${y1} C ${midX} ${y1}, ${midX} ${y2}, ${x2} ${y2}`}
                    fill="none"
                    stroke={isHighlighted ? secondary : `${primary}88`}
                    strokeWidth={isHighlighted ? 2.5 : 1.75}
                    strokeDasharray="6 4"
                    className={isHighlighted ? "qq-marching-dash" : undefined}
                  />
                  <circle cx={x1} cy={y1} r={3.5} fill={secondary} />
                  <circle cx={x2} cy={y2} r={3.5} fill={primary} />
                </g>
              );
            })}
          </svg>

          {/* Draggable Table Cards */}
          {tables.map((t, idx) => {
            const pos = getPos(t, idx);
            const active = selectedTable === t.name;
            return (
              <motion.div
                key={t.name}
                drag
                dragMomentum={false}
                onDragEnd={(_, info) => {
                  setPositions((prev) => ({
                    ...prev,
                    [t.name]: {
                      x: Math.max(8, pos.x + info.offset.x),
                      y: Math.max(8, pos.y + info.offset.y),
                    },
                  }));
                }}
                onClick={() => setSelectedTable(active ? null : t.name)}
                style={{
                  left: `${pos.x}px`,
                  top: `${pos.y}px`,
                  borderColor: active ? secondary : primary,
                  boxShadow: active ? `4px 4px 0 ${secondary}55` : `3px 3px 0 ${primary}44`,
                }}
                className="absolute w-[224px] rounded-xl border-2 bg-[#151A24] overflow-hidden cursor-grab active:cursor-grabbing"
              >
                <div
                  className="flex items-center justify-between border-b px-2.5 py-2"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-white">
                    <Table2 className="h-3.5 w-3.5" style={{ color: primary }} />
                    {t.name}
                  </span>
                  <span className="text-[10px] font-mono text-[#9AA4B8]">
                    {t.columns.length} cols
                  </span>
                </div>
                <div className="divide-y divide-white/[0.04] max-h-[168px] overflow-y-auto">
                  {t.columns.map((c) => (
                    <div
                      key={c.name}
                      className="flex items-center justify-between gap-2 px-2.5 py-1 text-[10.5px] font-mono"
                    >
                      <span className="flex items-center gap-1 text-[#E2E8F0] truncate">
                        {c.isPrimaryKey && (
                          <KeyRound className="h-2.5 w-2.5 shrink-0 text-[#FBBF24]" />
                        )}
                        {c.foreignKey && (
                          <Link2 className="h-2.5 w-2.5 shrink-0" style={{ color: secondary }} />
                        )}
                        <span className="truncate">{c.name}</span>
                      </span>
                      <span className="text-[9.5px] text-[#687389] shrink-0">
                        {c.dataType}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Quick JOIN Insertion Bar */}
      {edges.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-2 border-t px-3 py-2 bg-[#10131B]/95 text-[11px]"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <span className="text-[#9AA4B8] font-medium">Quick JOIN:</span>
          {edges.slice(0, 6).map((edge, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleJoinCopy(edge)}
              className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] bg-[#151A24] px-2.5 py-0.5 font-mono text-[10.5px] text-[#CBD5E1] hover:border-[#22D3EE]/60 hover:text-white cursor-pointer"
            >
              <Copy className="h-2.5 w-2.5 text-[#22D3EE]" />
              {edge.fromTable}.{edge.fromCol} → {edge.toTable}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return isFullscreen && typeof document !== "undefined"
    ? createPortal(diagramNode, document.body)
    : diagramNode;
}
