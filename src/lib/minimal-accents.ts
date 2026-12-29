export interface MinimalAccent {
  name: string;
  hex: string;
  softBg: string;
  borderTint: string;
  textTint: string;
}

export const MINIMAL_ACCENTS: MinimalAccent[] = [
  {
    name: "Sky",
    hex: "#0EA5E9",
    softBg: "rgba(14, 165, 233, 0.13)",
    borderTint: "rgba(14, 165, 233, 0.32)",
    textTint: "#0EA5E9",
  },
  {
    name: "Emerald",
    hex: "#10B981",
    softBg: "rgba(16, 185, 129, 0.13)",
    borderTint: "rgba(16, 185, 129, 0.32)",
    textTint: "#10B981",
  },
  {
    name: "Violet",
    hex: "#8B5CF6",
    softBg: "rgba(139, 92, 246, 0.14)",
    borderTint: "rgba(139, 92, 246, 0.34)",
    textTint: "#8B5CF6",
  },
  {
    name: "Amber",
    hex: "#F59E0B",
    softBg: "rgba(245, 158, 11, 0.13)",
    borderTint: "rgba(245, 158, 11, 0.32)",
    textTint: "#D97706",
  },
  {
    name: "Cyan",
    hex: "#06B6D4",
    softBg: "rgba(6, 182, 212, 0.13)",
    borderTint: "rgba(6, 182, 212, 0.32)",
    textTint: "#06B6D4",
  },
  {
    name: "Rose",
    hex: "#F43F5E",
    softBg: "rgba(244, 63, 94, 0.13)",
    borderTint: "rgba(244, 63, 94, 0.32)",
    textTint: "#F43F5E",
  },
  {
    name: "Indigo",
    hex: "#6366F1",
    softBg: "rgba(99, 102, 241, 0.14)",
    borderTint: "rgba(99, 102, 241, 0.34)",
    textTint: "#6366F1",
  },
  {
    name: "Orange",
    hex: "#F97316",
    softBg: "rgba(249, 115, 22, 0.13)",
    borderTint: "rgba(249, 115, 22, 0.32)",
    textTint: "#EA580C",
  },
  {
    name: "Teal",
    hex: "#14B8A6",
    softBg: "rgba(20, 184, 166, 0.13)",
    borderTint: "rgba(20, 184, 166, 0.32)",
    textTint: "#0D9488",
  },
];

export function getMinimalAccent(index: number): MinimalAccent {
  const safe = Math.abs(index) % MINIMAL_ACCENTS.length;
  return MINIMAL_ACCENTS[safe];
}
