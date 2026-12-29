"use client";

import * as React from "react";
import Link from "next/link";
import { Group, Panel } from "react-resizable-panels";
import { toast } from "sonner";
import {
  ArrowLeft,
  CheckCircle2,
  FileSearch,
  KeyRound,
  Lightbulb,
  Play,
  Save,
  Send,
  ShieldAlert,
  UserCheck,
} from "lucide-react";
import { useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import type { SqlExecutionResult } from "@/lib/sql-engine/types";
import { SqlMonacoEditor } from "@/components/sql/SqlMonacoEditor";
import { ResultTable } from "@/components/sql/ResultTable";
import { EngineSelector } from "@/components/sql/EngineSelector";
import { SchemaExplorer } from "@/components/sql/SchemaExplorer";
import { RichSqlText } from "@/components/ui/RichSqlText";
import { ResizeHandle } from "@/components/ui/ResizeHandle";
import { useIsDesktop } from "@/lib/use-is-desktop";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EvidenceBoard } from "@/components/mystery/EvidenceBoard";
import { CaseFileStamp } from "@/components/vfx/SqlCinemaVfx";

export interface MysteryWorkspaceProps {
  mystery: {
    id: string;
    slug: string;
    caseNumber: number;
    title: string;
    subtitle: string;
    difficulty: string;
    storyIntroMd: string;
    briefingMd: string;
    objectives: string[];
    suspects: Array<{ name: string; role: string; note: string }>;
    datasetSlug: string;
    finalQuestionPrompt: string;
    hints: string[];
    xpReward: number;
    clues: Array<{
      id: string;
      orderIndex: number;
      title: string;
      description: string;
      clueText: string;
      isStarter: boolean;
    }>;
    initialSolved: boolean;
    initialUnlockedClueIds: string[];
    initialJournalNotes: string;
    solutionExplanation: string | null;
  };
}

