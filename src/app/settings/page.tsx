"use client";

import * as React from "react";
import { toast } from "sonner";
import { Check, Loader2, Moon, Palette, Save, Settings as SettingsIcon, Sun } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { ALL_THEMES } from "@/lib/themes";
import { useTheme } from "@/components/theme/ThemeProvider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/primitives";

export default function SettingsPage() {
  const { themeId, colorMode, setThemeId, toggleColorMode } = useTheme();
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);
  const [unauth, setUnauth] = React.useState(false);

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [bio, setBio] = React.useState("");
  const [preferredEngine, setPreferredEngine] = React.useState<"POSTGRESQL" | "MYSQL">("POSTGRESQL");
  const [timezone, setTimezone] = React.useState("UTC");
  const [editorFontSize, setEditorFontSize] = React.useState(14);
  const [showLeaderboard, setShowLeaderboard] = React.useState(true);
  const [newPassword, setNewPassword] = React.useState("");

  React.useEffect(() => {
    fetch("/api/settings")
      .then(async (r) => {
        if (r.status === 401) {
          setUnauth(true);
          return;
        }
        const data = await r.json();
        if (data.user) {
          setName(data.user.name ?? "");
          setEmail(data.user.email ?? "");
          if (data.user.profile) {
            setBio(data.user.profile.bio ?? "");
            setPreferredEngine(data.user.profile.preferredEngine ?? "POSTGRESQL");
            setTimezone(data.user.profile.timezone ?? "UTC");
            setEditorFontSize(data.user.profile.editorFontSize ?? 14);
            setShowLeaderboard(data.user.profile.showLeaderboard ?? true);
          }
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          bio,
          preferredEngine,
          timezone,
          editorFontSize: Number(editorFontSize),
          showLeaderboard,
          ...(newPassword.trim().length >= 8 ? { newPassword: newPassword.trim() } : {}),
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        toast.error(d.error || "Failed to update settings");
        return;
      }
      setNewPassword("");
      toast.success("Account settings saved!");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell>
      <div className="max-w-2xl space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <SettingsIcon className="h-5 w-5 text-[#C4B5FD]" />
            Settings & Preferences
          </h1>
          <p className="text-sm text-[#9AA4B8]">
            Manage your theme, profile, local streak timezone, default SQL engine, and editor preferences.
          </p>
        </div>

        {/* Appearance & Multi-Theme Picker (works for both signed-in & guest users) */}
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-4 w-4 text-[#C4B5FD]" />
                  Appearance &amp; Themes
                </CardTitle>
                <CardDescription>
                  Switch between dark and light mode, or pick a distinct color palette for the UI and SQL editor.
                </CardDescription>
              </div>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={(e) => toggleColorMode({ x: e.clientX, y: e.clientY })}
              >
                {colorMode === "dark" ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-[#FBBF24]" />
                    Switch to Light
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-[#7C3AED]" />
                    Switch to Dark
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {(["dark", "light"] as const).map((modeGroup) => (
              <div key={modeGroup} className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9AA4B8]">
                  {modeGroup === "dark" ? "Dark Mode Themes" : "Light Mode Themes"}
                </p>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {ALL_THEMES.filter((t) => t.mode === modeGroup).map((t) => {
                    const active = t.id === themeId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setThemeId(t.id);
                          toast.success(`Theme switched to ${t.name}`);
                        }}
                        className={`flex items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                          active
                            ? "border-[#8B5CF6] bg-[#8B5CF6]/15"
                            : "border-white/[0.08] bg-[#0D1117] hover:border-white/[0.2]"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/15"
                            style={{ backgroundColor: t.colors.bgMain }}
                          >
                            <div className="flex gap-1">
                              <span
                                className="h-3 w-3 rounded-full"
                                style={{ backgroundColor: t.colors.accentPrimary }}
                              />
                              <span
                                className="h-3 w-3 rounded-full"
                                style={{ backgroundColor: t.colors.accentSecondary }}
                              />
                            </div>
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-white">
                              {t.name}
                            </p>
                            <p className="truncate text-[11px] text-[#9AA4B8]">
                              {t.tagline}
                            </p>
                          </div>
                        </div>
                        {active && <Check className="h-4 w-4 text-[#C4B5FD] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {loading ? (
          <Card className="p-6 text-sm text-[#9AA4B8]">Loading preferences...</Card>
        ) : unauth ? (
          <Card className="p-6 text-sm text-[#9AA4B8]">
            Please sign in to configure persistent account settings.
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Profile & Workspace</CardTitle>
              <CardDescription>{email}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#9AA4B8]">Display Name</label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} required />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#9AA4B8]">Bio</label>
                  <Textarea value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Data Engineer / SQL Learner..." />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#9AA4B8]">Preferred SQL Engine</label>
                    <Select
                      value={preferredEngine}
                      onValueChange={(v) => setPreferredEngine(v as "POSTGRESQL" | "MYSQL")}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="POSTGRESQL">PostgreSQL</SelectItem>
                        <SelectItem value="MYSQL">MySQL 8.0</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-medium text-[#9AA4B8]">Streak Timezone</label>
                    <Input
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      placeholder="America/New_York or Asia/Kolkata"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0D1117] px-4 py-3">
                  <div>
                    <p className="text-sm font-medium text-white">Show on Community Leaderboard</p>
                    <p className="text-xs text-[#9AA4B8]">Opt in or keep progress completely private.</p>
                  </div>
                  <Switch checked={showLeaderboard} onCheckedChange={setShowLeaderboard} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-[#9AA4B8]">New Password (optional, min 8 chars)</label>
                  <Input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Leave blank to keep current password"
                  />
                </div>

                <Button type="submit" disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Preferences
                </Button>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
