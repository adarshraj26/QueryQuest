"use client";

import * as React from "react";
import { useSession } from "next-auth/react";
import { Group, Panel } from "react-resizable-panels";
import { format as formatSql } from "sql-formatter";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  BookOpen,
  Bookmark,
  Copy,
  FileSpreadsheet,
  Files,
  Link2,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Play,
  Plus,
  RotateCcw,
  Save,
  Sparkles,
  Table2,
  Trash2,
  X,
} from "lucide-react";
import { diagnoseSqlMistake } from "@/lib/sql-engine/mistake-diagnoser";
import { ErDiagramCanvas } from "./ErDiagramCanvas";
import { CsvImportDialog } from "./CsvImportDialog";
import { ResultChartPanel } from "./ResultChartPanel";
import { QueryExportButtons } from "./QueryExportButtons";
import { DialectTranslatorDialog } from "./DialectTranslatorDialog";
import { SchemaBuilderDialog } from "./SchemaBuilderDialog";
import { ALL_DATASETS } from "@/data/datasets";
import { useSqlEngine } from "@/lib/sql-engine/useSqlEngine";
import type { SqlEngine, SqlExecutionResult } from "@/lib/sql-engine/types";
import { SqlMonacoEditor } from "./SqlMonacoEditor";
import { SchemaExplorer } from "./SchemaExplorer";
import { ResultTable } from "./ResultTable";
import { EngineSelector } from "./EngineSelector";
import { GuidedTour, type TourStep } from "@/components/onboarding/GuidedTour";
import "./glaze-playground.css";

const PLAYGROUND_TOUR_STEPS: TourStep[] = [
  {
    target: "pg-engine",
    title: "Switch PostgreSQL & MySQL 8.0",
    description:
      "Toggle between isolated browser PostgreSQL (PGlite) and real MySQL 8.0 execution anytime.",
    placement: "bottom",
  },
  {
    target: "pg-schema",
    title: "Inspect Tables & Relationships",
    description:
      "Expand tables to see column types, primary keys, and foreign keys. Click the eye icon to preview rows.",
    placement: "right",
  },
  {
    target: "pg-editor",
    title: "Write your SQL code here",
    description:
      "Full Monaco SQL editor with syntax highlighting, autocomplete, formatting, and multi-tab queries.",
    placement: "bottom",
  },
  {
    target: "pg-run",
    title: "When you are ready, run the code!",
    description:
      "Click Run (or press Ctrl/Cmd + Enter) to execute your query against the live database.",
    placement: "bottom",
  },
  {
    target: "pg-results",
    title: "Results, Charts & ER Diagram",
    description:
      "Inspect query output, export CSV/JSON, chart results visually, or open the interactive ER diagram.",
    placement: "top",
  },
];
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ResizeHandle } from "@/components/ui/ResizeHandle";

interface QueryTab {
  id: string;
  title: string;
  sql: string;
  datasetSlug: string;
}

interface SavedQueryRecord {
  id: string;
  title: string;
  sql: string;
  engine: "POSTGRESQL" | "MYSQL";
  datasetSlug: string;
  updatedAt: string;
}

const DEFAULT_SQL = "";

const STORAGE_KEY = "queryquest_playground_tabs_v2";

