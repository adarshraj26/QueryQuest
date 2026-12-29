export type ColorMode = "dark" | "light";

export interface ThemeDefinition {
  id: string;
  name: string;
  tagline: string;
  mode: ColorMode;
  colors: {
    bgMain: string;
    bgSidebar: string;
    bgCard: string;
    bgCardHover: string;
    bgEditor: string;
    borderSubtle: string;
    borderStrong: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    accentPrimary: string;
    accentPrimaryHover: string;
    accentPrimaryInk: string;
    accentSecondary: string;
    accentSecondaryInk: string;
  };
  monaco: {
    keyword: string;
    string: string;
    number: string;
    comment: string;
    foreground: string;
    lineHighlight: string;
    lineNumber: string;
    lineNumberActive: string;
    selection: string;
  };
}

export const ALL_THEMES: ThemeDefinition[] = [
  // --- DARK THEMES ---
  {
    id: "midnight-violet",
    name: "Midnight Violet",
    tagline: "Default Obsidian & Electric Violet",
    mode: "dark",
    colors: {
      bgMain: "#0B0D12",
      bgSidebar: "#10131B",
      bgCard: "#151A24",
      bgCardHover: "#1A2130",
      bgEditor: "#0D1117",
      borderSubtle: "rgba(255, 255, 255, 0.08)",
      borderStrong: "rgba(255, 255, 255, 0.14)",
      textPrimary: "#F3F5F9",
      textSecondary: "#9AA4B8",
      textMuted: "#687389",
      accentPrimary: "#8B5CF6",
      accentPrimaryHover: "#7C3AED",
      accentPrimaryInk: "#C4B5FD",
      accentSecondary: "#22D3EE",
      accentSecondaryInk: "#67E8F9",
    },
    monaco: {
      keyword: "C4B5FD",
      string: "67E8F9",
      number: "FBBF24",
      comment: "64748B",
      foreground: "F3F5F9",
      lineHighlight: "#151B26",
      lineNumber: "#4B5563",
      lineNumberActive: "#C4B5FD",
      selection: "#8B5CF633",
    },
  },
  {
    id: "nordic-slate",
    name: "Nordic Ice",
    tagline: "Cool Slate & Glacier Blue",
    mode: "dark",
    colors: {
      bgMain: "#0E141B",
      bgSidebar: "#131B24",
      bgCard: "#19232E",
      bgCardHover: "#202D3B",
      bgEditor: "#0B1016",
      borderSubtle: "rgba(226, 232, 240, 0.09)",
      borderStrong: "rgba(226, 232, 240, 0.16)",
      textPrimary: "#F1F5F9",
      textSecondary: "#94A3B8",
      textMuted: "#64748B",
      accentPrimary: "#0EA5E9",
      accentPrimaryHover: "#0284C7",
      accentPrimaryInk: "#7DD3FC",
      accentSecondary: "#34D399",
      accentSecondaryInk: "#6EE7B7",
    },
    monaco: {
      keyword: "7DD3FC",
      string: "6EE7B7",
      number: "FCD34D",
      comment: "64748B",
      foreground: "F1F5F9",
      lineHighlight: "#16202B",
      lineNumber: "#475569",
      lineNumberActive: "#7DD3FC",
      selection: "#0EA5E933",
    },
  },
  {
    id: "emerald-terminal",
    name: "Emerald Terminal",
    tagline: "Deep Forest & Hacker Mint",
    mode: "dark",
    colors: {
      bgMain: "#07110D",
      bgSidebar: "#0B1913",
      bgCard: "#10241C",
      bgCardHover: "#153025",
      bgEditor: "#060E0A",
      borderSubtle: "rgba(167, 243, 208, 0.1)",
      borderStrong: "rgba(167, 243, 208, 0.18)",
      textPrimary: "#ECFDF5",
      textSecondary: "#86EFAC",
      textMuted: "#4ADE80",
      accentPrimary: "#10B981",
      accentPrimaryHover: "#059669",
      accentPrimaryInk: "#6EE7B7",
      accentSecondary: "#A3E635",
      accentSecondaryInk: "#BEF264",
    },
    monaco: {
      keyword: "6EE7B7",
      string: "BEF264",
      number: "FBBF24",
      comment: "4B7A62",
      foreground: "ECFDF5",
      lineHighlight: "#0E2119",
      lineNumber: "#3B6B53",
      lineNumberActive: "#6EE7B7",
      selection: "#10B98133",
    },
  },
  {
    id: "amber-obsidian",
    name: "Amber Obsidian",
    tagline: "Warm Charcoal & Ember Gold",
    mode: "dark",
    colors: {
      bgMain: "#110E0B",
      bgSidebar: "#18130F",
      bgCard: "#211A14",
      bgCardHover: "#2A211A",
      bgEditor: "#0E0B08",
      borderSubtle: "rgba(253, 230, 138, 0.1)",
      borderStrong: "rgba(253, 230, 138, 0.18)",
      textPrimary: "#FEF7ED",
      textSecondary: "#C8B8A6",
      textMuted: "#8C7B6A",
      accentPrimary: "#F59E0B",
      accentPrimaryHover: "#D97706",
      accentPrimaryInk: "#FDE68A",
      accentSecondary: "#FB7185",
      accentSecondaryInk: "#FDA4AF",
    },
    monaco: {
      keyword: "FCD34D",
      string: "FDA4AF",
      number: "67E8F9",
      comment: "7A6A5B",
      foreground: "FEF7ED",
      lineHighlight: "#1D1712",
      lineNumber: "#6B5B4D",
      lineNumberActive: "#FCD34D",
      selection: "#F59E0B33",
    },
  },

  // --- LIGHT THEMES ---
  {
    id: "crisp-paper",
    name: "Crisp Paper",
    tagline: "Clean Daylight & Royal Violet",
    mode: "light",
    colors: {
      bgMain: "#F8FAFC",
      bgSidebar: "#FFFFFF",
      bgCard: "#FFFFFF",
      bgCardHover: "#F1F5F9",
      bgEditor: "#F1F5F9",
      borderSubtle: "rgba(15, 23, 42, 0.1)",
      borderStrong: "rgba(15, 23, 42, 0.18)",
      textPrimary: "#0F172A",
      textSecondary: "#475569",
      textMuted: "#64748B",
      accentPrimary: "#7C3AED",
      accentPrimaryHover: "#6D28D9",
      accentPrimaryInk: "#6D28D9",
      accentSecondary: "#0891B2",
      accentSecondaryInk: "#0E7490",
    },
    monaco: {
      keyword: "6D28D9",
      string: "0E7490",
      number: "B45309",
      comment: "64748B",
      foreground: "0F172A",
      lineHighlight: "#E2E8F0",
      lineNumber: "94A3B8",
      lineNumberActive: "6D28D9",
      selection: "#7C3AED26",
    },
  },
  {
    id: "warm-sand",
    name: "Warm Sand",
    tagline: "Solarized Cream & Amber Ink",
    mode: "light",
    colors: {
      bgMain: "#FAF6EE",
      bgSidebar: "#F3ECE0",
      bgCard: "#FFFDF8",
      bgCardHover: "#F5EDE0",
      bgEditor: "#F3ECE0",
      borderSubtle: "rgba(68, 52, 34, 0.12)",
      borderStrong: "rgba(68, 52, 34, 0.22)",
      textPrimary: "#1E1B16",
      textSecondary: "#574D40",
      textMuted: "#7C6F5F",
      accentPrimary: "#D97706",
      accentPrimaryHover: "#B45309",
      accentPrimaryInk: "#B45309",
      accentSecondary: "#0D9488",
      accentSecondaryInk: "#0F766E",
    },
    monaco: {
      keyword: "B45309",
      string: "0F766E",
      number: "7C3AED",
      comment: "7C6F5F",
      foreground: "1E1B16",
      lineHighlight: "#EAE0CF",
      lineNumber: "9C8D7B",
      lineNumberActive: "B45309",
      selection: "#D9770626",
    },
  },
  {
    id: "sky-daylight",
    name: "Sky Daylight",
    tagline: "Breezy Horizon & Cobalt Blue",
    mode: "light",
    colors: {
      bgMain: "#F0F6FF",
      bgSidebar: "#FFFFFF",
      bgCard: "#FFFFFF",
      bgCardHover: "#E6F0FF",
      bgEditor: "#EAF2FD",
      borderSubtle: "rgba(30, 58, 138, 0.11)",
      borderStrong: "rgba(30, 58, 138, 0.2)",
      textPrimary: "#0F172A",
      textSecondary: "#334155",
      textMuted: "#64748B",
      accentPrimary: "#2563EB",
      accentPrimaryHover: "#1D4ED8",
      accentPrimaryInk: "#1D4ED8",
      accentSecondary: "#7C3AED",
      accentSecondaryInk: "#6D28D9",
    },
    monaco: {
      keyword: "1D4ED8",
      string: "0F766E",
      number: "B45309",
      comment: "64748B",
      foreground: "0F172A",
      lineHighlight: "#DCE8FA",
      lineNumber: "94A3B8",
      lineNumberActive: "1D4ED8",
      selection: "#2563EB26",
    },
  },
  {
    id: "mint-studio",
    name: "Mint Studio",
    tagline: "Soft Botanical & Forest Green",
    mode: "light",
    colors: {
      bgMain: "#F2FBF7",
      bgSidebar: "#FFFFFF",
      bgCard: "#FFFFFF",
      bgCardHover: "#E6F7EF",
      bgEditor: "#E8F6EF",
      borderSubtle: "rgba(6, 78, 59, 0.11)",
      borderStrong: "rgba(6, 78, 59, 0.2)",
      textPrimary: "#0B2219",
      textSecondary: "#335347",
      textMuted: "#557A6C",
      accentPrimary: "#059669",
      accentPrimaryHover: "#047857",
      accentPrimaryInk: "#047857",
      accentSecondary: "#0284C7",
      accentSecondaryInk: "#0369A1",
    },
    monaco: {
      keyword: "047857",
      string: "0369A1",
      number: "B45309",
      comment: "557A6C",
      foreground: "0B2219",
      lineHighlight: "#D6EFE3",
      lineNumber: "769C8E",
      lineNumberActive: "047857",
      selection: "#05966926",
    },
  },
];

export const DEFAULT_THEME_ID = "midnight-violet";
export const DEFAULT_DARK_THEME_ID = "midnight-violet";
export const DEFAULT_LIGHT_THEME_ID = "crisp-paper";

export function getThemeById(id?: string | null): ThemeDefinition {
  return ALL_THEMES.find((t) => t.id === id) ?? ALL_THEMES[0];
}