export function MysteryWorkspace({ mystery }: MysteryWorkspaceProps) {
  const isDesktop = useIsDesktop();
  const {
    engine,
    setEngine,
    ready,
    initError,
    engineVersion,
    tables,
    execute,
    previewTable,
  } = useSqlEngine("postgresql", mystery.datasetSlug);

  const starterTable =
    mystery.datasetSlug === "detective_cyber" ? "employees" : "accounts";
  const [sql, setSql] = React.useState(
    `-- Case 00${mystery.caseNumber}: Inspect the forensic tables on the left\nSELECT * FROM ${starterTable} LIMIT 10;`
  );
  const [result, setResult] = React.useState<SqlExecutionResult | null>(null);
  const [running, setRunning] = React.useState(false);

  const [unlockedClues, setUnlockedClues] = React.useState<string[]>(
    mystery.initialUnlockedClueIds
  );
  const [journal, setJournal] = React.useState(mystery.initialJournalNotes);
  const [hintsShown, setHintsShown] = React.useState(0);
  const [culpritInput, setCulpritInput] = React.useState("");
  const [solved, setSolved] = React.useState(mystery.initialSolved);
  const [explanation, setExplanation] = React.useState<string | null>(
    mystery.solutionExplanation
  );
  const [submitting, setSubmitting] = React.useState(false);

  const handleRun = async () => {
    if (!sql.trim()) return;
    setRunning(true);
    try {
      const res = await execute(sql);
      setResult(res);
      if (res.ok) {
        const clueRes = await fetch(`/api/mystery/${mystery.slug}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "unlock_clues_from_sql",
            executedSql: sql,
          }),
        });
        if (clueRes.ok) {
          const data = await clueRes.json();
          if (Array.isArray(data.unlockedClueIds)) {
            setUnlockedClues((prev) => {
              const merged = Array.from(new Set([...prev, ...data.unlockedClueIds]));
              if (merged.length > prev.length) {
                toast.success("New investigation clue discovered!");
              }
              return merged;
            });
          }
        }
      }
    } finally {
      setRunning(false);
    }
  };

  const handleSaveJournal = async () => {
    const res = await fetch(`/api/mystery/${mystery.slug}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "save_notes", journalNotes: journal }),
    });
    if (res.ok) {
      const d = await res.json();
      if (d.persisted) toast.success("Detective journal saved");
      else toast.info("Notes kept in session (sign in to save permanently)");
    }
  };

  const handleRevealHint = async () => {
    setHintsShown((h) => Math.min(mystery.hints.length, h + 1));
    await fetch(`/api/mystery/${mystery.slug}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "use_hint" }),
    }).catch(() => {});
  };

  const handleSubmitVerdict = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!culpritInput.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/mystery/${mystery.slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit_verdict",
          culpritAnswer: culpritInput,
          engine,
        }),
      });
      const data = await res.json();
      if (data.solved) {
        setSolved(true);
        setExplanation(data.solutionExplanation ?? null);
        toast.success(
          data.xpAwarded > 0
            ? `Case Closed! +${data.xpAwarded} XP earned!`
            : "Case Closed! Verdict verified."
        );
        if (Array.isArray(data.unlockedAchievements)) {
          for (const a of data.unlockedAchievements) {
            toast.success(`Achievement Unlocked: ${a}`);
          }
        }
      } else {
        toast.error(data.feedback || "Incorrect verdict—keep investigating!");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const dossierCard = (
    <Card className="border-[#F59E0B]/25 h-full flex flex-col overflow-hidden">
      <Tabs defaultValue="brief" className="flex flex-col h-full min-h-0">
        <div className="border-b border-white/[0.08] px-3 py-2 shrink-0">
          <TabsList className="w-full grid grid-cols-5">
            <TabsTrigger value="brief">Brief</TabsTrigger>
            <TabsTrigger value="suspects">Suspects</TabsTrigger>
            <TabsTrigger value="clues">Clues ({unlockedClues.length})</TabsTrigger>
            <TabsTrigger value="board">Board</TabsTrigger>
            <TabsTrigger value="journal">Journal</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="brief" className="p-4 mt-0 space-y-4 text-xs sm:text-sm flex-1 overflow-y-auto">
          <div className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3.5 space-y-2">
            <p className="text-[11px] uppercase tracking-wider font-semibold text-[#FBBF24]">
              Incident Report
            </p>
            <RichSqlText text={mystery.storyIntroMd} className="text-[#E2E8F0]" />
          </div>
          <RichSqlText text={mystery.briefingMd} className="text-[#9AA4B8]" />
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-white">Investigation Objectives</p>
            <ul className="space-y-1.5 text-xs text-[#CBD5E1]">
              {mystery.objectives.map((obj, i) => (
                <li key={i} className="flex items-start gap-2">
                  <ShieldAlert className="h-3.5 w-3.5 text-[#FBBF24] shrink-0 mt-0.5" />
                  <RichSqlText text={obj} />
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-white/[0.08] pt-3 space-y-2">
            {mystery.hints.slice(0, hintsShown).map((h, i) => (
              <div
                key={i}
                className="rounded-lg border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-2.5 text-xs text-[#FDE68A] space-y-1"
              >
                <strong>Hint {i + 1}:</strong>
                <RichSqlText text={h} />
              </div>
            ))}
            {hintsShown < mystery.hints.length && (
              <Button size="sm" variant="outline" onClick={handleRevealHint}>
                <Lightbulb className="h-3.5 w-3.5 text-[#FBBF24]" />
                Reveal Hint {hintsShown + 1}
              </Button>
            )}
          </div>
        </TabsContent>

        <TabsContent value="suspects" className="p-4 mt-0 space-y-2.5 flex-1 overflow-y-auto">
          {mystery.suspects.map((s) => (
            <div
              key={s.name}
              className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3 flex items-start justify-between gap-2"
            >
              <div className="space-y-0.5">
                <p className="text-sm font-semibold text-white flex items-center gap-1.5">
                  <UserCheck className="h-3.5 w-3.5 text-[#22D3EE]" />
                  {s.name}
                </p>
                <p className="text-xs text-[#C4B5FD]">{s.role}</p>
                <p className="text-xs text-[#9AA4B8]">{s.note}</p>
              </div>
              <Button
                size="sm"
                variant="ghost"
                className="text-[11px] h-7"
                onClick={() => setCulpritInput(s.name)}
              >
                Select
              </Button>
            </div>
          ))}
        </TabsContent>

        <TabsContent value="clues" className="p-4 mt-0 space-y-2.5 flex-1 overflow-y-auto">
          {mystery.clues.map((c) => {
            const unlocked = unlockedClues.includes(c.id) || c.isStarter || solved;
            return (
              <div
                key={c.id}
                className={`rounded-xl border p-3 text-xs space-y-1 ${
                  unlocked
                    ? "border-[#22C55E]/30 bg-[#22C55E]/10"
                    : "border-white/[0.06] bg-[#0D1117] opacity-65"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">
                    Clue #{c.orderIndex}: {c.title}
                  </span>
                  <KeyRound className="h-3.5 w-3.5 text-[#FBBF24]" />
                </div>
                <RichSqlText
                  text={
                    unlocked
                      ? c.clueText
                      : `Locked — query related tables (${c.description}) to uncover this lead.`
                  }
                  className="text-[#CBD5E1]"
                />
              </div>
            );
          })}
        </TabsContent>

        <TabsContent value="board" className="p-3 mt-0 flex-1 overflow-y-auto">
          <EvidenceBoard
            caseSlug={mystery.slug}
            suspects={mystery.suspects.map((s) => s.name)}
            clues={mystery.clues
              .filter((c) => unlockedClues.includes(c.id) || c.isStarter || solved)
              .map((c) => c.title)}
          />
        </TabsContent>

        <TabsContent value="journal" className="p-4 mt-0 space-y-3 flex-1 overflow-y-auto">
          <p className="text-xs text-[#9AA4B8]">
            Record suspicious IDs, timestamps, and findings as you query the evidence database.
          </p>
          <Textarea
            value={journal}
            onChange={(e) => setJournal(e.target.value)}
            rows={8}
            placeholder="Write your forensic findings here..."
          />
          <Button size="sm" variant="secondary" onClick={handleSaveJournal}>
            <Save className="h-3.5 w-3.5" />
            Save Journal Notes
          </Button>
        </TabsContent>
      </Tabs>
    </Card>
  );

  const verdictCard = (
    <Card className="border-[#8B5CF6]/30 h-full overflow-y-auto">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Submit Final Investigation Verdict</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <RichSqlText text={mystery.finalQuestionPrompt} className="text-xs text-[#CBD5E1]" />
        <form onSubmit={handleSubmitVerdict} className="flex gap-2">
          <Input
            value={culpritInput}
            onChange={(e) => setCulpritInput(e.target.value)}
            placeholder="Enter culprit name or key evidence..."
            required
          />
          <Button type="submit" disabled={submitting}>
            <Send className="h-3.5 w-3.5" />
            {submitting ? "Checking..." : "Submit"}
          </Button>
        </form>
        {solved && explanation && (
          <div className="rounded-xl border border-[#22C55E]/35 bg-[#22C55E]/10 p-3 text-xs text-[#DCFCE7] space-y-1">
            <p className="font-semibold text-[#4ADE80]">Forensic Case Resolution</p>
            <RichSqlText text={explanation} />
          </div>
        )}
      </CardContent>
    </Card>
  );

  const terminalToolbar = (
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#10131B] px-3 py-2 shrink-0">
      <EngineSelector
        engine={engine}
        onChange={(e) => {
          setEngine(e);
          setResult(null);
        }}
        version={engineVersion}
        error={initError}
      />
      <Button size="sm" onClick={handleRun} disabled={!ready || running}>
        <Play className="h-3.5 w-3.5" />
        {running ? "Querying..." : "Run Query"}
      </Button>
    </div>
  );

  const editorNode = (
    <SqlMonacoEditor
      value={sql}
      onChange={setSql}
      engine={engine}
      tables={tables}
      onRun={handleRun}
      errorMessage={result && !result.ok ? result.error?.message : null}
    />
  );

  const schemaCard = (
    <Card className="h-full overflow-hidden">
      <SchemaExplorer
        tables={tables}
        onPreviewTable={async (tbl) => {
          const r = await previewTable(tbl);
          setResult(r);
        }}
      />
    </Card>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <Link
            href="/mystery"
            className="inline-flex items-center gap-1.5 text-xs text-[#9AA4B8] hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Detective Desk
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
              <FileSearch className="h-5 w-5 text-[#FBBF24]" />
              {mystery.title}
            </h1>
            <CaseFileStamp solved={solved} />
            {solved ? (
              <Badge variant="success">
                <CheckCircle2 className="h-3 w-3" /> Case Closed
              </Badge>
            ) : (
              <Badge variant="warning">Active Investigation</Badge>
            )}
          </div>
        </div>
        <Badge variant="cyan">Reward: +{mystery.xpReward} XP</Badge>
      </div>

      {isDesktop ? (
        <div className="h-[calc(100vh-10.5rem)] min-h-[640px]">
          <Group orientation="horizontal" className="h-full">
            <Panel defaultSize="42%" minSize="26%" maxSize="65%">
              <Group orientation="vertical" className="h-full">
                <Panel defaultSize="64%" minSize="30%">
                  {dossierCard}
                </Panel>
                <ResizeHandle orientation="vertical" />
                <Panel defaultSize="36%" minSize="20%">
                  {verdictCard}
                </Panel>
              </Group>
            </Panel>

            <ResizeHandle orientation="horizontal" />

            <Panel defaultSize="58%" minSize="32%">
              <Group orientation="vertical" className="h-full">
                <Panel defaultSize="38%" minSize="18%">
                  <Card className="overflow-hidden flex flex-col h-full min-h-0">
                    {terminalToolbar}
                    <div className="flex-1 min-h-0">{editorNode}</div>
                  </Card>
                </Panel>
                <ResizeHandle orientation="vertical" />
                <Panel defaultSize="34%" minSize="18%">
                  <Card className="overflow-auto h-full min-h-0">
                    <ResultTable result={result} />
                  </Card>
                </Panel>
                <ResizeHandle orientation="vertical" />
                <Panel defaultSize="28%" minSize="14%">
                  {schemaCard}
                </Panel>
              </Group>
            </Panel>
          </Group>
        </div>
      ) : (
        <div className="space-y-4">
          {dossierCard}
          {verdictCard}
          <Card className="overflow-hidden flex flex-col">
            {terminalToolbar}
            <div className="h-[260px]">{editorNode}</div>
            <div className="border-t border-white/[0.08] max-h-[280px] overflow-auto">
              <ResultTable result={result} />
            </div>
          </Card>
          <div className="h-[280px]">{schemaCard}</div>
        </div>
      )}
    </div>
  );
}
