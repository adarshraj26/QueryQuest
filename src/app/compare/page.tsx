import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { QueryComparatorClient } from "@/components/compare/QueryComparatorClient";

export const metadata: Metadata = {
  title: "Query Comparator",
};

export default function ComparePage() {
  return (
    <AppShell>
      <QueryComparatorClient />
    </AppShell>
  );
}
