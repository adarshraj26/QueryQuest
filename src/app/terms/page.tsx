import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Database, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service — QueryQuest",
};

export default function TermsOfServicePage() {
  return (
    <div
      className="min-h-screen px-4 py-12 sm:px-6 lg:px-8"
      style={{
        backgroundColor: "var(--bg-main)",
        color: "var(--text-primary)",
      }}
    >
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 font-bold">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{
                backgroundColor: "color-mix(in srgb, var(--accent-primary) 20%, transparent)",
                color: "var(--accent-primary)",
              }}
            >
              <Database className="h-4 w-4" />
            </span>
            QueryQuest
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs hover:underline"
            style={{ color: "var(--text-secondary)" }}
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
          </Link>
        </div>

        <div
          className="rounded-2xl border p-6 sm:p-10 space-y-6"
          style={{
            backgroundColor: "var(--bg-card)",
            borderColor: "color-mix(in srgb, var(--text-primary) 10%, transparent)",
          }}
        >
          <div className="space-y-2">
            <div
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider font-semibold"
              style={{ color: "var(--accent-primary)" }}
            >
              <FileText className="h-4 w-4" /> Terms of Service
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Terms of Service
            </h1>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Last updated: December 30, 2026
            </p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              1. Acceptable Use
            </h2>
            <p>
              QueryQuest is an interactive educational platform for practicing PostgreSQL and MySQL queries. You agree not to abuse sandbox execution resources, bypass rate limits, attempt unauthorized access to other users&apos; accounts, or submit malicious workloads.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              2. Sandbox Environments
            </h2>
            <p>
              Practice databases in the SQL Playground and MySQL 8.0 sandbox are temporary, educational datasets. Do not store sensitive, confidential, or production data inside QueryQuest sandboxes. Inactive sandbox schemas may be automatically pruned.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              3. Content &amp; Intellectual Property
            </h2>
            <p>
              Curriculum lessons, SQL Detective mysteries, visual flows, datasets, and challenges provided by QueryQuest are licensed for personal learning and interview preparation. User-written SQL solutions and saved queries remain yours.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              4. Service Availability
            </h2>
            <p>
              QueryQuest is provided &ldquo;as is&rdquo; without warranties of uninterrupted availability. We may update features, curriculum modules, or sandboxes at any time to improve performance and security.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
