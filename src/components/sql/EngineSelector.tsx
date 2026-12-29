"use client";

import * as React from "react";
import { AlertTriangle, CheckCircle2, Database } from "lucide-react";
import type { SqlEngine } from "@/lib/sql-engine/types";
import { cn } from "@/lib/utils";

export function EngineSelector({
  engine,
  onChange,
  allowed = "BOTH",
  version,
  error,
}: {
  engine: SqlEngine;
  onChange: (engine: SqlEngine) => void;
  allowed?: "BOTH" | "POSTGRESQL" | "MYSQL";
  version?: string;
  error?: string | null;
}) {
  const pgDisabled = allowed === "MYSQL";
  const myDisabled = allowed === "POSTGRESQL";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="inline-flex items-center rounded-xl border border-white/[0.1] bg-[#0B0D12] p-0.5">
        <button
          type="button"
          disabled={pgDisabled}
          onClick={() => onChange("postgresql")}
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
            engine === "postgresql"
              ? "bg-[#38BDF8]/20 text-[#7DD3FC] border border-[#38BDF8]/30"
              : "text-[#9AA4B8] hover:text-white border border-transparent"
          )}
        >
          <Database className="h-3 w-3" />
          PostgreSQL
        </button>
        <button
          type="button"
          disabled={myDisabled}
          onClick={() => onChange("mysql")}
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed",
            engine === "mysql"
              ? "bg-[#FB923C]/20 text-[#FDBA74] border border-[#FB923C]/30"
              : "text-[#9AA4B8] hover:text-white border border-transparent"
          )}
        >
          <Database className="h-3 w-3" />
          MySQL 8.0
        </button>
      </div>

      {error ? (
        <span
          title={error}
          className="inline-flex items-center gap-1 rounded-md border border-[#F59E0B]/30 bg-[#F59E0B]/10 px-2 py-0.5 text-[11px] text-[#FBBF24]"
        >
          <AlertTriangle className="h-3 w-3" />
          {engine === "mysql" ? "MySQL Sandbox Offline" : "Init Error"}
        </span>
      ) : version ? (
        <span className="hidden xl:inline-flex items-center gap-1 text-[11px] text-[#9AA4B8]">
          <CheckCircle2 className="h-3 w-3 text-[#22C55E]" />
          <span className="max-w-[180px] truncate">{version}</span>
        </span>
      ) : null}
    </div>
  );
}
