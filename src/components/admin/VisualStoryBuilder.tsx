"use client";

import * as React from "react";
import { Copy, Layers, Plus } from "lucide-react";
import { toast } from "sonner";
import { SqlFlowStudio } from "@/components/visual-studio/SqlFlowStudio";
import type { VisualStory, VisualStoryStep } from "@/data/visual-stories";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function VisualStoryBuilder() {
  const [title, setTitle] = React.useState("Custom Lesson Flow");
  const [moduleLabel, setModuleLabel] = React.useState("Admin Draft");
  const [tableName, setTableName] = React.useState("items");
  const [steps, setSteps] = React.useState<VisualStoryStep[]>([
    {
      id: "draft-1",
      label: "All rows load",
      heading: "Start with every item",
      phase: "CONCEPT",
      paragraphs: ["Every row from `items` flows into the query result before sorting or filtering."],
      sql: "SELECT name, price FROM items;",
      resultColumns: ["name", "price"],
      resultRows: [
        { id: "r1", cells: { name: "Alpha", price: 30 } },
        { id: "r2", cells: { name: "Beta", price: 90 } },
        { id: "r3", cells: { name: "Gamma", price: 50 } },
      ],
      resultAnnotation: "initial table scan",
      flowBadgeText: "3 rows → 3 cards",
      defaultFocusId: "r2",
    },
    {
      id: "draft-2",
      label: "Sort price DESC",
      heading: "Highest price rises first",
      phase: "ORDER",
      paragraphs: ["Adding `ORDER BY price DESC` glides Beta ($90) to row 1."],
      sql: "SELECT name, price FROM items ORDER BY price DESC;",
      resultColumns: ["name", "price"],
      resultRows: [
        { id: "r2", cells: { name: "Beta", price: 90 } },
        { id: "r3", cells: { name: "Gamma", price: 50 } },
        { id: "r1", cells: { name: "Alpha", price: 30 } },
      ],
      resultAnnotation: "sorted highest → lowest",
      flowBadgeText: "3 rows → 3 cards",
      defaultFocusId: "r2",
    },
  ]);

  const previewStory: VisualStory = {
    id: "admin-preview",
    moduleLabel,
    title,
    dbTableName: tableName,
    dbColumns: ["name", "price"],
    dbRows: [
      { id: "r1", cells: { name: "Alpha", price: 30 } },
      { id: "r2", cells: { name: "Beta", price: 90 } },
      { id: "r3", cells: { name: "Gamma", price: 50 } },
    ],
    appKind: "generic",
    appUrl: `queryquest.app/${tableName}`,
    appTitle: title,
    steps,
    matchLessonSlugs: [],
  };

  const addBlankStep = () => {
    setSteps((prev) => [
      ...prev,
      {
        id: `draft-${prev.length + 1}`,
        label: `Step ${prev.length + 1}`,
        heading: `New Step ${prev.length + 1}`,
        phase: "RESULT",
        paragraphs: ["Describe what changes in this step using `SQL` pills."],
        sql: `SELECT name, price FROM ${tableName} LIMIT 2;`,
        resultColumns: ["name", "price"],
        resultRows: previewStory.dbRows.slice(0, 2),
        dbDimIds: ["r3"],
        resultAnnotation: "top 2 kept",
        flowBadgeText: "2 rows → 2 cards",
        defaultFocusId: "r1",
      },
    ]);
  };

  const handleExportJson = async () => {
    await navigator.clipboard.writeText(JSON.stringify(previewStory, null, 2));
    toast.success("Copied VisualStory JSON to clipboard!");
  };

  return (
    <Card className="p-5 space-y-4 bg-[#151A24] border-[#8B5CF6]/30">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#22D3EE]" />
            Visual Story Builder
          </h2>
          <p className="text-xs text-[#9AA4B8]">
            Design interactive Flow Canvas stories live and export JSON straight into `visual-stories.ts`.
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={addBlankStep}>
            <Plus className="h-3.5 w-3.5" /> Add Step
          </Button>
          <Button size="sm" onClick={handleExportJson}>
            <Copy className="h-3.5 w-3.5" /> Copy Story JSON
          </Button>
        </div>
      </div>

      <div className="grid sm:grid-cols-3 gap-2.5">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Story title"
          className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-3 py-1.5 text-xs text-white"
        />
        <input
          value={moduleLabel}
          onChange={(e) => setModuleLabel(e.target.value)}
          placeholder="Module label"
          className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-3 py-1.5 text-xs text-white"
        />
        <input
          value={tableName}
          onChange={(e) => setTableName(e.target.value)}
          placeholder="DB table name"
          className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-3 py-1.5 text-xs text-white font-mono"
        />
      </div>

      <SqlFlowStudio story={previewStory} />
    </Card>
  );
}
