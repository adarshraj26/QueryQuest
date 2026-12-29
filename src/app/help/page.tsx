import type { Metadata } from "next";
import { HelpCircle, Keyboard, Server, Terminal } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Help & Documentation",
};

export default function HelpPage() {
  return (
    <AppShell>
      <div className="max-w-4xl space-y-6">
        <div className="space-y-1">
          <Badge>Documentation</Badge>
          <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2">
            <HelpCircle className="h-6 w-6 text-[#22D3EE]" />
            Help & Platform Guide
          </h1>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Keyboard className="h-4 w-4 text-[#C4B5FD]" />
                Editor Keyboard Shortcuts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-[#CBD5E1]">
              <div className="flex justify-between py-1 border-b border-white/[0.06]">
                <span>Execute SQL Query</span>
                <kbd className="font-mono text-white">Ctrl / Cmd + Enter</kbd>
              </div>
              <div className="flex justify-between py-1 border-b border-white/[0.06]">
                <span>Format SQL Query</span>
                <kbd className="font-mono text-white">Ctrl / Cmd + Shift + F</kbd>
              </div>
              <div className="flex justify-between py-1 border-b border-white/[0.06]">
                <span>Save Query to Library</span>
                <kbd className="font-mono text-white">Ctrl / Cmd + S</kbd>
              </div>
              <div className="flex justify-between py-1">
                <span>Global Search</span>
                <kbd className="font-mono text-white">Ctrl / Cmd + K</kbd>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Server className="h-4 w-4 text-[#22C55E]" />
                Dual SQL Execution Architecture
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-xs text-[#9AA4B8] leading-relaxed">
              <p>
                <strong className="text-[#7DD3FC]">PostgreSQL:</strong> Executes locally in your browser via WebAssembly (PGlite) and in isolated server WASM sandboxes for hidden test grading.
              </p>
              <p>
                <strong className="text-[#FDBA74]">MySQL 8.0:</strong> Executes via an isolated MySQL 8.0+ sandbox server (`MYSQL_SANDBOX_*`) with per-session scoped schemas (`qq_sb_*`) and strict query timeouts (`MAX_EXECUTION_TIME`).
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Terminal className="h-4 w-4 text-[#FBBF24]" />
              PostgreSQL vs MySQL Quick Reference
            </CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-white/[0.08] text-[#9AA4B8]">
                  <th className="py-2 pr-4">Feature</th>
                  <th className="py-2 pr-4 text-[#7DD3FC]">PostgreSQL</th>
                  <th className="py-2 text-[#FDBA74]">MySQL 8.0</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-[#CBD5E1]">
                <tr><td className="py-2 pr-4">Auto ID</td><td className="py-2 pr-4">SERIAL / GENERATED AS IDENTITY</td><td className="py-2">AUTO_INCREMENT</td></tr>
                <tr><td className="py-2 pr-4">String Concat</td><td className="py-2 pr-4">a || &apos; &apos; || b or CONCAT(a, b)</td><td className="py-2">CONCAT(a, &apos; &apos;, b)</td></tr>
                <tr><td className="py-2 pr-4">Case-Insensitive</td><td className="py-2 pr-4">ILIKE</td><td className="py-2">LIKE (default ci collation)</td></tr>
                <tr><td className="py-2 pr-4">Date Formatting</td><td className="py-2 pr-4">TO_CHAR(dt, &apos;YYYY-MM&apos;)</td><td className="py-2">DATE_FORMAT(dt, &apos;%Y-%m&apos;)</td></tr>
                <tr><td className="py-2 pr-4">String Agg</td><td className="py-2 pr-4">STRING_AGG(col, &apos;, &apos;)</td><td className="py-2">GROUP_CONCAT(col SEPARATOR &apos;, &apos;)</td></tr>
                <tr><td className="py-2 pr-4">JSON Extract</td><td className="py-2 pr-4">payload-&gt;&gt;&apos;key&apos;</td><td className="py-2">payload-&gt;&gt;&apos;$.key&apos;</td></tr>
                <tr><td className="py-2 pr-4">Upsert</td><td className="py-2 pr-4">ON CONFLICT (k) DO UPDATE</td><td className="py-2">ON DUPLICATE KEY UPDATE</td></tr>
                <tr><td className="py-2 pr-4">DML Return</td><td className="py-2 pr-4">RETURNING *</td><td className="py-2">LAST_INSERT_ID() + SELECT</td></tr>
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
