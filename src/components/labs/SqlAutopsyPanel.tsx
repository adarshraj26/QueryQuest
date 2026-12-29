"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Stethoscope, Wrench } from "lucide-react";
import { runQueryAutopsy } from "@/lib/sql-engine/query-autopsy";
import { SqlCodeBlock } from "@/components/sql/SqlCodeBlock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function SqlAutopsyPanel({
  sql,
  errorMessage,
  expectedHint,
  onApplyFix,
}: {
  sql: string;
  errorMessage?: string | null;
  expectedHint?: string;
  onApplyFix?: (fixedSql: string) => void;
}) {
  const report = runQueryAutopsy(sql, errorMessage, expectedHint);

  return (
    <div className="rounded-xl border border-[#F43F5E]/35 bg-[#F43F5E]/[0.07] p-3.5 space-y-3 text-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-bold text-[#FDA4AF]">
          <Stethoscope className="h-4 w-4 text-[#F43F5E]" />
          <span>SQL Query Autopsy: {report.headline}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <Badge variant="destructive">{report.severity.toUpperCase()}</Badge>
          <Badge variant="muted">{report.patternTag}</Badge>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <div className="rounded-lg border border-white/[0.08] bg-[#0D1117] p-2.5 space-y-1">
          <p className="text-[10px] font-mono uppercase text-[#67E8F9] font-bold">
            Culprit Clause
          </p>
          <p className="font-mono text-[#E2E8F0]">{report.culpritClause}</p>
        </div>
        <div className="rounded-lg border border-white/[0.08] bg-[#0D1117] p-2.5 space-y-1">
          <p className="text-[10px] font-mono uppercase text-[#FBBF24] font-bold flex items-center gap-1">
            <AlertTriangle className="h-3 w-3" /> What You Expected
          </p>
          <p className="text-[#CBD5E1]">{report.userExpected}</p>
        </div>
      </div>

      <div className="rounded-lg border border-white/[0.08] bg-[#0D1117] p-2.5 space-y-1">
        <p className="text-[10px] font-mono uppercase text-[#FB7185] font-bold">
          What SQL Actually Did
        </p>
        <p className="text-[#E2E8F0]">{report.actualBehavior}</p>
        <p className="text-[11px] text-[#9AA4B8] pt-0.5">{report.rootCause}</p>
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-mono uppercase text-[#4ADE80] font-bold flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3" /> Corrected Approach
          </p>
          {onApplyFix && (
            <Button
              size="sm"
              variant="secondary"
              className="h-6 px-2 text-[10.5px]"
              onClick={() => onApplyFix(report.correctedSql)}
            >
              <Wrench className="h-3 w-3" /> Try Fix
            </Button>
          )}
        </div>
        <SqlCodeBlock sql={report.correctedSql} language="postgresql" showCopy />
      </div>
    </div>
  );
}
