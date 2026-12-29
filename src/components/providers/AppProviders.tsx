"use client";

import * as React from "react";
import { SessionProvider } from "next-auth/react";
import { MotionConfig } from "framer-motion";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider, useTheme } from "@/components/theme/ThemeProvider";

function ThemedToaster() {
  const { colorMode } = useTheme();
  return (
    <Toaster
      theme={colorMode}
      position="bottom-right"
      toastOptions={{
        style: {
          background: "var(--bg-card)",
          border: "1px solid var(--border-strong)",
          color: "var(--text-primary)",
        },
      }}
    />
  );
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <TooltipProvider delayDuration={250}>
            {children}
            <ThemedToaster />
          </TooltipProvider>
        </ThemeProvider>
      </MotionConfig>
    </SessionProvider>
  );
}
