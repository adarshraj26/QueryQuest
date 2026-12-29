"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";
import { AuthShowcaseShell } from "@/components/auth/AuthShowcaseShell";
import { MagneticButton } from "@/components/vfx/GameFeelVfx";
import { useTheme } from "@/components/theme/ThemeProvider";

export default function ForgotPasswordPage() {
  const { theme } = useTheme();
  const isLight = theme.mode === "light";

  const [email, setEmail] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const [devResetUrl, setDevResetUrl] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Unable to send reset instructions.");
        return;
      }
      setSubmitted(true);
      if (data.devResetUrl) {
        setDevResetUrl(data.devResetUrl);
      }
      toast.success("Password reset request processed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShowcaseShell mode="forgot">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
          Recover your password
        </h2>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Enter the email linked to your QueryQuest account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label className="text-xs font-medium" style={{ color: "var(--text-secondary)" }} htmlFor="reset-email">
            Email address
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              id="reset-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={{
                backgroundColor: isLight
                  ? "rgba(15, 23, 42, 0.035)"
                  : "color-mix(in srgb, var(--bg-editor) 92%, transparent)",
                borderColor: isLight
                  ? "rgba(15, 23, 42, 0.14)"
                  : "color-mix(in srgb, var(--text-primary) 12%, transparent)",
                color: "var(--text-primary)",
              }}
              className="h-11 w-full rounded-xl border pl-10 pr-3.5 text-sm outline-none transition-all placeholder:opacity-55 focus:border-[color:var(--accent-primary)] focus:ring-2 focus:ring-[color:var(--accent-primary)]/25"
            />
          </div>
        </div>

        <MagneticButton className="w-full rounded-xl">
          <button
            type="submit"
            disabled={loading}
            className="group w-full h-11 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 shadow-lg"
            style={{
              background:
                "linear-gradient(125deg, var(--accent-primary), color-mix(in srgb, var(--accent-primary) 75%, var(--accent-secondary)))",
              color: "var(--accent-primary-ink)",
              boxShadow:
                "0 10px 28px -8px color-mix(in srgb, var(--accent-primary) 55%, transparent)",
            }}
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>Generate Reset Link</span>
                <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
              </>
            )}
          </button>
        </MagneticButton>
      </form>

      {submitted && (
        <div
          className="rounded-xl p-3.5 text-xs space-y-2"
          style={{
            backgroundColor: isLight
              ? "rgba(16, 185, 129, 0.1)"
              : "rgba(34, 197, 94, 0.12)",
            border: "1px solid rgba(34, 197, 94, 0.3)",
            color: "var(--text-primary)",
          }}
        >
          <p className="flex items-start gap-2 leading-relaxed">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
            <span>
              If that email exists in QueryQuest, a secure reset token has been generated (valid for 1 hour).
            </span>
          </p>
          {devResetUrl && (
            <Link
              href={devResetUrl}
              className="inline-block font-mono underline break-all"
              style={{ color: "var(--accent-secondary)" }}
            >
              Open Password Reset Link
            </Link>
          )}
        </div>
      )}

      <Link
        href="/auth/signin"
        className="inline-flex items-center gap-1.5 text-xs font-medium hover:underline underline-offset-2"
        style={{ color: "var(--text-secondary)" }}
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Sign In
      </Link>
    </AuthShowcaseShell>
  );
}
