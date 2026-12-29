"use client";

import * as React from "react";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "@/components/theme/ThemeProvider";

function GoogleIcon() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

interface GoogleAuthButtonProps {
  label?: string;
  callbackUrl?: string;
}

export function GoogleAuthButton({
  label = "Continue with Google",
  callbackUrl = "/dashboard",
}: GoogleAuthButtonProps) {
  const { theme } = useTheme();
  const isLight = theme.mode === "light";
  const [loading, setLoading] = React.useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      await signIn("google", { callbackUrl });
    } catch {
      setLoading(false);
    }
  };

  const dividerColor = isLight
    ? "rgba(15, 23, 42, 0.12)"
    : "color-mix(in srgb, var(--text-primary) 12%, transparent)";

  return (
    <div className="space-y-3.5 pt-1">
      <div className="flex items-center gap-3 text-[11px] font-mono tracking-widest uppercase">
        <span className="h-px flex-1" style={{ backgroundColor: dividerColor }} />
        <span style={{ color: "var(--text-muted)" }}>or</span>
        <span className="h-px flex-1" style={{ backgroundColor: dividerColor }} />
      </div>

      <motion.button
        type="button"
        whileHover={{ y: -1.5, scale: 1.01 }}
        whileTap={{ scale: 0.985 }}
        disabled={loading}
        onClick={handleClick}
        className="w-full h-11 rounded-xl flex items-center justify-center gap-2.5 text-sm font-medium transition-colors cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
        style={{
          backgroundColor: isLight
            ? "#FFFFFF"
            : "color-mix(in srgb, var(--text-primary) 5%, transparent)",
          border: `1px solid ${dividerColor}`,
          color: "var(--text-primary)",
          boxShadow: isLight
            ? "0 2px 10px -4px rgba(15, 23, 42, 0.12)"
            : "0 2px 12px -4px rgba(0, 0, 0, 0.45)",
        }}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <GoogleIcon />
        )}
        <span>{label}</span>
      </motion.button>
    </div>
  );
}
