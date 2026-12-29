"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Link2, Pin, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EvidenceCard {
  id: string;
  label: string;
  note: string;
  kind: "suspect" | "clue" | "table";
  x: number;
  y: number;
}

interface EvidenceEdge {
  from: string;
  to: string;
}

interface EvidenceBoardProps {
  caseSlug: string;
  suspects: string[];
  clues: string[];
}

export function EvidenceBoard({ caseSlug, suspects, clues }: EvidenceBoardProps) {
  const storageKey = `qq_evidence_${caseSlug}`;
  const [cards, setCards] = React.useState<EvidenceCard[]>(() => [
    ...suspects.slice(0, 3).map((s, i) => ({
      id: `s-${i}`,
      label: s,
      note: "Person of interest",
      kind: "suspect" as const,
      x: 24 + i * 210,
      y: 28,
    })),
    ...clues.slice(0, 2).map((c, i) => ({
      id: `c-${i}`,
      label: `Clue ${i + 1}`,
      note: c.slice(0, 90),
      kind: "clue" as const,
      x: 70 + i * 240,
      y: 170,
    })),
  ]);
  const [edges, setEdges] = React.useState<EvidenceEdge[]>([]);
  const [linkingFrom, setLinkingFrom] = React.useState<string | null>(null);
  const [newText, setNewText] = React.useState("");

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as { cards: EvidenceCard[]; edges: EvidenceEdge[] };
        if (Array.isArray(parsed.cards) && parsed.cards.length > 0) {
          requestAnimationFrame(() => {
            setCards(parsed.cards);
            setEdges(parsed.edges ?? []);
          });
        }
      }
    } catch {
      // Ignore
    }
  }, [storageKey]);

  React.useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify({ cards, edges }));
    } catch {
      // Ignore
    }
  }, [storageKey, cards, edges]);

  const addCard = () => {
    if (!newText.trim()) return;
    setCards((prev) => [
      ...prev,
      {
        id: `n-${Date.now()}`,
        label: "Pinned Note",
        note: newText.trim(),
        kind: "clue",
        x: 40 + (prev.length % 3) * 180,
        y: 130 + (prev.length % 2) * 80,
      },
    ]);
    setNewText("");
  };

  const handleLinkClick = (id: string) => {
    if (!linkingFrom) {
      setLinkingFrom(id);
      return;
    }
    if (linkingFrom !== id) {
      setEdges((prev) => [...prev, { from: linkingFrom, to: id }]);
    }
    setLinkingFrom(null);
  };

  return (
    <div className="space-y-3 rounded-xl border border-[#F59E0B]/25 bg-[#0D1117] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[#FBBF24]">
          <Pin className="h-3.5 w-3.5" /> Detective Evidence Board
        </div>
        <div className="flex items-center gap-1.5">
          <input
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addCard()}
            placeholder="Pin a clue or SQL finding..."
            className="rounded-lg border border-white/[0.1] bg-[#151A24] px-2.5 py-1 text-[11px] text-white w-44"
          />
          <Button size="sm" variant="secondary" className="h-7 px-2 text-[11px]" onClick={addCard}>
            <Plus className="h-3 w-3" /> Pin
          </Button>
        </div>
      </div>

      <div className="relative h-[300px] rounded-xl border border-white/[0.08] overflow-auto qq-drafting-grid">
        <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible">
          {edges.map((e, i) => {
            const a = cards.find((c) => c.id === e.from);
            const b = cards.find((c) => c.id === e.to);
            if (!a || !b) return null;
            return (
              <line
                key={i}
                x1={a.x + 88}
                y1={a.y + 38}
                x2={b.x + 88}
                y2={b.y + 38}
                stroke="#F59E0B"
                strokeWidth={2}
                strokeDasharray="6 4"
                className="qq-marching-dash"
              />
            );
          })}
        </svg>

        {cards.map((c) => (
          <motion.div
            key={c.id}
            drag
            dragMomentum={false}
            onDragEnd={(_, info) => {
              setCards((prev) =>
                prev.map((item) =>
                  item.id === c.id
                    ? {
                        ...item,
                        x: Math.max(8, item.x + info.offset.x),
                        y: Math.max(8, item.y + info.offset.y),
                      }
                    : item
                )
              );
            }}
            style={{
              left: `${c.x}px`,
              top: `${c.y}px`,
              borderColor:
                linkingFrom === c.id
                  ? "#22D3EE"
                  : c.kind === "suspect"
                  ? "rgba(244,63,94,0.5)"
                  : "rgba(245,158,11,0.5)",
            }}
            className="absolute w-[176px] rounded-xl border bg-[#151A24] p-2.5 shadow-lg cursor-grab active:cursor-grabbing space-y-1.5"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="font-mono text-[10px] font-bold uppercase text-[#FBBF24] truncate">
                {c.label}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => handleLinkClick(c.id)}
                  title="Link red thread to another card"
                  className="text-[#9AA4B8] hover:text-[#22D3EE] cursor-pointer"
                >
                  <Link2 className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCards((p) => p.filter((x) => x.id !== c.id));
                    setEdges((p) => p.filter((e) => e.from !== c.id && e.to !== c.id));
                  }}
                  className="text-[#687389] hover:text-[#F87171] cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
            <p className="text-[11px] text-[#CBD5E1] leading-snug">{c.note}</p>
          </motion.div>
        ))}
      </div>
      <p className="text-[10.5px] text-[#687389]">
        Drag cards to organize your theory · Click the link icon on two cards to tie a thread between them.
        {linkingFrom && <span className="text-[#67E8F9] ml-1">Select a second card to connect...</span>}
      </p>
    </div>
  );
}
