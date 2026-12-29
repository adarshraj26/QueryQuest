"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Dna, Share2, ThumbsUp, Timer, Users } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/primitives";
import { SqlCodeBlock } from "@/components/sql/SqlCodeBlock";

const DNA_SKILLS = [
  { topic: "SELECT & Filtering", pct: 92, color: "#38BDF8" },
  { topic: "JOINs", pct: 85, color: "#34D399" },
  { topic: "GROUP BY & HAVING", pct: 72, color: "#A78BFA" },
  { topic: "Subqueries", pct: 45, color: "#FBBF24" },
  { topic: "Window Functions", pct: 30, color: "#FB7185" },
];

interface CommunitySnippet {
  id: string;
  title: string;
  author: string;
  votes: number;
  sql: string;
}

const INITIAL_SNIPPETS: CommunitySnippet[] = [
  {
    id: "com-1",
    title: "Top 3 Salaries per Dept (Tie-Safe)",
    author: "maya_data",
    votes: 42,
    sql: `WITH r AS (\n  SELECT name, department_id, salary,\n    DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) AS rnk\n  FROM employees\n)\nSELECT * FROM r WHERE rnk <= 3;`,
  },
  {
    id: "com-2",
    title: "Anti-Join: Unassigned Departments",
    author: "sql_alex",
    votes: 31,
    sql: `SELECT d.name\nFROM departments d\nLEFT JOIN employees e ON e.department_id = d.id\nWHERE e.id IS NULL;`,
  },
];

export function QueryDnaPanel() {
  const [snippets, setSnippets] = React.useState<CommunitySnippet[]>(INITIAL_SNIPPETS);
  const [newTitle, setNewTitle] = React.useState("");
  const [newSql, setNewSql] = React.useState("");
  const [raceRunning, setRaceRunning] = React.useState(false);
  const [raceSeconds, setRaceSeconds] = React.useState(120);

  React.useEffect(() => {
    if (!raceRunning) return;
    const t = setInterval(() => setRaceSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [raceRunning]);

  const handlePublish = () => {
    if (!newTitle.trim() || !newSql.trim()) return;
    setSnippets((prev) => [
      { id: `u-${Date.now()}`, title: newTitle.trim(), author: "you", votes: 1, sql: newSql.trim() },
      ...prev,
    ]);
    setNewTitle("");
    setNewSql("");
    toast.success("Published to Community Query Library!");
  };

  const handleCopyRoomLink = async () => {
    const code = Math.random().toString(36).slice(2, 7).toUpperCase();
    const url = `${window.location.origin}/studio?lab=dna&room=${code}`;
    await navigator.clipboard.writeText(url);
    toast.success(`Private SQL Room ${code} link copied!`);
  };

  return (
    <div className="space-y-6">
      {/* Query DNA / Weakness Detector */}
      <Card className="p-5 space-y-4 bg-[#151A24] border-[#C084FC]/30">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Dna className="h-5 w-5 text-[#C084FC]" />
              Query DNA &amp; Weakness Detector
            </h2>
            <p className="text-xs text-[#9AA4B8]">
              Mastery profile computed across core SQL patterns with targeted practice recommendations.
            </p>
          </div>
          <Button asChild size="sm" variant="secondary">
            <Link href="/challenges?topic=Window%20Functions">
              Drill Weakest Topic <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        <div className="space-y-3">
          {DNA_SKILLS.map((s) => (
            <div key={s.topic} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-semibold text-white">{s.topic}</span>
                <span className="font-mono font-bold" style={{ color: s.color }}>
                  {s.pct}%
                </span>
              </div>
              <Progress value={s.pct} />
            </div>
          ))}
        </div>
      </Card>

      {/* Private SQL Rooms & Live Query Race */}
      <Card className="p-5 space-y-3 bg-[#151A24] border-[#22D3EE]/30">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Users className="h-5 w-5 text-[#22D3EE]" />
              Private SQL Rooms &amp; Live Query Race
            </h3>
            <p className="text-xs text-[#9AA4B8]">
              Share a private room link and race friends on the same shared timer.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="cyan" className="font-mono">
              <Timer className="h-3 w-3" /> {String(Math.floor(raceSeconds / 60)).padStart(2, "0")}:
              {String(raceSeconds % 60).padStart(2, "0")}
            </Badge>
            <Button size="sm" variant="outline" onClick={handleCopyRoomLink}>
              <Share2 className="h-3.5 w-3.5" /> Invite Friend
            </Button>
            <Button size="sm" onClick={() => setRaceRunning((r) => !r)}>
              {raceRunning ? "Pause Race" : "Start Race"}
            </Button>
          </div>
        </div>
      </Card>

      {/* Community Query Library */}
      <Card className="p-5 space-y-4 bg-[#151A24]">
        <h3 className="text-base font-bold text-white">Community Query Library</h3>
        <div className="grid sm:grid-cols-2 gap-2.5">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Query title..."
            className="rounded-lg border border-white/[0.1] bg-[#0D1117] px-3 py-1.5 text-xs text-white"
          />
          <div className="flex gap-2">
            <input
              value={newSql}
              onChange={(e) => setNewSql(e.target.value)}
              placeholder="SELECT ..."
              className="flex-1 rounded-lg border border-white/[0.1] bg-[#0D1117] px-3 py-1.5 font-mono text-xs text-white"
            />
            <Button size="sm" onClick={handlePublish}>Publish</Button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          {snippets.map((s) => (
            <div key={s.id} className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-white">{s.title}</p>
                  <p className="text-[10px] text-[#687389] font-mono">by @{s.author}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSnippets((prev) =>
                      prev.map((x) => (x.id === s.id ? { ...x, votes: x.votes + 1 } : x))
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-white/[0.1] px-2.5 py-0.5 text-[11px] text-[#CBD5E1] hover:border-[#22D3EE] cursor-pointer"
                >
                  <ThumbsUp className="h-3 w-3 text-[#22D3EE]" /> {s.votes}
                </button>
              </div>
              <SqlCodeBlock sql={s.sql} language="postgresql" />
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
