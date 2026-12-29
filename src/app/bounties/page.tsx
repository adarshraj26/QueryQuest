import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import { BugBountyClient } from "@/components/bounties/BugBountyClient";

export const metadata: Metadata = {
  title: "SQL Bug Bounties",
};

export default function BountiesPage() {
  return (
    <AppShell>
      <BugBountyClient />
    </AppShell>
  );
}
