import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Database, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy — QueryQuest",
};

export default function PrivacyPolicyPage() {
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
              style={{ color: "var(--accent-secondary)" }}
            >
              <ShieldCheck className="h-4 w-4" /> Privacy Policy
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
              Your Privacy on QueryQuest
            </h1>
            <p className="text-xs" style={{ color: "var(--text-muted)" }}>
              Last updated: December 30, 2026
            </p>
          </div>

          <section className="space-y-2 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              1. Information We Collect
            </h2>
            <p>
              When you create an account using email/password or <strong>Sign in with Google</strong>, we receive and store only the basic identity details required to manage your learning workspace: your name, email address, and profile avatar (Google OAuth scopes: <code>openid</code>, <code>email</code>, and <code>profile</code>).
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              2. Learning Data &amp; SQL Execution
            </h2>
            <p>
              We store your lesson completions, challenge attempts, XP history, streaks, achievements, bookmarks, and private saved queries scoped exclusively to your account. Interactive PostgreSQL playground queries run locally inside your browser using isolated WebAssembly (PGlite). MySQL 8.0 playground queries run in isolated, disposable sandbox schemas—never against QueryQuest&apos;s application database.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              3. Browser Storage
            </h2>
            <p>
              Local browser storage is used only for temporary editor drafts, theme preferences, UI sound preferences, onboarding tour flags, and optional 30-day mission check-offs.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              4. Data Sharing &amp; Security
            </h2>
            <p>
              We never sell your personal information. Passwords are stored exclusively as salted bcrypt hashes, password reset tokens are SHA-256 hashed with a 1-hour expiry, and authentication sessions use signed HTTP-only cookies.
            </p>
          </section>

          <section className="space-y-2 text-sm leading-relaxed" style={{ color: "var(--text-secondary)" }}>
            <h2 className="text-base font-bold" style={{ color: "var(--text-primary)" }}>
              5. Account Deletion &amp; Contact
            </h2>
            <p>
              You may request deletion of your account and all associated learning records at any time by contacting the site administrator listed on your QueryQuest deployment.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
