"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowLeftRight,
  Award,
  Bookmark,
  BookOpen,
  BookOpenCheck,
  Briefcase,
  Bug,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Code2,
  Compass,
  Database,
  FileSearch,
  Flame,
  HelpCircle,
  LayoutDashboard,
  Layers,
  ListChecks,
  ListOrdered,
  LogIn,
  LogOut,
  Menu,
  Network,
  Play,
  Search,
  Settings,
  Shield,
  Sparkles,
  Terminal,
  TrendingUp,
  User,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react";
import { CheatSheetDrawer } from "@/components/sql/CheatSheetDrawer";
import {
  GuidedTour,
  triggerGuidedTour,
  type TourStep,
} from "@/components/onboarding/GuidedTour";
import { isSoundEnabled, playStepClick, setSoundEnabled } from "@/lib/sound-fx";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GlobalSearchDialog } from "@/components/layout/GlobalSearchDialog";
import { ThemeSwitcher } from "@/components/theme/ThemeSwitcher";
import {
  AmbientMotionBackdrop,
  PageTransition,
} from "@/components/ui/MotionPrimitives";
import {
  InteractiveConstellationBg,
  ScrollProgressRibbon,
} from "@/components/vfx/AmbientCinemaVfx";
import { SoundEqualizerPulse } from "@/components/vfx/GameFeelVfx";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor?: string;
  badge?: string;
}

interface NavGroup {
  heading: string;
  items: NavItem[];
}

const APP_TOUR_STEPS: TourStep[] = [
  {
    target: "nav-sidebar",
    title: "Explore Every SQL Mode",
    description:
      "Navigate between Learn SQL, SQL Playground, Query Animator, Top SQL 100, Mystery Mode, and Studio.",
    placement: "right",
  },
  {
    target: "global-search",
    title: "Jump Anywhere Instantly (Ctrl+K)",
    description:
      "Search across all lessons, challenges, detective mysteries, and real-world datasets in one keypress.",
    placement: "bottom",
  },
  {
    target: "cheat-sheet",
    title: "PostgreSQL & MySQL Cheat Sheet",
    description:
      "Open a side-by-side SQL syntax reference whenever you need a quick reminder.",
    placement: "bottom",
  },
  {
    target: "theme-switcher",
    title: "8 Dark & Light Themes",
    description:
      "Switch Dark/Light mode or pick a curated palette with a circular wave reveal animation.",
    placement: "bottom",
  },
  {
    target: "playground-cta",
    title: "Launch Live SQL Sandbox",
    description:
      "Open an isolated PostgreSQL (PGlite) + MySQL 8.0 workbench with schema explorer and ER diagrams.",
    placement: "bottom",
  },
];

const NAV_GROUPS: NavGroup[] = [
  {
    heading: "MAIN",
    items: [
      { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard, iconColor: "text-[#818CF8]" },
      { label: "QueryQuest Studio", href: "/studio", icon: Layers, iconColor: "text-[#22D3EE]", badge: "Hub" },
      { label: "Learn SQL", href: "/learn", icon: BookOpen, iconColor: "text-[#38BDF8]" },
      { label: "SQL Playground", href: "/playground", icon: Terminal, iconColor: "text-[#34D399]" },
      { label: "Query Animator", href: "/animator", icon: Play, iconColor: "text-[#22D3EE]", badge: "Visual" },
      { label: "Practice Challenges", href: "/challenges", icon: Code2, iconColor: "text-[#A78BFA]" },
      { label: "Top SQL 100", href: "/top-100", icon: ListOrdered, iconColor: "text-[#22D3EE]", badge: "100" },
      { label: "SQL Labs & AI", href: "/labs", icon: Network, iconColor: "text-[#38BDF8]", badge: "14" },
      { label: "Daily Challenge", href: "/daily", icon: Flame, iconColor: "text-[#FB923C]" },
      { label: "Speedrun Blitz", href: "/speedrun", icon: Zap, iconColor: "text-[#FACC15]", badge: "New" },
      { label: "Bug Bounties", href: "/bounties", icon: Bug, iconColor: "text-[#FB7185]" },
      { label: "Query Compare", href: "/compare", icon: ArrowLeftRight, iconColor: "text-[#38BDF8]" },
      { label: "Mystery Mode", href: "/mystery", icon: FileSearch, iconColor: "text-[#FBBF24]" },
      { label: "Real-World Projects", href: "/projects", icon: Briefcase, iconColor: "text-[#4ADE80]" },
    ],
  },
  {
    heading: "PREPARATION",
    items: [
      { label: "Interview Practice", href: "/interview", icon: Sparkles, iconColor: "text-[#F472B6]" },
      { label: "Topic Tests", href: "/topics", icon: ListChecks, iconColor: "text-[#60A5FA]" },
      { label: "Mock Assessments", href: "/assessments", icon: ClipboardCheck, iconColor: "text-[#C084FC]" },
    ],
  },
  {
    heading: "PERSONAL",
    items: [
      { label: "My Progress", href: "/progress", icon: TrendingUp, iconColor: "text-[#2DD4BF]" },
      { label: "Achievements", href: "/achievements", icon: Award, iconColor: "text-[#FCD34D]" },
      { label: "Bookmarks", href: "/bookmarks", icon: Bookmark, iconColor: "text-[#FB7185]" },
      { label: "Activity History", href: "/history", icon: Activity, iconColor: "text-[#93C5FD]" },
    ],
  },
  {
    heading: "OTHER",
    items: [
      { label: "Settings", href: "/settings", icon: Settings, iconColor: "text-[#A5B4FC]" },
      { label: "Help & Documentation", href: "/help", icon: HelpCircle, iconColor: "text-[#67E8F9]" },
    ],
  },
];

