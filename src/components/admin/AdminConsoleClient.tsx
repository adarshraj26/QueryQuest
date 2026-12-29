"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, Shield, Users, BookOpen, Code2, Flag, Database, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AdminPayload {
  overview: {
    usersCount: number;
    attemptsCount: number;
    modulesCount: number;
    challengesCount: number;
  };
  modules: Array<{ id: string; slug: string; title: string; orderIndex: number; _count: { lessons: number } }>;
  challenges: Array<{ id: string; slug: string; title: string; difficulty: string; questionType: string; xpReward: number; _count: { attempts: number } }>;
  datasets: Array<{ id: string; slug: string; name: string; category: string }>;
  achievements: Array<{ id: string; name: string; conditionType: string; conditionTarget: number; xpBonus: number }>;
  reports: Array<{ id: string; reason: string; details: string; status: string; user: { email: string }; challenge: { title: string; slug: string } }>;
}

export function AdminConsoleClient() {
  const [data, setData] = React.useState<AdminPayload | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Module form
  const [modTitle, setModTitle] = React.useState("");
  const [modSlug, setModSlug] = React.useState("");
  const [modDesc, setModDesc] = React.useState("");
  const [modOrder, setModOrder] = React.useState(10);

  // Lesson form
  const [lesModuleId, setLesModuleId] = React.useState("");
  const [lesDatasetId, setLesDatasetId] = React.useState("");
  const [lesTitle, setLesTitle] = React.useState("");
  const [lesSlug, setLesSlug] = React.useState("");
  const [lesSummary, setLesSummary] = React.useState("");
  const [lesExpl, setLesExpl] = React.useState("");
  const [lesSqlPg, setLesSqlPg] = React.useState("SELECT * FROM products LIMIT 5;");
  const [lesSqlMysql, setLesSqlMysql] = React.useState("SELECT * FROM products LIMIT 5;");
  const [lesOrder, setLesOrder] = React.useState(1);

  // Dataset form
  const [dsName, setDsName] = React.useState("");
  const [dsSlug, setDsSlug] = React.useState("");
  const [dsCat, setDsCat] = React.useState("Analytics");
  const [dsDesc, setDsDesc] = React.useState("");
  const [dsPgSchema, setDsPgSchema] = React.useState("CREATE TABLE items (id SERIAL PRIMARY KEY, name TEXT NOT NULL);");
  const [dsPgSeed, setDsPgSeed] = React.useState("INSERT INTO items (name) VALUES ('Sample');");
  const [dsMysqlSchema, setDsMysqlSchema] = React.useState("CREATE TABLE items (id INT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(120) NOT NULL);");
  const [dsMysqlSeed, setDsMysqlSeed] = React.useState("INSERT INTO items (name) VALUES ('Sample');");

  // Challenge form
  const [chTitle, setChTitle] = React.useState("");
  const [chSlug, setChSlug] = React.useState("");
  const [chDesc, setChDesc] = React.useState("");
  const [chDiff, setChDiff] = React.useState<"EASY" | "MEDIUM" | "HARD" | "EXPERT">("MEDIUM");
  const [chDatasetId, setChDatasetId] = React.useState("");
  const [chSqlPg, setChSqlPg] = React.useState("");
  const [chExpl, setChExpl] = React.useState("");
  const [chXp, setChXp] = React.useState(25);

  // Achievement edits map
  const [achDrafts, setAchDrafts] = React.useState<
    Record<string, { xpBonus: number; conditionTarget: number }>
  >({});

  const hydrateDefaults = React.useCallback((payload: AdminPayload) => {
    setData(payload);
    if (payload.datasets[0]) {
      setChDatasetId((prev) => prev || payload.datasets[0].id);
      setLesDatasetId((prev) => prev || payload.datasets[0].id);
    }
    if (payload.modules[0]) {
      setLesModuleId((prev) => prev || payload.modules[0].id);
    }
    setAchDrafts(
      Object.fromEntries(
        payload.achievements.map((a) => [
          a.id,
          { xpBonus: a.xpBonus, conditionTarget: a.conditionTarget },
        ])
      )
    );
  }, []);

  const loadData = React.useCallback(async () => {
    const res = await fetch("/api/admin/content");
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      setError(d.error || "Forbidden");
      return;
    }
    const payload = (await res.json()) as AdminPayload;
    hydrateDefaults(payload);
  }, [hydrateDefaults]);

  React.useEffect(() => {
    let active = true;
    fetch("/api/admin/content")
      .then(async (res) => {
        if (!active) return;
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          setError(d.error || "Forbidden");
          return;
        }
        const payload = (await res.json()) as AdminPayload;
        if (!active) return;
        hydrateDefaults(payload);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [hydrateDefaults]);

  if (error) {
    return (
      <Card className="p-8 border-[#EF4444]/40 bg-[#EF4444]/10 max-w-xl">
        <CardTitle className="text-[#F87171]">Access Denied</CardTitle>
        <p className="text-sm text-[#FCA5A5] mt-2">{error}</p>
      </Card>
    );
  }

  if (!data) {
    return <Card className="p-8 text-sm text-[#9AA4B8]">Loading Admin Console...</Card>;
  }

  const handleCreateModule = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "module",
        title: modTitle,
        slug: modSlug,
        description: modDesc,
        orderIndex: Number(modOrder),
      }),
    });
    if (res.ok) {
      toast.success("Module created!");
      setModTitle("");
      setModSlug("");
      setModDesc("");
      void loadData();
    } else {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error || "Failed to create module");
    }
  };

  const handleCreateLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "lesson",
        moduleId: lesModuleId,
        datasetId: lesDatasetId,
        title: lesTitle,
        slug: lesSlug,
        summary: lesSummary,
        explanationMd: lesExpl,
        interactiveSqlPg: lesSqlPg,
        interactiveSqlMysql: lesSqlMysql,
        orderIndex: Number(lesOrder),
      }),
    });
    if (res.ok) {
      toast.success("Lesson created!");
      setLesTitle("");
      setLesSlug("");
      setLesSummary("");
      setLesExpl("");
      void loadData();
    } else {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error || "Failed to create lesson");
    }
  };

  const handleCreateDataset = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "dataset",
        name: dsName,
        slug: dsSlug,
        category: dsCat,
        description: dsDesc,
        pgSchemaSql: dsPgSchema,
        pgSeedSql: dsPgSeed,
        mysqlSchemaSql: dsMysqlSchema,
        mysqlSeedSql: dsMysqlSeed,
      }),
    });
    if (res.ok) {
      toast.success("Dataset created!");
      setDsName("");
      setDsSlug("");
      setDsDesc("");
      void loadData();
    } else {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error || "Failed to create dataset");
    }
  };

  const handleCreateChallenge = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "challenge",
        title: chTitle,
        slug: chSlug,
        description: chDesc,
        difficulty: chDiff,
        questionType: "WRITE_SQL",
        supportedEngines: "BOTH",
        datasetId: chDatasetId,
        topicTags: ["SELECT"],
        solutionSqlPg: chSqlPg,
        solutionSqlMysql: chSqlPg,
        explanationMd: chExpl,
        hints: ["Inspect the schema tables.", "Verify expected columns.", "Test your query.", "Review reference."],
        xpReward: Number(chXp),
      }),
    });
    if (res.ok) {
      toast.success("Challenge created!");
      setChTitle("");
      setChSlug("");
      setChDesc("");
      setChSqlPg("");
      setChExpl("");
      void loadData();
    } else {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error || "Failed to create challenge");
    }
  };

  const handleUpdateReport = async (reportId: string, status: "REVIEWED" | "RESOLVED") => {
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "report_status", reportId, status }),
    });
    if (res.ok) {
      toast.success(`Report marked ${status}`);
      void loadData();
    }
  };

  const handleSaveAchievement = async (id: string) => {
    const draft = achDrafts[id];
    if (!draft) return;
    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "achievement",
        id,
        xpBonus: Number(draft.xpBonus),
        conditionTarget: Number(draft.conditionTarget),
      }),
    });
    if (res.ok) {
      toast.success("Achievement updated!");
      void loadData();
    } else {
      const d = await res.json().catch(() => ({}));
      toast.error(d.error || "Update failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Badge variant="warning">Server-Authorized Admin Console</Badge>
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
          <Shield className="h-6 w-6 text-[#F59E0B]" />
          Platform Content &amp; Operations
        </h1>
      </div>

      {/* Platform Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#9AA4B8]">Registered Users</p>
            <p className="text-2xl font-bold text-white">{data.overview.usersCount}</p>
          </div>
          <Users className="h-5 w-5 text-[#22D3EE]" />
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#9AA4B8]">Total Submissions</p>
            <p className="text-2xl font-bold text-white">{data.overview.attemptsCount}</p>
          </div>
          <Code2 className="h-5 w-5 text-[#8B5CF6]" />
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#9AA4B8]">Learning Modules</p>
            <p className="text-2xl font-bold text-white">{data.overview.modulesCount}</p>
          </div>
          <BookOpen className="h-5 w-5 text-[#22C55E]" />
        </Card>
        <Card className="p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#9AA4B8]">Published Challenges</p>
            <p className="text-2xl font-bold text-white">{data.overview.challengesCount}</p>
          </div>
          <Flag className="h-5 w-5 text-[#F59E0B]" />
        </Card>
      </div>

      <Tabs defaultValue="challenges">
        <TabsList className="flex flex-wrap h-auto">
          <TabsTrigger value="challenges">Challenges &amp; Stats</TabsTrigger>
          <TabsTrigger value="modules">Modules &amp; Lessons</TabsTrigger>
          <TabsTrigger value="datasets">Datasets ({data.datasets.length})</TabsTrigger>
          <TabsTrigger value="reports">Reports ({data.reports.length})</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="challenges" className="grid gap-6 lg:grid-cols-12 mt-4">
          <Card className="lg:col-span-5">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-[#8B5CF6]" /> Add SQL Challenge
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateChallenge} className="space-y-3">
                <Input placeholder="Title" value={chTitle} onChange={(e) => setChTitle(e.target.value)} required />
                <Input placeholder="slug-id" value={chSlug} onChange={(e) => setChSlug(e.target.value)} required />
                <Textarea placeholder="Challenge description..." value={chDesc} onChange={(e) => setChDesc(e.target.value)} required />
                <div className="grid grid-cols-2 gap-2">
                  <Select value={chDiff} onValueChange={(v) => setChDiff(v as typeof chDiff)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="EASY">EASY</SelectItem>
                      <SelectItem value="MEDIUM">MEDIUM</SelectItem>
                      <SelectItem value="HARD">HARD</SelectItem>
                      <SelectItem value="EXPERT">EXPERT</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input type="number" value={chXp} onChange={(e) => setChXp(Number(e.target.value))} placeholder="XP" />
                </div>
                <Select value={chDatasetId} onValueChange={setChDatasetId}>
                  <SelectTrigger><SelectValue placeholder="Dataset" /></SelectTrigger>
                  <SelectContent>
                    {data.datasets.map((d) => (
                      <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Textarea placeholder="Reference SQL..." value={chSqlPg} onChange={(e) => setChSqlPg(e.target.value)} required />
                <Textarea placeholder="Explanation..." value={chExpl} onChange={(e) => setChExpl(e.target.value)} required />
                <Button type="submit" className="w-full">Create Challenge</Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-7 p-4 space-y-2 max-h-[600px] overflow-y-auto">
            <CardTitle className="text-base pb-2">Recent Challenges &amp; Attempt Counts</CardTitle>
            {data.challenges.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0D1117] px-3 py-2 text-xs"
              >
                <div className="min-w-0 pr-2">
                  <p className="font-medium text-white truncate">{c.title}</p>
                  <p className="text-[#9AA4B8]">{c.difficulty} · {c.questionType} · {c.xpReward} XP</p>
                </div>
                <Badge variant="muted">{c._count.attempts} attempts</Badge>
              </div>
            ))}
          </Card>
        </TabsContent>

        <TabsContent value="modules" className="grid gap-6 lg:grid-cols-12 mt-4">
          <div className="lg:col-span-5 space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Add Learning Module</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateModule} className="space-y-3">
                  <Input placeholder="Module Title" value={modTitle} onChange={(e) => setModTitle(e.target.value)} required />
                  <Input placeholder="module-slug" value={modSlug} onChange={(e) => setModSlug(e.target.value)} required />
                  <Input type="number" placeholder="Order" value={modOrder} onChange={(e) => setModOrder(Number(e.target.value))} required />
                  <Textarea placeholder="Description" value={modDesc} onChange={(e) => setModDesc(e.target.value)} required />
                  <Button type="submit" className="w-full">Create Module</Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-1.5">
                  <Plus className="h-4 w-4 text-[#22D3EE]" /> Add Lesson
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateLesson} className="space-y-2.5">
                  <Select value={lesModuleId} onValueChange={setLesModuleId}>
                    <SelectTrigger><SelectValue placeholder="Module" /></SelectTrigger>
                    <SelectContent>
                      {data.modules.map((m) => (
                        <SelectItem key={m.id} value={m.id}>{m.orderIndex}. {m.title}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={lesDatasetId} onValueChange={setLesDatasetId}>
                    <SelectTrigger><SelectValue placeholder="Dataset" /></SelectTrigger>
                    <SelectContent>
                      {data.datasets.map((d) => (
                        <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input placeholder="Lesson Title" value={lesTitle} onChange={(e) => setLesTitle(e.target.value)} required />
                  <div className="grid grid-cols-3 gap-2">
                    <Input className="col-span-2" placeholder="lesson-slug" value={lesSlug} onChange={(e) => setLesSlug(e.target.value)} required />
                    <Input type="number" placeholder="Order" value={lesOrder} onChange={(e) => setLesOrder(Number(e.target.value))} required />
                  </div>
                  <Input placeholder="Short summary" value={lesSummary} onChange={(e) => setLesSummary(e.target.value)} required />
                  <Textarea placeholder="Markdown explanation..." value={lesExpl} onChange={(e) => setLesExpl(e.target.value)} required />
                  <Textarea placeholder="Interactive PostgreSQL SQL..." value={lesSqlPg} onChange={(e) => setLesSqlPg(e.target.value)} required className="font-mono text-xs" />
                  <Textarea placeholder="Interactive MySQL SQL..." value={lesSqlMysql} onChange={(e) => setLesSqlMysql(e.target.value)} required className="font-mono text-xs" />
                  <Button type="submit" className="w-full">Create Lesson</Button>
                </form>
              </CardContent>
            </Card>
          </div>

          <Card className="lg:col-span-7 p-4 space-y-2 h-fit">
            <CardTitle className="text-base pb-2">Modules &amp; Lesson Counts</CardTitle>
            {data.modules.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0D1117] px-3 py-2 text-xs">
                <span className="text-white font-medium">{m.orderIndex}. {m.title}</span>
                <Badge variant="cyan">{m._count.lessons} lessons</Badge>
              </div>
            ))}
          </Card>
        </TabsContent>

        <TabsContent value="datasets" className="grid gap-6 lg:grid-cols-12 mt-4">
          <Card className="lg:col-span-6">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-1.5">
                <Database className="h-4 w-4 text-[#22D3EE]" /> Add Practice Dataset
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateDataset} className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  <Input placeholder="Dataset Name" value={dsName} onChange={(e) => setDsName(e.target.value)} required />
                  <Input placeholder="dataset_slug" value={dsSlug} onChange={(e) => setDsSlug(e.target.value)} required />
                </div>
                <Input placeholder="Category (e.g. Analytics)" value={dsCat} onChange={(e) => setDsCat(e.target.value)} required />
                <Textarea placeholder="Description..." value={dsDesc} onChange={(e) => setDsDesc(e.target.value)} required />
                <Textarea placeholder="PostgreSQL Schema SQL" value={dsPgSchema} onChange={(e) => setDsPgSchema(e.target.value)} required className="font-mono text-xs" />
                <Textarea placeholder="PostgreSQL Seed SQL" value={dsPgSeed} onChange={(e) => setDsPgSeed(e.target.value)} className="font-mono text-xs" />
                <Textarea placeholder="MySQL Schema SQL" value={dsMysqlSchema} onChange={(e) => setDsMysqlSchema(e.target.value)} required className="font-mono text-xs" />
                <Textarea placeholder="MySQL Seed SQL" value={dsMysqlSeed} onChange={(e) => setDsMysqlSeed(e.target.value)} className="font-mono text-xs" />
                <Button type="submit" className="w-full">Create Dataset</Button>
              </form>
            </CardContent>
          </Card>

          <Card className="lg:col-span-6 p-4 space-y-2 h-fit">
            <CardTitle className="text-base pb-2">Registered Datasets</CardTitle>
            {data.datasets.map((d) => (
              <div key={d.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0D1117] px-3 py-2 text-xs">
                <div>
                  <p className="font-medium text-white">{d.name}</p>
                  <p className="font-mono text-[10.5px] text-[#687389]">{d.slug}</p>
                </div>
                <Badge variant="muted">{d.category}</Badge>
              </div>
            ))}
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="mt-4 space-y-2.5">
          {data.reports.length === 0 ? (
            <Card className="p-6 text-sm text-[#687389]">No user-submitted question reports.</Card>
          ) : (
            data.reports.map((r) => (
              <Card key={r.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-1 text-xs">
                  <p className="font-semibold text-white">{r.challenge.title} — {r.reason}</p>
                  <p className="text-[#9AA4B8]">{r.details}</p>
                  <p className="text-[#687389]">From: {r.user.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={r.status === "RESOLVED" ? "success" : r.status === "REVIEWED" ? "cyan" : "warning"}>
                    {r.status}
                  </Badge>
                  {r.status === "OPEN" && (
                    <Button size="sm" variant="outline" onClick={() => handleUpdateReport(r.id, "REVIEWED")}>
                      Mark Reviewed
                    </Button>
                  )}
                  {r.status !== "RESOLVED" && (
                    <Button size="sm" variant="secondary" onClick={() => handleUpdateReport(r.id, "RESOLVED")}>
                      Mark Resolved
                    </Button>
                  )}
                </div>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="achievements" className="mt-4 grid gap-3 sm:grid-cols-2">
          {data.achievements.map((a) => {
            const draft = achDrafts[a.id] ?? { xpBonus: a.xpBonus, conditionTarget: a.conditionTarget };
            return (
              <Card key={a.id} className="p-4 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-white">{a.name}</p>
                    <p className="text-[#9AA4B8] font-mono text-[10.5px]">{a.conditionType}</p>
                  </div>
                  <Badge variant="cyan">+{draft.xpBonus} XP</Badge>
                </div>
                <div className="grid grid-cols-3 gap-2 items-end">
                  <label className="space-y-1">
                    <span className="text-[10px] text-[#687389]">Target</span>
                    <Input
                      type="number"
                      min={1}
                      value={draft.conditionTarget}
                      onChange={(e) =>
                        setAchDrafts((prev) => ({
                          ...prev,
                          [a.id]: { ...draft, conditionTarget: Number(e.target.value) },
                        }))
                      }
                      className="h-8 text-xs"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[10px] text-[#687389]">XP Bonus</span>
                    <Input
                      type="number"
                      min={0}
                      value={draft.xpBonus}
                      onChange={(e) =>
                        setAchDrafts((prev) => ({
                          ...prev,
                          [a.id]: { ...draft, xpBonus: Number(e.target.value) },
                        }))
                      }
                      className="h-8 text-xs"
                    />
                  </label>
                  <Button size="sm" variant="outline" className="h-8" onClick={() => handleSaveAchievement(a.id)}>
                    <Save className="h-3.5 w-3.5" /> Save
                  </Button>
                </div>
              </Card>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}
