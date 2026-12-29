"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { motion } from "framer-motion";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, Terminal, User } from "lucide-react";
import { toast } from "sonner";
import { AuthShowcaseShell } from "@/components/auth/AuthShowcaseShell";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { MagneticButton } from "@/components/vfx/GameFeelVfx";
import { useTheme } from "@/components/theme/ThemeProvider";

export default function SignUpPage() {
  const router = useRouter();
  const { theme } = useTheme();
  const isLight = theme.mode === "light";

  const [name, setName] = React.useState("");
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

  const strength = React.useMemo(() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  const strengthLabel = ["Too short", "Weak", "Fair", "Good", "Strong"][strength];
  const strengthColor = ["#EF4444", "#F97316", "#F59E0B", "#22D3EE", "#22C55E"][strength];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, timezone }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Could not create account.");
        return;
      }

      const signInRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (signInRes?.error) {
        toast.success("Account created! Please sign in.");
        router.push("/auth/signin");
      } else {
        toast.success("Welcome to QueryQuest!");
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
    <AuthShowcaseShell mode="signup">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
          Create your account
        </h2>
        <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
          Start solving PostgreSQL and MySQL challenges today.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06, duration: 0.35 }}
          className="space-y-1.5"
        >
          <label className="text-xs font-medium" style={{ color: "var(--text-secondary)" }} htmlFor="name">
            Full name
          </label>
          <div className="relative">
            <User
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              id="name"
              required
              minLength={2}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ada Lovelace"
              style={inputStyle}
              className="h-11 w-full rounded-xl border pl-10 pr-3.5 text-sm outline-none transition-all placeholder:opacity-55 focus:border-[color:var(--accent-primary)] focus:ring-2 focus:ring-[color:var(--accent-primary)]/25"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.35 }}
          className="space-y-1.5"
        >
          <label className="text-xs font-medium" style={{ color: "var(--text-secondary)" }} htmlFor="email">
            Email address
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ada@example.com"
              style={inputStyle}
              className="h-11 w-full rounded-xl border pl-10 pr-3.5 text-sm outline-none transition-all placeholder:opacity-55 focus:border-[color:var(--accent-primary)] focus:ring-2 focus:ring-[color:var(--accent-primary)]/25"
            />
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18, duration: 0.35 }}
          className="space-y-1.5"
        >
          <label className="text-xs font-medium" style={{ color: "var(--text-secondary)" }} htmlFor="password">
            Password (min 8 characters)
          </label>
          <div className="relative">
            <Lock
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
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
          {password.length > 0 && (
            <div className="flex items-center gap-2 pt-1">
              <div className="flex-1 grid grid-cols-4 gap-1">
                {[0, 1, 2, 3].map((i) => (
                  <span
                    key={i}
                    className="h-1 rounded-full transition-colors duration-300"
                    style={{
                      backgroundColor:
                        i < strength
                          ? strengthColor
                          : isLight
                            ? "rgba(15, 23, 42, 0.1)"
                            : "rgba(255, 255, 255, 0.1)",
                    }}
                  />
                ))}
              </div>
              <span className="text-[10.5px] font-mono font-medium" style={{ color: strengthColor }}>
                {strengthLabel}
              </span>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.24, duration: 0.35 }}
          className="pt-1"
        >
          <MagneticButton className="w-full rounded-xl">
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full h-11 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 disabled:pointer-events-none shadow-lg"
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
                  <span>Create Account</span>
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
          transition={{ delay: 0.28, duration: 0.35 }}
        >
          <GoogleAuthButton label="Sign up with Google" callbackUrl="/dashboard" />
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
          Have an account?{" "}
          <Link
            href="/auth/signin"
            className="font-semibold hover:underline underline-offset-2"
            style={{ color: "var(--accent-primary)" }}
          >
            Sign in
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
