"use client";

import * as React from "react";
import {
  Briefcase,
  Dna,
  Flame,
  Gauge,
  GitFork,
  Layers,
  Stethoscope,
} from "lucide-react";
import { LearningLoopBar } from "@/components/layout/LearningLoopBar";
import { CareerJourneyPanel } from "./CareerJourneyPanel";
import { OptimizationArenaPanel } from "./OptimizationArenaPanel";
import { DatabaseSimulatorsPanel } from "./DatabaseSimulatorsPanel";
import { MissionsLabsPanel } from "./MissionsLabsPanel";
import { QueryDnaPanel } from "./QueryDnaPanel";
import { SqlAutopsyPanel } from "./SqlAutopsyPanel";
import { Card } from "@/components/ui/card";

type LabKey = "journey" | "autopsy" | "optimize" | "simulators" | "incident" | "dna" | "architect";

const TABS: Array<{ id: LabKey; label: string; icon: React.ComponentType<{ className?: string }>; color: string }> = [
  { id: "journey", label: "Career & Skill Tree", icon: Briefcase, color: "#38BDF8" },
  { id: "autopsy", label: "SQL Autopsy", icon: Stethoscope, color: "#F43F5E" },
  { id: "optimize", label: "Optimization & Solutions", icon: Gauge, color: "#A78BFA" },
  { id: "simulators", label: "Simulators & Builder", icon: GitFork, color: "#22D3EE" },
  { id: "incident", label: "Incidents & Escape Room", icon: Flame, color: "#F59E0B" },
  { id: "dna", label: "Query DNA & Social", icon: Dna, color: "#C084FC" },
];

export function StudioHubClient({
  initialLab = "journey",
  totalXp = 90,
}: {
  initialLab?: string;
  totalXp?: number;
}) {
  const mapped: LabKey =
    initialLab === "autopsy" ||
    initialLab === "optimize" ||
    initialLab === "simulators" ||
    initialLab === "incident" ||
    initialLab === "dna" ||
    initialLab === "architect"
      ? initialLab
      : "journey";

  const [active, setActive] = React.useState<LabKey>(mapped === "architect" ? "simulators" : mapped);
  const [autopsySql, setAutopsySql] = React.useState(
    `SELECT e.name, d.name AS department\nFROM employees e\nLEFT JOIN departments d ON e.department_id = d.id\nWHERE d.name = 'Engineering';`
  );

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
              <Layers className="h-6 w-6 text-[#22D3EE]" />
              QueryQuest Studio
            </h1>
            <p className="text-sm text-[#9AA4B8]">
              One unified environment connecting learning, simulators, query autopsy, optimization, incidents, and Query DNA.
            </p>
          </div>
        </div>
        <LearningLoopBar
          activeLabel={
            active === "autopsy"
              ? "SQL Autopsy"
              : active === "incident"
              ? "Incident"
              : active === "dna"
              ? "Query DNA"
              : undefined
          }
        />
      </div>

      {/* Unified Tab Strip */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isAct = active === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActive(t.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer"
              style={{
                borderColor: isAct ? t.color : "var(--border-subtle)",
                backgroundColor: isAct ? `${t.color}1C` : "var(--bg-card)",
                color: isAct ? t.color : "var(--text-secondary)",
              }}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {active === "journey" && <CareerJourneyPanel totalXp={totalXp} />}
      {active === "autopsy" && (
        <Card className="p-5 space-y-4 bg-[#151A24]">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-white">Interactive SQL Query Autopsy</h2>
            <p className="text-xs text-[#9AA4B8]">
              Paste any buggy query below to dissect which clause failed, what you expected vs what SQL returned, and how to patch it.
            </p>
          </div>
          <textarea
            value={autopsySql}
            onChange={(e) => setAutopsySql(e.target.value)}
            rows={5}
            spellCheck={false}
            className="w-full rounded-xl border border-white/[0.1] bg-[#0D1117] p-3 font-mono text-xs text-white"
          />
          <SqlAutopsyPanel sql={autopsySql} />
        </Card>
      )}
      {active === "optimize" && <OptimizationArenaPanel />}
      {active === "simulators" && (
        <DatabaseSimulatorsPanel
          initialTab={mapped === "architect" ? "architect" : "butterfly"}
        />
      )}
      {active === "incident" && <MissionsLabsPanel />}
      {active === "dna" && <QueryDnaPanel />}
    </div>
  );
}
