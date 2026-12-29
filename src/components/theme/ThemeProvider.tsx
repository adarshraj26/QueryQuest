"use client";

import * as React from "react";
import {
  DEFAULT_DARK_THEME_ID,
  DEFAULT_LIGHT_THEME_ID,
  DEFAULT_THEME_ID,
  getThemeById,
  type ColorMode,
  type ThemeDefinition,
} from "@/lib/themes";

const STORAGE_KEY = "queryquest_theme_v1";
const LAST_DARK_KEY = "queryquest_last_dark_theme_v1";
const LAST_LIGHT_KEY = "queryquest_last_light_theme_v1";

interface ThemeContextValue {
  theme: ThemeDefinition;
  themeId: string;
  colorMode: ColorMode;
  setThemeId: (id: string, origin?: { x: number; y: number }) => void;
  toggleColorMode: (origin?: { x: number; y: number }) => void;
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null);

function applyThemeToDom(theme: ThemeDefinition) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.setAttribute("data-theme", theme.id);
  root.setAttribute("data-color-mode", theme.mode);
  root.classList.toggle("dark", theme.mode === "dark");
  root.classList.toggle("light", theme.mode === "light");
  root.style.colorScheme = theme.mode;

  const { colors } = theme;
  root.style.setProperty("--bg-main", colors.bgMain);
  root.style.setProperty("--bg-sidebar", colors.bgSidebar);
  root.style.setProperty("--bg-card", colors.bgCard);
  root.style.setProperty("--bg-card-hover", colors.bgCardHover);
  root.style.setProperty("--bg-editor", colors.bgEditor);
  root.style.setProperty("--border-subtle", colors.borderSubtle);
  root.style.setProperty("--border-strong", colors.borderStrong);
  root.style.setProperty("--text-primary", colors.textPrimary);
  root.style.setProperty("--text-secondary", colors.textSecondary);
  root.style.setProperty("--text-muted", colors.textMuted);
  root.style.setProperty("--accent-primary", colors.accentPrimary);
  root.style.setProperty("--accent-primary-hover", colors.accentPrimaryHover);
  root.style.setProperty("--accent-primary-ink", colors.accentPrimaryInk);
  root.style.setProperty("--accent-secondary", colors.accentSecondary);
  root.style.setProperty("--accent-secondary-ink", colors.accentSecondaryInk);
}

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getThemeSnapshot(): string {
  if (typeof window === "undefined") return DEFAULT_THEME_ID;
  return window.localStorage.getItem(STORAGE_KEY) || DEFAULT_THEME_ID;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const themeId = React.useSyncExternalStore(
    subscribe,
    getThemeSnapshot,
    () => DEFAULT_THEME_ID
  );
  const theme = React.useMemo(() => getThemeById(themeId), [themeId]);

  React.useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  const setThemeId = React.useCallback(
    (nextId: string, origin?: { x: number; y: number }) => {
      const target = getThemeById(nextId);
      const apply = () => {
        try {
          window.localStorage.setItem(STORAGE_KEY, target.id);
          window.localStorage.setItem(
            target.mode === "dark" ? LAST_DARK_KEY : LAST_LIGHT_KEY,
            target.id
          );
        } catch {
          // Ignore storage failures
        }
        applyThemeToDom(target);
        listeners.forEach((cb) => cb());
      };

      const prefersReduced =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };

      if (!prefersReduced && typeof doc.startViewTransition === "function") {
        const x = origin?.x ?? window.innerWidth - 80;
        const y = origin?.y ?? 28;
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y)
        );
        const transition = doc.startViewTransition(apply);
        void transition.ready.then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 540,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        });
      } else {
        apply();
      }
    },
    []
  );

  const toggleColorMode = React.useCallback(
    (origin?: { x: number; y: number }) => {
      const nextMode: ColorMode = theme.mode === "dark" ? "light" : "dark";
      let fallback =
        nextMode === "dark" ? DEFAULT_DARK_THEME_ID : DEFAULT_LIGHT_THEME_ID;
      try {
        const saved = window.localStorage.getItem(
          nextMode === "dark" ? LAST_DARK_KEY : LAST_LIGHT_KEY
        );
        if (saved) fallback = saved;
      } catch {
        // Ignore storage failures
      }
      setThemeId(fallback, origin);
    },
    [theme.mode, setThemeId]
  );

  const value = React.useMemo<ThemeContextValue>(
    () => ({
      theme,
      themeId: theme.id,
      colorMode: theme.mode,
      setThemeId,
      toggleColorMode,
    }),
    [theme, setThemeId, toggleColorMode]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext);
  if (!ctx) {
    return {
      theme: getThemeById(DEFAULT_THEME_ID),
      themeId: DEFAULT_THEME_ID,
      colorMode: "dark",
      setThemeId: () => {},
      toggleColorMode: () => {},
    };
  }
  return ctx;
}