export function SqlPlaygroundWorkspace() {
  const { data: session } = useSession();
  const {
    engine,
    setEngine,
    datasetSlug,
    setDatasetSlug,
    ready,
    initializing,
    initError,
    engineVersion,
    tables,
    execute,
    previewTable,
    reset,
  } = useSqlEngine("postgresql", "ecommerce");

  const [tabs, setTabs] = React.useState<QueryTab[]>([
    {
      id: "tab-1",
      title: "query_1.sql",
      sql: DEFAULT_SQL,
      datasetSlug: "ecommerce",
    },
  ]);
  const [activeTabId, setActiveTabId] = React.useState("tab-1");
  const [result, setResult] = React.useState<SqlExecutionResult | null>(null);
  const [running, setRunning] = React.useState(false);
  const [history, setHistory] = React.useState<
    Array<{ id: string; sql: string; engine: SqlEngine; ok: boolean; ms: number; rows: number; at: string }>
  >([]);

  const [showLeft, setShowLeft] = React.useState(true);
  const [showRight, setShowRight] = React.useState(true);
  const [maximized, setMaximized] = React.useState(false);
  const [resetOpen, setResetOpen] = React.useState(false);
  const [saveOpen, setSaveOpen] = React.useState(false);
  const [csvOpen, setCsvOpen] = React.useState(false);
  const [assistantOpen, setAssistantOpen] = React.useState(false);
  const [schemaBuilderOpen, setSchemaBuilderOpen] = React.useState(false);
  const [saveTitle, setSaveTitle] = React.useState("");
  const [savedQueries, setSavedQueries] = React.useState<SavedQueryRecord[]>([]);
  const [mobileSection, setMobileSection] = React.useState<"editor" | "schema" | "saved">("editor");

  // Restore saved draft tabs from localStorage safely after mount
  React.useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as { tabs: QueryTab[]; activeTabId: string };
          if (Array.isArray(parsed.tabs) && parsed.tabs.length > 0) {
            setTabs(parsed.tabs);
            setActiveTabId(parsed.activeTabId || parsed.tabs[0].id);
          }
        }
      } catch {
        // Ignore malformed draft cache
      }
    });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ tabs, activeTabId })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [tabs, activeTabId]);

  const fetchSavedQueries = React.useCallback(async () => {
    if (!session?.user) return;
    try {
      const res = await fetch("/api/saved-queries");
      if (res.ok) {
        const data = await res.json();
        setSavedQueries(data.queries ?? []);
      }
    } catch {
      // Ignore transient errors
    }
  }, [session?.user]);

  React.useEffect(() => {
    if (!session?.user) return;
    let active = true;
    fetch("/api/saved-queries")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.queries) {
          setSavedQueries(data.queries);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [session?.user]);

  const activeTab = tabs.find((t) => t.id === activeTabId) ?? tabs[0];

  const updateActiveSql = React.useCallback(
    (newSql: string) => {
      setTabs((prev) =>
        prev.map((t) => (t.id === activeTab.id ? { ...t, sql: newSql } : t))
      );
    },
    [activeTab.id]
  );

  const handleRun = async () => {
    if (!activeTab?.sql.trim()) {
      toast.error("Write a SQL statement first.");
      return;
    }
    if (!ready && engine === "mysql" && initError) {
      toast.error("MySQL 8.0 sandbox is offline. Switch to PostgreSQL or start the MySQL 8.0 sandbox.");
      return;
    }
    setRunning(true);
    try {
      const res = await execute(activeTab.sql);
      setResult(res);
      setHistory((prev) => [
        {
          id: crypto.randomUUID(),
          sql: activeTab.sql,
          engine,
          ok: res.ok,
          ms: res.executionTimeMs,
          rows: res.rowCount,
          at: new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 24),
      ]);
      if (!res.ok) {
        toast.error(res.error?.category ?? "SQL error");
      }
    } finally {
      setRunning(false);
    }
  };

  const handleFormat = () => {
    if (!activeTab?.sql.trim()) return;
    try {
      const formatted = formatSql(activeTab.sql, {
        language: engine === "mysql" ? "mysql" : "postgresql",
        keywordCase: "upper",
      });
      updateActiveSql(formatted);
      toast.success("SQL formatted");
    } catch {
      toast.error("Unable to format SQL with syntax errors.");
    }
  };

  const handleOpenSave = () => {
    if (!session?.user) {
      toast.error("Sign in to save queries to your QueryQuest account.");
      return;
    }
    setSaveTitle(activeTab?.title.replace(/\.sql$/, "") || "My SQL Query");
    setSaveOpen(true);
  };

  const handleConfirmSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!saveTitle.trim() || !activeTab) return;
    const res = await fetch("/api/saved-queries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: saveTitle.trim(),
        sql: activeTab.sql,
        engine,
        datasetSlug,
      }),
    });
    if (res.ok) {
      toast.success(`Saved to ${engine === "mysql" ? "MySQL" : "PostgreSQL"} library`);
      setSaveOpen(false);
      void fetchSavedQueries();
    } else {
      const data = await res.json().catch(() => ({}));
      toast.error(data.error || "Failed to save query.");
    }
  };

  const handleDeleteSaved = async (id: string) => {
    const res = await fetch(`/api/saved-queries?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setSavedQueries((prev) => prev.filter((q) => q.id !== id));
      toast.success("Saved query deleted");
    }
  };

  const handleAddTab = () => {
    const num = tabs.length + 1;
    const newTab: QueryTab = {
      id: `tab-${Date.now()}`,
      title: `query_${num}.sql`,
      sql: "",
      datasetSlug,
    };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTab.id);
  };

  const handleDuplicateTab = () => {
    if (!activeTab) return;
    const copy: QueryTab = {
      id: `tab-${Date.now()}`,
      title: `${activeTab.title.replace(/\.sql$/, "")}_copy.sql`,
      sql: activeTab.sql,
      datasetSlug: activeTab.datasetSlug,
    };
    setTabs((prev) => [...prev, copy]);
    setActiveTabId(copy.id);
    toast.success("Duplicated query tab");
  };

  const handleCloseTab = (id: string) => {
    if (tabs.length <= 1) return;
    const idx = tabs.findIndex((t) => t.id === id);
    const remaining = tabs.filter((t) => t.id !== id);
    setTabs(remaining);
    if (activeTabId === id) {
      setActiveTabId(remaining[Math.max(0, idx - 1)].id);
    }
  };

  const handlePreviewTable = async (tableName: string) => {
    const res = await previewTable(tableName);
    setResult(res);
    setMobileSection("editor");
  };

  const handleDatasetChange = (slug: string) => {
    setDatasetSlug(slug);
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTab.id ? { ...t, datasetSlug: slug } : t))
    );
    setResult(null);
  };

  const handleEngineSwitch = (nextEngine: SqlEngine) => {
    setEngine(nextEngine);
    setResult(null);
    toast.info(
      `Switched to ${nextEngine === "postgresql" ? "PostgreSQL (PGlite)" : "MySQL 8.0"} — editor draft preserved.`
    );
  };

  const handleCopyQuery = async () => {
    if (!activeTab?.sql) return;
    await navigator.clipboard.writeText(activeTab.sql);
    toast.success("Query copied to clipboard");
  };

  const handleConfirmReset = async () => {
    setResetOpen(false);
    await reset();
    setResult(null);
    toast.success(`Reset "${datasetSlug}" sandbox tables to initial seed state.`);
  };

  const rightPanelContent = (
    <div className="flex flex-col h-full min-h-0 bg-transparent">
      <Tabs defaultValue="saved" className="flex flex-col h-full min-h-0">
        <div className="p-2.5 border-b border-white/[0.07]">
          <TabsList className="w-full grid grid-cols-2 rounded-xl bg-black/20 p-1">
            <TabsTrigger value="saved" className="rounded-lg text-xs">Saved Queries</TabsTrigger>
            <TabsTrigger value="docs" className="rounded-lg text-xs">Dialect Guide</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="saved" className="flex-1 overflow-y-auto p-3 mt-0 space-y-2.5">
          {!session?.user ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#151A24] p-4 text-xs text-[#9AA4B8] space-y-2">
              <Bookmark className="h-4 w-4 text-[#8B5CF6]" />
              <p className="font-medium text-white">Sign in to sync saved queries</p>
              <p>Your active tabs still auto-save locally in this browser.</p>
            </div>
          ) : savedQueries.length === 0 ? (
            <div className="rounded-xl border border-white/[0.08] bg-[#151A24] p-4 text-xs text-[#9AA4B8] space-y-1.5">
              <p className="font-medium text-white">No saved queries yet</p>
              <p>Press Ctrl/Cmd + S or click Save to store a query for PostgreSQL or MySQL.</p>
            </div>
          ) : (
            savedQueries.map((sq) => (
              <div
                key={sq.id}
                className="rounded-xl border border-white/[0.08] bg-[#151A24] p-3 space-y-2 hover:border-white/[0.16] transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const nextEng = sq.engine === "MYSQL" ? "mysql" : "postgresql";
                      setEngine(nextEng);
                      setDatasetSlug(sq.datasetSlug);
                      updateActiveSql(sq.sql);
                      setMobileSection("editor");
                    }}
                    className="text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <p className="truncate text-xs font-semibold text-white">{sq.title}</p>
                    <p className="text-[10px] text-[#687389] mt-0.5">{sq.datasetSlug}</p>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <Badge variant={sq.engine === "MYSQL" ? "mysql" : "pg"} className="text-[10px]">
                      {sq.engine === "MYSQL" ? "MySQL" : "PG"}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => handleDeleteSaved(sq.id)}
                      className="text-[#687389] hover:text-[#F87171] cursor-pointer"
                      aria-label="Delete saved query"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <pre className="truncate font-mono text-[11px] text-[#9AA4B8] bg-[#0D1117] rounded px-2 py-1">
                  {sq.sql}
                </pre>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="docs" className="flex-1 overflow-y-auto p-3 mt-0 space-y-3 text-xs">
          <div className="rounded-xl border border-white/[0.08] bg-[#151A24] p-3 space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-white">
              <BookOpen className="h-3.5 w-3.5 text-[#22D3EE]" />
              PostgreSQL vs MySQL Quick Ref
            </div>
            <div className="space-y-2 text-[#9AA4B8]">
              <div>
                <p className="font-medium text-[#CBD5E1]">String Concat</p>
                <p className="font-mono text-[11px]">PG: a || &apos; &apos; || b · MySQL: CONCAT(a, &apos; &apos;, b)</p>
              </div>
              <div>
                <p className="font-medium text-[#CBD5E1]">Case-Insensitive Match</p>
                <p className="font-mono text-[11px]">PG: ILIKE · MySQL: LIKE (ci collation)</p>
              </div>
              <div>
                <p className="font-medium text-[#CBD5E1]">String Aggregation</p>
                <p className="font-mono text-[11px]">PG: STRING_AGG(x, &apos;,&apos;) · MySQL: GROUP_CONCAT(x)</p>
              </div>
              <div>
                <p className="font-medium text-[#CBD5E1]">Date Format</p>
                <p className="font-mono text-[11px]">PG: TO_CHAR(d, &apos;YYYY-MM&apos;) · MySQL: DATE_FORMAT(d, &apos;%Y-%m&apos;)</p>
              </div>
              <div>
                <p className="font-medium text-[#CBD5E1]">Upsert</p>
                <p className="font-mono text-[11px]">PG: ON CONFLICT DO UPDATE · MySQL: ON DUPLICATE KEY UPDATE</p>
              </div>
            </div>
          </div>
          <div className="rounded-xl border border-white/[0.08] bg-[#151A24] p-3 space-y-1.5 text-[#9AA4B8]">
            <p className="font-semibold text-white flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-[#8B5CF6]" />
              Shortcuts
            </p>
            <p><kbd className="font-mono text-white">Ctrl/Cmd + Enter</kbd> Run SQL</p>
            <p><kbd className="font-mono text-white">Ctrl/Cmd + Shift + F</kbd> Format SQL</p>
            <p><kbd className="font-mono text-white">Ctrl/Cmd + S</kbd> Save Query</p>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );

  return (
    <div className="qq-pg-shell flex flex-col h-[calc(100vh-4rem)] min-h-[580px] p-2.5 gap-2.5">
      {/* Futuristic Floating Command Deck Toolbar */}
      <div className="qq-pg-deck flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <div data-tour="pg-engine">
            <EngineSelector
              engine={engine}
              onChange={handleEngineSwitch}
              version={engineVersion}
              error={initError}
            />
          </div>

          <Select value={datasetSlug} onValueChange={handleDatasetChange}>
            <SelectTrigger className="h-8 w-[200px] rounded-xl text-xs bg-white/[0.04] border-white/[0.1]">
              <SelectValue placeholder="Choose dataset" />
            </SelectTrigger>
            <SelectContent>
              {ALL_DATASETS.map((d) => (
                <SelectItem key={d.slug} value={d.slug}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] tracking-wider uppercase text-[#9AA4B8]">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                initError
                  ? "bg-amber-400"
                  : initializing
                  ? "bg-sky-400 qq-pg-live-dot"
                  : "bg-emerald-400 qq-pg-live-dot"
              }`}
            />
            {initError ? "Offline" : initializing ? "Booting" : "Engine Live"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            data-tour="pg-run"
            type="button"
            onClick={handleRun}
            disabled={running || initializing}
            className="qq-pg-run-btn inline-flex h-8 items-center gap-1.5 rounded-full px-4 text-xs font-semibold disabled:opacity-50 cursor-pointer keep-white"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {running ? "Running..." : "Run Query"}
          </button>

          <div className="qq-pg-tool-group">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleFormat}
              title="Format SQL (Ctrl/Cmd + Shift + F)"
              className="h-7 rounded-lg hidden sm:inline-flex text-xs"
            >
              Format
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleOpenSave}
              title="Save Query (Ctrl/Cmd + S)"
              className="h-7 rounded-lg text-xs"
            >
              <Save className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Save</span>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCopyQuery}
              title="Copy Query"
              className="h-7 w-7 p-0 rounded-lg hidden md:inline-flex"
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleDuplicateTab}
              title="Duplicate Tab"
              className="h-7 w-7 p-0 rounded-lg hidden md:inline-flex"
            >
              <Files className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="qq-pg-tool-group">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setAssistantOpen(true)}
              title="Translate PG ↔ MySQL or Explain query in plain English"
              className="h-7 rounded-lg text-xs text-[#C4B5FD] hover:text-white"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">Translate / Explain</span>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setSchemaBuilderOpen(true)}
              title="Visual CREATE TABLE Builder"
              className="h-7 rounded-lg text-xs text-[#A78BFA] hover:text-white"
            >
              <Table2 className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">New Table</span>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setCsvOpen(true)}
              title="Import CSV as a queryable table"
              className="h-7 rounded-lg text-xs text-[#67E8F9] hover:text-white"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Import CSV</span>
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setResetOpen(true)}
              title="Reset dataset tables"
              className="h-7 rounded-lg text-xs text-[#FBBF24] hover:text-[#FBBF24]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset DB</span>
            </Button>
          </div>

          <div className="hidden lg:flex qq-pg-tool-group">
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7 rounded-lg"
              onClick={() => setShowLeft((v) => !v)}
              title="Toggle Schema Explorer"
            >
              {showLeft ? <PanelLeftClose className="h-3.5 w-3.5" /> : <PanelLeftOpen className="h-3.5 w-3.5" />}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7 rounded-lg"
              onClick={() => setShowRight((v) => !v)}
              title="Toggle Reference & Saved Panel"
            >
              {showRight ? <PanelRightClose className="h-3.5 w-3.5" /> : <PanelRightOpen className="h-3.5 w-3.5" />}
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7 rounded-lg"
              onClick={() => setMaximized((v) => !v)}
              title={maximized ? "Restore Panels" : "Maximize Editor"}
            >
              {maximized ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
            </Button>
          </div>
        </div>
      </div>

      {/* MySQL Offline Notice Banner */}
      {engine === "mysql" && initError && (
        <div className="border-b border-[#F59E0B]/30 bg-[#F59E0B]/10 px-4 py-2 text-xs text-[#FDE68A] flex flex-wrap items-center justify-between gap-2">
          <span>
            <strong>MySQL 8.0 Sandbox Unavailable:</strong> {initError} QueryQuest never simulates MySQL with SQLite or PostgreSQL.
          </span>
          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => handleEngineSwitch("postgresql")}>
            Switch to PostgreSQL (WASM)
          </Button>
        </div>
      )}

      {/* Mobile Tab Switcher */}
      <div className="flex lg:hidden border-b border-white/[0.08] bg-[#10131B] px-3 py-1.5 gap-1.5">
        {(["editor", "schema", "saved"] as const).map((sec) => (
          <button
            key={sec}
            type="button"
            onClick={() => setMobileSection(sec)}
            className={`flex-1 rounded-lg py-1.5 text-xs font-medium capitalize cursor-pointer ${
              mobileSection === sec
                ? "bg-[#8B5CF6]/20 text-white border border-[#8B5CF6]/30"
                : "text-[#9AA4B8] border border-transparent"
            }`}
          >
            {sec === "editor" ? "Editor & Results" : sec === "schema" ? "Tables & Schema" : "Saved & Docs"}
          </button>
        ))}
      </div>

      {/* Desktop Resizable 3-Pane Futuristic Cockpit */}
      <div className="hidden lg:flex flex-1 min-h-0">
        <Group orientation="horizontal" className="flex-1 gap-2">
          {showLeft && !maximized && (
            <>
              <Panel defaultSize="21%" minSize="15%" maxSize="34%">
                <div data-tour="pg-schema" className="qq-pg-pane h-full min-h-0">
                  <SchemaExplorer
                    tables={tables}
                    loading={initializing}
                    onPreviewTable={handlePreviewTable}
                    onInsertIdentifier={(ident) =>
                      updateActiveSql(`${activeTab.sql}${activeTab.sql.endsWith(" ") ? "" : " "}${ident}`)
                    }
                  />
                </div>
              </Panel>
              <ResizeHandle orientation="horizontal" />
            </>
          )}

          <Panel minSize="35%">
            <Group orientation="vertical" className="gap-2">
              <Panel defaultSize="56%" minSize="25%">
                <div className="qq-pg-pane flex flex-col h-full min-h-0">
                  {/* Futuristic Query Tabs Bar */}
                  <div className="flex items-center gap-1 overflow-x-auto border-b border-white/[0.07] bg-black/20 px-2.5 pt-2">
                    {tabs.map((tab) => (
                      <div
                        key={tab.id}
                        className={`group flex items-center gap-2 rounded-t-xl border-x border-t px-3.5 py-1.5 text-xs font-mono transition-all ${
                          tab.id === activeTab.id
                            ? "qq-pg-tab-active"
                            : "border-transparent text-[#9AA4B8] hover:text-white hover:bg-white/[0.04]"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            tab.id === activeTab.id ? "bg-[#FF5512]" : "bg-white/20"
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setActiveTabId(tab.id)}
                          className="cursor-pointer truncate max-w-[140px]"
                        >
                          {tab.title}
                        </button>
                        {tabs.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleCloseTab(tab.id)}
                            className="text-[#687389] hover:text-white cursor-pointer"
                            aria-label="Close tab"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={handleAddTab}
                      title="New query tab"
                      className="ml-1 rounded-lg p-1.5 text-[#9AA4B8] hover:bg-white/[0.06] hover:text-white cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div data-tour="pg-editor" className="flex-1 min-h-0">
                    <SqlMonacoEditor
                      value={activeTab?.sql ?? ""}
                      onChange={updateActiveSql}
                      engine={engine}
                      tables={tables}
                      onRun={handleRun}
                      onSave={handleOpenSave}
                      onFormat={handleFormat}
                      errorMessage={result && !result.ok ? result.error?.message : null}
                    />
                  </div>

                  {/* Sleek Editor Telemetry HUD Strip */}
                  <div className="qq-pg-hud flex items-center justify-between px-3.5 py-1.5 gap-3 shrink-0">
                    <div className="flex items-center gap-3 min-w-0 truncate">
                      <span className="uppercase tracking-wider">{engine === "mysql" ? "MySQL 8.0" : "PostgreSQL"}</span>
                      <span className="opacity-40">·</span>
                      <span className="truncate">{datasetSlug}</span>
                      <span className="opacity-40">·</span>
                      <span>{tables.length} tables</span>
                    </div>
                    <div className="hidden sm:flex items-center gap-3 shrink-0">
                      {result && result.ok && (
                        <span className="text-emerald-400">
                          {result.rowCount} rows · {result.executionTimeMs}ms
                        </span>
                      )}
                      <span>Ctrl+Enter Run</span>
                      <span>Ctrl+S Save</span>
                    </div>
                  </div>
                </div>
              </Panel>

              {!maximized && (
                <>
                  <ResizeHandle orientation="vertical" />
                  <Panel defaultSize="44%" minSize="18%">
                    <Tabs defaultValue="results" className="qq-pg-pane flex flex-col h-full min-h-0" data-tour="pg-results">
                      <div className="flex items-center justify-between border-b border-white/[0.07] bg-black/20 px-3 py-1.5">
                        <TabsList className="h-7 bg-transparent border-0 p-0 gap-1.5">
                          <TabsTrigger value="results" className="h-6 rounded-full px-3 text-xs data-[state=active]:bg-[#FF5512]/15 data-[state=active]:text-[#FF5512]">
                            Results
                          </TabsTrigger>
                          <TabsTrigger value="chart" className="h-6 rounded-full px-3 text-xs gap-1 data-[state=active]:bg-[#FF5512]/15 data-[state=active]:text-[#FF5512]">
                            <BarChart3 className="h-3 w-3" /> Chart
                          </TabsTrigger>
                          <TabsTrigger value="er" className="h-6 rounded-full px-3 text-xs gap-1 data-[state=active]:bg-[#FF5512]/15 data-[state=active]:text-[#FF5512]">
                            <Link2 className="h-3 w-3" /> ER Diagram
                          </TabsTrigger>
                          <TabsTrigger value="history" className="h-6 rounded-full px-3 text-xs data-[state=active]:bg-[#FF5512]/15 data-[state=active]:text-[#FF5512]">
                            Session History ({history.length})
                          </TabsTrigger>
                        </TabsList>
                        <QueryExportButtons result={result} />
                      </div>
                      <TabsContent value="results" className="flex-1 min-h-0 mt-0 overflow-auto">
                        {result && !result.ok && (() => {
                          const diags = diagnoseSqlMistake(
                            activeTab?.sql ?? "",
                            result.error?.message,
                            engine
                          );
                          if (diags.length === 0) return null;
                          return (
                            <div className="border-b border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3 space-y-2">
                              {diags.map((d) => (
                                <div key={d.id} className="space-y-1 text-xs">
                                  <div className="flex items-center gap-1.5 font-bold text-[#FBBF24]">
                                    <AlertTriangle className="h-3.5 w-3.5" />
                                    {d.title}
                                  </div>
                                  <p className="text-[#FDE68A]">{d.explanation}</p>
                                  {d.fixSnippet && (
                                    <pre className="rounded bg-[#0D1117] px-2.5 py-1.5 font-mono text-[11px] text-[#4ADE80]">
                                      Fix: {d.fixSnippet}
                                    </pre>
                                  )}
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                        <ResultTable result={result} />
                      </TabsContent>
                      <TabsContent value="chart" className="flex-1 min-h-0 mt-0 overflow-auto">
                        <ResultChartPanel result={result} />
                      </TabsContent>
                      <TabsContent value="er" className="flex-1 min-h-0 mt-0 p-2">
                        <ErDiagramCanvas
                          tables={tables}
                          onInsertSql={(snippet) => updateActiveSql(snippet)}
                        />
                      </TabsContent>
                      <TabsContent value="history" className="flex-1 overflow-y-auto mt-0 p-3 space-y-2">
                        {history.length === 0 ? (
                          <p className="text-xs text-[#687389]">Executed queries in this session appear here.</p>
                        ) : (
                          history.map((h) => (
                            <div
                              key={h.id}
                              onClick={() => updateActiveSql(h.sql)}
                              className="rounded-lg border border-white/[0.08] bg-[#151A24] p-2.5 text-xs cursor-pointer hover:border-white/[0.16]"
                            >
                              <div className="flex items-center justify-between mb-1">
                                <div className="flex items-center gap-1.5">
                                  <Badge variant={h.ok ? "success" : "destructive"}>
                                    {h.ok ? `${h.rows} rows` : "Error"}
                                  </Badge>
                                  <Badge variant={h.engine === "mysql" ? "mysql" : "pg"}>
                                    {h.engine}
                                  </Badge>
                                </div>
                                <span className="text-[11px] text-[#687389]">
                                  {h.ms} ms · {h.at}
                                </span>
                              </div>
                              <pre className="truncate font-mono text-[11px] text-[#CBD5E1]">{h.sql}</pre>
                            </div>
                          ))
                        )}
                      </TabsContent>
                    </Tabs>
                  </Panel>
                </>
              )}
            </Group>
          </Panel>

          {showRight && !maximized && (
            <>
              <ResizeHandle orientation="horizontal" />
              <Panel defaultSize="22%" minSize="16%" maxSize="34%">
                <div className="qq-pg-pane h-full min-h-0">
                  {rightPanelContent}
                </div>
              </Panel>
            </>
          )}
        </Group>
      </div>

      {/* Mobile / Tablet Responsive Layout */}
      <div className="flex flex-col flex-1 min-h-0 lg:hidden">
        {mobileSection === "schema" && (
          <div className="flex-1 min-h-0">
            <SchemaExplorer
              tables={tables}
              loading={initializing}
              onPreviewTable={handlePreviewTable}
            />
          </div>
        )}
        {mobileSection === "saved" && <div className="flex-1 min-h-0">{rightPanelContent}</div>}
        {mobileSection === "editor" && (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="h-[260px] border-b border-white/[0.08]">
              <SqlMonacoEditor
                value={activeTab?.sql ?? ""}
                onChange={updateActiveSql}
                engine={engine}
                tables={tables}
                onRun={handleRun}
                onSave={handleOpenSave}
                onFormat={handleFormat}
              />
            </div>
            <div className="flex-1 min-h-[220px] overflow-auto">
              <ResultTable result={result} />
            </div>
          </div>
        )}
      </div>

      {/* Destructive Reset Confirmation Dialog */}
      <Dialog open={resetOpen} onOpenChange={setResetOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Practice Database?</DialogTitle>
            <DialogDescription>
              This will drop and re-seed all tables in the <strong>{datasetSlug}</strong>{" "}
              ({engine === "mysql" ? "MySQL 8.0" : "PostgreSQL"}) sandbox. Any tables or rows you modified will be restored to default.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setResetOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmReset}>
              Confirm Reset
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Save Query Dialog */}
      <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Query</DialogTitle>
            <DialogDescription>
              Saved queries are stored privately in your account and linked to{" "}
              <strong>{engine === "mysql" ? "MySQL 8.0" : "PostgreSQL"}</strong>.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleConfirmSave} className="space-y-4">
            <Input
              required
              value={saveTitle}
              onChange={(e) => setSaveTitle(e.target.value)}
              placeholder="e.g. Monthly revenue by customer segment"
            />
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setSaveOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Save Query</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      {/* Bring Your Own CSV Dialog */}
      <CsvImportDialog
        open={csvOpen}
        onClose={() => setCsvOpen(false)}
        engine={engine}
        ready={ready}
        onImported={(tbl) => {
          updateActiveSql(`SELECT * FROM ${tbl} LIMIT 20;`);
          void previewTable(tbl).then(setResult);
        }}
      />

      {/* PG ↔ MySQL Auto-Translator & Plain-English Query Explainer */}
      <DialectTranslatorDialog
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
        sql={activeTab?.sql ?? ""}
        onApplySql={(nextSql) => updateActiveSql(nextSql)}
      />

      {/* Visual CREATE TABLE Schema Builder */}
      <SchemaBuilderDialog
        open={schemaBuilderOpen}
        onClose={() => setSchemaBuilderOpen(false)}
        engine={engine}
        ready={ready}
        onCreated={(tbl, ddl) => {
          updateActiveSql(`${ddl}\n\nSELECT * FROM ${tbl};`);
          void previewTable(tbl).then(setResult);
        }}
      />
      <GuidedTour
        tourId="playground"
        storageKey="queryquest_tour_playground_v1"
        steps={PLAYGROUND_TOUR_STEPS}
        autoStart
        startDelayMs={900}
      />
    </div>
  );
}
