import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { SqlPlaygroundWorkspace } from "@/components/sql/SqlPlaygroundWorkspace";

export const metadata: Metadata = {
  title: "SQL Playground",
};

export default function PlaygroundPage() {
  return (
    <AppShell fullBleed>
      <SqlPlaygroundWorkspace />
    </AppShell>
  );
}
