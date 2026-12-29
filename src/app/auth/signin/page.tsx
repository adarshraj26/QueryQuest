"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, Terminal } from "lucide-react";
import { toast } from "sonner";
import { AuthShowcaseShell } from "@/components/auth/AuthShowcaseShell";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { MagneticButton } from "@/components/vfx/GameFeelVfx";
import { useTheme } from "@/components/theme/ThemeProvider";

export default function SignInPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isLight = theme.mode === "light";

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [googleEnabled, setGoogleEnabled] = React.useState(false);

  React.useEffect(() => {
    fetch("/api/auth/config")
      .then((r) => r.json())
      .then((data) => {
        if (data?.google) setGoogleEnabled(true);
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (res?.code === "db_unavailable") {
        toast.error(
          "Cannot reach PostgreSQL database. Start PostgreSQL (port 5433) and verify DATABASE_URL."
        );
      } else if (res?.error && res.error !== "CredentialsSignin") {
        toast.error(
          "Authentication service error. Verify PostgreSQL is running and seeded."
        );
      } else if (res?.error) {
        toast.error("Invalid email or password.");
      } else {
        toast.success("Signed in to QueryQuest");
        router.push("/dashboard");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  const inputStyle: React.CSSProperties = {
    backgroundColor: isLight
      ? "rgba(15, 23, 42, 0.035)"
      : "color-mix(in srgb, var(--bg-editor) 92%, transparent)",
    borderColor: isLight
      ? "rgba(15, 23, 42, 0.14)"
      : "color-mix(in srgb, var(--text-primary) 12%, transparent)",
    color: "var(--text-primary)",
  };

  return (
    <AuthShowcaseShell mode="signin">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
          Welcome back
        </h2>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Sign in to sync your progress, XP, streaks, and saved queries.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.35 }}
          className="space-y-1.5"
        >
          <label
            className="text-xs font-medium"
            style={{ color: "var(--text-secondary)" }}
            htmlFor="email"
          >
            Email address
          </label>
          <div className="relative group">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              style={inputStyle}
              className="h-11 w-full rounded-xl border pl-10 pr-3.5 text-sm outline-none transition-all placeholder:opacity-55 focus:border-[color:var(--accent-primary)] focus:ring-2 focus:ring-[color:var(--accent-primary)]/25"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.35 }}
          className="space-y-1.5"
        >
          <div className="flex items-center justify-between">
            <label
              className="text-xs font-medium"
              style={{ color: "var(--text-secondary)" }}
              htmlFor="password"
            >
              Password
            </label>
            <Link
              href="/auth/forgot-password"
              className="text-xs font-medium hover:underline underline-offset-2 transition-opacity hover:opacity-85"
              style={{ color: "var(--accent-primary)" }}
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative group">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 transition-colors"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              style={inputStyle}
              className="h-11 w-full rounded-xl border pl-10 pr-10 text-sm outline-none transition-all placeholder:opacity-55 focus:border-[color:var(--accent-primary)] focus:ring-2 focus:ring-[color:var(--accent-primary)]/25"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-md transition-opacity hover:opacity-100 opacity-65 cursor-pointer"
              style={{ color: "var(--text-secondary)" }}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.35 }}
          className="pt-1"
        >
          <MagneticButton className="w-full rounded-xl">
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full h-11 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-white transition-all cursor-pointer disabled:opacity-60 disabled:pointer-events-none shadow-lg"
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
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </>
              )}
            </button>
          </MagneticButton>
        </motion.div>
      </form>

      {googleEnabled && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25, duration: 0.35 }}
        >
          <GoogleAuthButton label="Sign in with Google" callbackUrl="/dashboard" />
        </motion.div>
      )}

      <div
        className="pt-3 flex items-center justify-between gap-2 text-xs"
        style={{
          borderTop: isLight
            ? "1px solid rgba(15, 23, 42, 0.08)"
            : "1px solid color-mix(in srgb, var(--text-primary) 8%, transparent)",
          color: "var(--text-muted)",
        }}
      >
        <span>
          New here?{" "}
          <Link
            href="/auth/signup"
            className="font-semibold hover:underline underline-offset-2"
            style={{ color: "var(--accent-primary)" }}
          >
            Create account
          </Link>
        </span>
        <Link
          href="/playground"
          className="inline-flex items-center gap-1.5 font-medium hover:underline underline-offset-2"
          style={{ color: "var(--accent-secondary)" }}
        >
          <Terminal className="h-3.5 w-3.5" />
          Guest Playground
        </Link>
      </div>
    </AuthShowcaseShell>
  );
}
