"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Code2,
  Dna,
  Flame,
  Microscope,
  Play,
  Stethoscope,
  Terminal,
} from "lucide-react";

const LOOP_STEPS = [
  { label: "Learn", href: "/learn", icon: BookOpen, color: "#38BDF8" },
  { label: "Playground", href: "/playground", icon: Terminal, color: "#34D399" },
  { label: "Query X-Ray", href: "/animator", icon: Play, color: "#22D3EE" },
  { label: "Challenge", href: "/challenges", icon: Code2, color: "#A78BFA" },
  { label: "SQL Autopsy", href: "/studio?lab=autopsy", icon: Stethoscope, color: "#F43F5E" },
  { label: "Incident", href: "/studio?lab=incident", icon: Flame, color: "#F59E0B" },
  { label: "Query DNA", href: "/studio?lab=dna", icon: Dna, color: "#C084FC" },
];

export function LearningLoopBar({ activeLabel }: { activeLabel?: string }) {
  const pathname = usePathname();

  return (
    <div
      className="flex items-center gap-1.5 overflow-x-auto rounded-xl border px-2.5 py-1.5"
      style={{
        borderColor: "var(--border-subtle)",
        backgroundColor: "var(--bg-sidebar)",
      }}
    >
      <span className="shrink-0 pr-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#687389] flex items-center gap-1">
        <Microscope className="h-3 w-3 text-[#22D3EE]" /> Loop:
      </span>
      {LOOP_STEPS.map((s, idx) => {
        const Icon = s.icon;
        const isActive =
          activeLabel === s.label ||
          (!activeLabel && pathname.startsWith(s.href.split("?")[0]) && s.href !== "/studio?lab=autopsy" && s.href !== "/studio?lab=incident" && s.href !== "/studio?lab=dna");
        return (
          <React.Fragment key={s.label}>
            <Link
              href={s.href}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-all hover:-translate-y-[1px]"
              style={{
                borderColor: isActive ? s.color : "transparent",
                backgroundColor: isActive ? `${s.color}1C` : "transparent",
                color: isActive ? s.color : "var(--text-secondary)",
              }}
            >
              <Icon className="h-3 w-3" style={{ color: s.color }} />
              {s.label}
            </Link>
            {idx < LOOP_STEPS.length - 1 && (
              <span className="text-[10px] text-[#687389] shrink-0">→</span>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
