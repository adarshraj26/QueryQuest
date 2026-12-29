"use client";

import * as React from "react";
import { Check, ChevronDown, Moon, Sun } from "lucide-react";
import { ALL_THEMES } from "@/lib/themes";
import { useTheme } from "@/components/theme/ThemeProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function ThemeSwitcher({ compact = false }: { compact?: boolean }) {
  const { theme, themeId, colorMode, setThemeId, toggleColorMode } = useTheme();
  const darkThemes = ALL_THEMES.filter((t) => t.mode === "dark");
  const lightThemes = ALL_THEMES.filter((t) => t.mode === "light");

  return (
    <div className="inline-flex h-8 items-center rounded-lg border border-white/[0.08] bg-[#151A24] overflow-hidden">
      <button
        type="button"
        onClick={(e) => toggleColorMode({ x: e.clientX, y: e.clientY })}
        title={
          colorMode === "dark"
            ? "Switch to Light Mode"
            : "Switch to Dark Mode"
        }
        aria-label={
          colorMode === "dark"
            ? "Switch to Light Mode"
            : "Switch to Dark Mode"
        }
        className="flex h-full w-8 items-center justify-center text-[#9AA4B8] hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
      >
        {colorMode === "dark" ? (
          <Sun className="h-3.5 w-3.5 text-[#FBBF24]" />
        ) : (
          <Moon className="h-3.5 w-3.5 text-[#7C3AED]" />
        )}
      </button>

      <span className="h-4 w-px bg-white/[0.08]" aria-hidden="true" />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            title="Choose theme palette"
            className="flex h-full items-center gap-1.5 px-2.5 text-xs font-medium text-[#CBD5E1] hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
          >
            <span
              className="h-2.5 w-2.5 rounded-full shrink-0"
              style={{ backgroundColor: theme.colors.accentPrimary }}
            />
            {!compact && (
              <span className="hidden md:inline max-w-[110px] truncate">
                {theme.name}
              </span>
            )}
            <ChevronDown className="h-3 w-3 opacity-65 shrink-0" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64 p-2 space-y-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#687389] px-2 py-1">
            Dark Themes
          </div>
          {darkThemes.map((t) => {
            const active = t.id === themeId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={(e) => setThemeId(t.id, { x: e.clientX, y: e.clientY })}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                  active
                    ? "bg-[#8B5CF6]/15 text-white"
                    : "text-[#CBD5E1] hover:bg-white/[0.06]"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white/15"
                    style={{ backgroundColor: t.colors.bgMain }}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: t.colors.accentPrimary }}
                    />
                  </span>
                  <span className="truncate font-medium">{t.name}</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 text-[#C4B5FD] shrink-0" />}
              </button>
            );
          })}

          <DropdownMenuSeparator />

          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#687389] px-2 py-1">
            Light Themes
          </div>
          {lightThemes.map((t) => {
            const active = t.id === themeId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={(e) => setThemeId(t.id, { x: e.clientX, y: e.clientY })}
                className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs transition-colors cursor-pointer ${
                  active
                    ? "bg-[#8B5CF6]/15 text-white"
                    : "text-[#CBD5E1] hover:bg-white/[0.06]"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-black/15"
                    style={{ backgroundColor: t.colors.bgMain }}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: t.colors.accentPrimary }}
                    />
                  </span>
                  <span className="truncate font-medium">{t.name}</span>
                </span>
                {active && <Check className="h-3.5 w-3.5 text-[#C4B5FD] shrink-0" />}
              </button>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
