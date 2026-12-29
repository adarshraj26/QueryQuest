"use client";

import * as React from "react";
import { ArrowLeftRight, MessageSquareText, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import { translateSqlDialect } from "@/lib/sql-engine/sql-translator";
import { explainSqlInPlainEnglish } from "@/lib/sql-engine/sql-english-explainer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface DialectTranslatorDialogProps {
  open: boolean;
  onClose: () => void;
  sql: string;
  initialTab?: "translate" | "explain";
  onApplySql: (nextSql: string) => void;
}

export function DialectTranslatorDialog({
  open,
  onClose,
  sql,
  initialTab = "translate",
  onApplySql,
}: DialectTranslatorDialogProps) {
  const [tab, setTab] = React.useState<"translate" | "explain">(initialTab);
  const [direction, setDirection] = React.useState<"pg-to-mysql" | "mysql-to-pg">("pg-to-mysql");

  React.useEffect(() => {
    if (open) {
      const id = requestAnimationFrame(() => setTab(initialTab));
      return () => cancelAnimationFrame(id);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const translated = translateSqlDialect(sql, direction);
  const englishSteps = explainSqlInPlainEnglish(sql);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div
        className="w-full max-w-2xl rounded-2xl border bg-[#151A24] p-5 space-y-4 shadow-2xl max-h-[85vh] flex flex-col"
        style={{ borderColor: "var(--border-strong)" }}
      >
        <div className="flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#22D3EE]" />
            <h2 className="text-sm font-bold text-white">SQL Assistant Tools</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#9AA4B8] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTab("translate")}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === "translate"
                ? "border-[#8B5CF6] bg-[#8B5CF6]/20 text-white"
                : "border-white/[0.08] bg-[#0D1117] text-[#9AA4B8]"
            }`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            PG ↔ MySQL Translator
          </button>
          <button
            type="button"
            onClick={() => setTab("explain")}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              tab === "explain"
                ? "border-[#22D3EE] bg-[#22D3EE]/20 text-white"
                : "border-white/[0.08] bg-[#0D1117] text-[#9AA4B8]"
            }`}
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            Explain in Plain English
          </button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-3 pr-1">
          {tab === "translate" ? (
            <>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant={direction === "pg-to-mysql" ? "default" : "outline"}
                  onClick={() => setDirection("pg-to-mysql")}
                >
                  PostgreSQL → MySQL 8.0
                </Button>
                <Button
                  size="sm"
                  variant={direction === "mysql-to-pg" ? "default" : "outline"}
                  onClick={() => setDirection("mysql-to-pg")}
                >
                  MySQL 8.0 → PostgreSQL
                </Button>
              </div>

              <div className="space-y-1.5">
                <p className="text-[11px] font-mono uppercase text-[#9AA4B8]">
                  Translated Output
                </p>
                <pre className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3 font-mono text-xs text-[#E2E8F0] overflow-x-auto whitespace-pre-wrap">
                  {translated.sql || "-- Write a query in the editor first."}
                </pre>
              </div>

              {translated.changes.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-[11px] font-semibold text-[#67E8F9]">
                    Changes Applied ({translated.changes.length}):
                  </p>
                  {translated.changes.map((c, i) => (
                    <div
                      key={i}
                      className="rounded-xl border border-[#22D3EE]/25 bg-[#22D3EE]/10 p-2.5 text-xs space-y-1"
                    >
                      <div className="font-bold text-white">{c.rule}</div>
                      <div className="font-mono text-[11px] text-[#CBD5E1]">
                        {c.from} → <span className="text-[#4ADE80]">{c.to}</span>
                      </div>
                      <p className="text-[11px] text-[#9AA4B8]">{c.note}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#9AA4B8]">
                  This query already uses ANSI SQL syntax compatible with both engines!
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await navigator.clipboard.writeText(translated.sql);
                    toast.success("Copied translated SQL!");
                  }}
                >
                  Copy SQL
                </Button>
                <Button
                  size="sm"
                  onClick={() => {
                    onApplySql(translated.sql);
                    onClose();
                    toast.success("Applied translated SQL to editor!");
                  }}
                >
                  Apply to Editor
                </Button>
              </div>
            </>
          ) : (
            <div className="space-y-2.5">
              <p className="text-xs text-[#9AA4B8]">
                Clause-by-clause walkthrough in logical execution order:
              </p>
              {englishSteps.map((s, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-white/[0.08] bg-[#0D1117] p-3 space-y-1"
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="cyan">
                      {i + 1}. {s.clause}
                    </Badge>
                    <span className="text-xs font-semibold text-white">{s.summary}</span>
                  </div>
                  <p className="text-[11.5px] text-[#9AA4B8] leading-relaxed">{s.detail}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
