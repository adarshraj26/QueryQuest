"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CalendarDays,
  Cpu,
  Database,
  GitBranch,
  KeyRound,
  Layers,
  Link2,
  Network,
  Sparkles,
  Table2,
  Target,
  Wand2,
  Zap,
} from "lucide-react";
import {
  CteFlowBuilderLab,
  GroupByVisualizerLab,
  JoinPlaygroundLab,
  NullUniverseLab,
  WindowFunctionStudioLab,
} from "@/components/labs/VisualSqlLabsPart1";
import {
  ConstraintPlaygroundLab,
  IndexVisualizerLab,
  NormalizationLab,
  SqlMemoryMapLab,
  TransactionTimelineLab,
} from "@/components/labs/VisualSqlLabsPart2";
import {
  AiDataGeneratorLab,
  PersonalCurriculumLab,
  ScenarioDbBuilderLab,
  ThirtyDayMissionLab,
  type CurriculumMasteryItem,
} from "@/components/labs/AiAndMissionLabs";
import { Badge } from "@/components/ui/badge";

interface LabDef {
  id: string;
  label: string;
  group: "Visual Labs" | "AI & Generators" | "Guided Paths";
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const LAB_DEFS: LabDef[] = [
  { id: "join-playground", label: "JOIN Playground", group: "Visual Labs", description: "Move between INNER, LEFT, RIGHT and FULL JOIN and inspect matched vs unmatched rows.", icon: Link2 },
  { id: "null-universe", label: "NULL Universe", group: "Visual Labs", description: "Explore how NULL behaves in comparisons, joins, aggregates, and 3-valued logic.", icon: Sparkles },
  { id: "group-by", label: "GROUP BY Visualizer", group: "Visual Labs", description: "Watch rows form buckets and see aggregate functions & HAVING thresholds live.", icon: Layers },
  { id: "window-studio", label: "Window Function Studio", group: "Visual Labs", description: "Visualize partitions, ROW_NUMBER, RANK, DENSE_RANK, LAG, and running totals.", icon: Table2 },
  { id: "cte-flow", label: "CTE Flow Builder", group: "Visual Labs", description: "See how chained WITH CTEs pass intermediate results step-by-step.", icon: GitBranch },
  { id: "index-viz", label: "Index Visualizer", group: "Visual Labs", description: "Race a Sequential Scan against a B-Tree Index Scan across up to 1M rows.", icon: Zap },
  { id: "transactions", label: "Transaction Timeline", group: "Visual Labs", description: "Inspect concurrent sessions & isolation levels on a shared timeline.", icon: Cpu },
  { id: "normalization", label: "Normalization Lab", group: "Visual Labs", description: "Transform an unnormalized 0NF table cleanly into 1NF, 2NF, and 3NF.", icon: Table2 },
  { id: "constraints", label: "Constraint Playground", group: "Visual Labs", description: "Break and repair PRIMARY KEY, FOREIGN KEY, UNIQUE, and CHECK constraints.", icon: KeyRound },
  { id: "memory-map", label: "SQL Memory Map", group: "Visual Labs", description: "Visualize how SQL clauses, functions, CTEs, windows, and indexes connect.", icon: Network },
  { id: "ai-data-gen", label: "AI Data Generator", group: "AI & Generators", description: "Create realistic sample datasets with configurable sizes, edge cases, and CSV/JSON/SQL export.", icon: Database },
  { id: "scenario-db", label: "Scenario → Database", group: "AI & Generators", description: "Describe a business scenario and synthesize related tables, PK/FK keys, and seed SQL.", icon: Wand2 },
  { id: "personal-curriculum", label: "Personal Curriculum", group: "Guided Paths", description: "Automatically rearrange SQL modules based on your mastery scores.", icon: Target },
  { id: "30-day-mission", label: "30-Day SQL Mission", group: "Guided Paths", description: "Follow a structured 30-day challenge with weekly themes and daily XP milestones.", icon: CalendarDays },
];

export function SqlLabsHubClient({
  masteryModules,
}: {
  masteryModules: CurriculumMasteryItem[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get("tab") || "join-playground";
  const [activeId, setActiveId] = React.useState(
    LAB_DEFS.some((l) => l.id === initialTab) ? initialTab : "join-playground"
  );

  const selectLab = (id: string) => {
    setActiveId(id);
    router.replace(`/labs?tab=${id}`, { scroll: false });
  };

  const active = LAB_DEFS.find((l) => l.id === activeId) ?? LAB_DEFS[0];

  const renderLab = () => {
    switch (active.id) {
      case "join-playground":
        return <JoinPlaygroundLab />;
      case "null-universe":
        return <NullUniverseLab />;
      case "group-by":
        return <GroupByVisualizerLab />;
      case "window-studio":
        return <WindowFunctionStudioLab />;
      case "cte-flow":
        return <CteFlowBuilderLab />;
      case "index-viz":
        return <IndexVisualizerLab />;
      case "transactions":
        return <TransactionTimelineLab />;
      case "normalization":
        return <NormalizationLab />;
      case "constraints":
        return <ConstraintPlaygroundLab />;
      case "memory-map":
        return <SqlMemoryMapLab />;
      case "ai-data-gen":
        return <AiDataGeneratorLab />;
      case "scenario-db":
        return <ScenarioDbBuilderLab />;
      case "personal-curriculum":
        return <PersonalCurriculumLab initialModules={masteryModules} />;
      case "30-day-mission":
        return <ThirtyDayMissionLab />;
      default:
        return <JoinPlaygroundLab />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="cyan">14 Interactive Labs</Badge>
          <Badge variant="muted">Visual Engines · AI Data · 30-Day Mission</Badge>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Interactive SQL Labs &amp; AI Suite
        </h1>
        <p className="text-sm text-[color:var(--text-secondary)] max-w-2xl">
          Hands-on visual playgrounds for every core SQL concept, plus instant synthetic dataset generation, scenario-to-schema architecture, adaptive curriculum ordering, and a 30-day mission.
        </p>
      </div>

      {/* Category Picker Pills */}
      <div className="space-y-3">
        {(["Visual Labs", "AI & Generators", "Guided Paths"] as const).map((group) => (
          <div key={group} className="space-y-1.5">
            <p className="text-[10.5px] font-mono font-bold uppercase tracking-wider text-[color:var(--text-muted)]">
              {group}
            </p>
            <div className="flex flex-wrap gap-2">
              {LAB_DEFS.filter((l) => l.group === group).map((lab) => {
                const Icon = lab.icon;
                const isActive = lab.id === activeId;
                return (
                  <button
                    key={lab.id}
                    type="button"
                    onClick={() => selectLab(lab.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer"
                    style={{
                      backgroundColor: isActive
                        ? "color-mix(in srgb, var(--accent-primary) 20%, transparent)"
                        : "var(--bg-card)",
                      borderColor: isActive
                        ? "var(--accent-primary)"
                        : "rgba(255,255,255,0.09)",
                      color: isActive ? "var(--accent-primary)" : "var(--text-secondary)",
                    }}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {lab.label}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Active Lab Workspace */}
      <div className="space-y-3 pt-2 border-t border-white/10">
        <div className="flex items-center gap-2.5">
          <active.icon className="h-5 w-5 text-[color:var(--accent-secondary)]" />
          <div>
            <h2 className="text-lg font-bold">{active.label}</h2>
            <p className="text-xs text-[color:var(--text-secondary)]">{active.description}</p>
          </div>
        </div>
        {renderLab()}
      </div>
    </div>
  );
}