export function AppShell({
  children,
  fullBleed = false,
}: {
  children: React.ReactNode;
  fullBleed?: boolean;
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [cheatOpen, setCheatOpen] = React.useState(false);
  const [soundOn, setSoundOn] = React.useState(false);

  React.useEffect(() => {
    const id = requestAnimationFrame(() => setSoundOn(isSoundEnabled()));
    const handler = (e: Event) => {
      setSoundOn(Boolean((e as CustomEvent<boolean>).detail));
    };
    window.addEventListener("queryquest-sound-change", handler);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("queryquest-sound-change", handler);
    };
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundEnabled(next);
    setSoundOn(next);
    if (next) playStepClick();
  };

  const isAdmin = session?.user?.role === "ADMIN";

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col bg-[#10131B] border-r border-white/[0.08]">
      <div className="flex h-14 items-center justify-between px-4 border-b border-white/[0.08]">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-[#C4B5FD]">
            <Database className="h-4 w-4" />
          </div>
          {(!collapsed || isMobile) && (
            <span className="truncate text-base font-semibold tracking-tight text-white">
              Query<span className="text-[#8B5CF6]">Quest</span>
            </span>
          )}
        </Link>
        {!isMobile ? (
          <button
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md text-[#9AA4B8] hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        ) : (
          <button
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#9AA4B8] hover:bg-white/[0.06] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.heading}>
            {(!collapsed || isMobile) && (
              <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#687389]">
                {group.heading}
              </div>
            )}
            <nav className="space-y-0.5">
              {group.items.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== "/" && pathname.startsWith(item.href + "/"));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => {
                      if (isMobile) setMobileOpen(false);
                    }}
                    title={collapsed && !isMobile ? item.label : undefined}
                    className={cn(
                      "relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors",
                      active
                        ? "text-white"
                        : "text-[#9AA4B8] hover:bg-white/[0.05] hover:text-[#F3F5F9] border border-transparent",
                      collapsed && !isMobile && "justify-center px-0"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={isMobile ? "sidebar-active-mobile" : "sidebar-active-desktop"}
                        transition={{ type: "spring", stiffness: 360, damping: 30 }}
                        className="absolute inset-0 rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 pointer-events-none"
                      />
                    )}
                    <Icon
                      className={cn(
                        "relative z-10 h-4 w-4 shrink-0 transition-transform",
                        item.iconColor ?? (active ? "text-[#C4B5FD]" : "text-[#7A869F]")
                      )}
                    />
                    {(!collapsed || isMobile) && (
                      <>
                        <span className="relative z-10 truncate flex-1">{item.label}</span>
                        {item.badge && (
                          <Badge variant="cyan" className="relative z-10 text-[10px] px-1.5 py-0">
                            {item.badge}
                          </Badge>
                        )}
                      </>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>
        ))}

        {isAdmin && (
          <div>
            {(!collapsed || isMobile) && (
              <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#F59E0B]">
                ADMIN
              </div>
            )}
            <Link
              href="/admin"
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-sm font-medium transition-colors",
                pathname.startsWith("/admin")
                  ? "bg-[#F59E0B]/15 text-[#FBBF24] border border-[#F59E0B]/30"
                  : "text-[#9AA4B8] hover:bg-white/[0.05] hover:text-[#F3F5F9] border border-transparent",
                collapsed && !isMobile && "justify-center px-0"
              )}
            >
              <Shield className="h-4 w-4 shrink-0 text-[#F59E0B]" />
              {(!collapsed || isMobile) && <span>Admin Console</span>}
            </Link>
          </div>
        )}
      </div>

      <div className="border-t border-white/[0.08] p-3">
        {session?.user ? (
          <div className={cn("flex items-center gap-2.5", collapsed && !isMobile && "justify-center")}>
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-xs font-semibold text-[#C4B5FD]">
              {(session.user.name ?? session.user.email ?? "U")[0].toUpperCase()}
            </div>
            {(!collapsed || isMobile) && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-[#F3F5F9]">
                  {session.user.name || "SQL Explorer"}
                </p>
                <p className="truncate text-[11px] text-[#687389]">
                  {session.user.email}
                </p>
              </div>
            )}
          </div>
        ) : (
          <Button
            asChild
            size="sm"
            className="w-full"
          >
            <Link href="/auth/signin">
              <LogIn className="h-3.5 w-3.5" />
              {(!collapsed || isMobile) && <span>Sign In</span>}
            </Link>
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-screen bg-[#0B0D12] text-[#F3F5F9]">
      <ScrollProgressRibbon />
      <InteractiveConstellationBg />
      <AmbientMotionBackdrop />
      {/* Desktop Sidebar */}
      <aside
        data-tour="nav-sidebar"
        className={cn(
          "hidden lg:block shrink-0 transition-all duration-200 sticky top-0 h-screen",
          collapsed ? "w-[68px]" : "w-64"
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[85vw] h-full">
            {sidebarContent(true)}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-white/[0.08] bg-[#0B0D12]/90 px-4 backdrop-blur-md">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.08] bg-[#151A24] text-[#9AA4B8] hover:text-white lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              data-tour="global-search"
              onClick={() => setSearchOpen(true)}
              className="flex h-9 w-56 sm:w-72 items-center justify-between rounded-lg border border-white/[0.08] bg-[#151A24] px-3 text-xs text-[#9AA4B8] hover:border-white/[0.18] hover:text-[#F3F5F9] cursor-pointer transition-colors"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Search lessons, challenges, cases...</span>
              </span>
              <kbd className="hidden sm:inline rounded border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-mono">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleSound}
              aria-label={soundOn ? "Mute UI sound effects" : "Enable UI sound effects"}
              title={soundOn ? "Sound Effects: On" : "Sound Effects: Off"}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-[#151A24] text-[#9AA4B8] hover:text-white cursor-pointer transition-colors"
            >
              {soundOn ? (
                <Volume2 className="h-3.5 w-3.5 text-[#22D3EE]" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>
            <SoundEqualizerPulse />
            <button
              type="button"
              data-tour="cheat-sheet"
              onClick={() => setCheatOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#151A24] px-2.5 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white cursor-pointer transition-colors"
              title="Open PostgreSQL vs MySQL Cheat Sheet"
            >
              <BookOpenCheck className="h-3.5 w-3.5 text-[#FBBF24]" />
              <span>Cheat Sheet</span>
            </button>
            <button
              type="button"
              onClick={() =>
                triggerGuidedTour(
                  pathname.startsWith("/playground")
                    ? "playground"
                    : pathname.startsWith("/learn/") && pathname.split("/").length >= 4
                      ? "lesson"
                      : "app"
                )
              }
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#151A24] px-2.5 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white cursor-pointer transition-colors"
              title="Start interactive walkthrough"
            >
              <Compass className="h-3.5 w-3.5 text-[#22D3EE]" />
              <span className="hidden lg:inline">Tour</span>
            </button>
            <div data-tour="theme-switcher">
              <ThemeSwitcher />
            </div>
            <Link
              data-tour="playground-cta"
              href="/playground"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-[#22D3EE]/30 bg-[#22D3EE]/10 px-2.5 py-1.5 text-xs font-medium text-[#67E8F9] hover:bg-[#22D3EE]/20 transition-colors"
            >
              <Terminal className="h-3.5 w-3.5" />
              <span>Playground</span>
            </Link>

            {session?.user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#151A24] px-2.5 py-1.5 text-xs font-medium hover:border-white/[0.18] cursor-pointer">
                    <User className="h-3.5 w-3.5 text-[#C4B5FD]" />
                    <span className="hidden sm:inline max-w-[120px] truncate">
                      {session.user.name || session.user.email}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link href="/progress">My Progress</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/settings">Settings</Link>
                  </DropdownMenuItem>
                  {isAdmin && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin">Admin Console</Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => signOut({ callbackUrl: "/" })}
                    className="text-[#F87171]"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button asChild variant="ghost" size="sm">
                  <Link href="/auth/signin">Sign In</Link>
                </Button>
                <Button asChild size="sm">
                  <Link href="/auth/signup">Get Started</Link>
                </Button>
              </div>
            )}
          </div>
        </header>

        <main
          className={cn(
            "relative z-10 flex-1",
            fullBleed ? "flex flex-col min-h-0" : "mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8"
          )}
        >
          <PageTransition
            routeKey={pathname}
            className={fullBleed ? "flex flex-col flex-1 min-h-0" : ""}
          >
            {children}
          </PageTransition>
        </main>
      </div>

      <GlobalSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
      <CheatSheetDrawer open={cheatOpen} onClose={() => setCheatOpen(false)} />
      <GuidedTour
        tourId="app"
        storageKey="queryquest_tour_app_v1"
        steps={APP_TOUR_STEPS}
        autoStart={pathname === "/dashboard"}
        startDelayMs={800}
      />
    </div>
  );
}
