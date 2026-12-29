import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { SqlExecutionAnimator } from "@/components/sql/SqlExecutionAnimator";

export const metadata: Metadata = {
  title: "Visual SQL Execution Animator",
};

export default function AnimatorPage() {
  return (
    <AppShell>
      <SqlExecutionAnimator />
    </AppShell>
  );
}
