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
  ChevronDown,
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
  X,
  Zap,
} from "lucide-react";
import { CheatSheetDrawer } from "@/components/sql/CheatSheetDrawer";
import {
  GuidedTour,
  triggerGuidedTour,
  type TourStep,
} from "@/components/onboarding/GuidedTour";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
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
  const [navFilter, setNavFilter] = React.useState("");
  const [closedGroups, setClosedGroups] = React.useState<Record<string, boolean>>({});

  const toggleGroup = (heading: string) => {
    setClosedGroups((prev) => ({ ...prev, [heading]: !prev[heading] }));
  };

  const isAdmin = session?.user?.role === "ADMIN";

  const sidebarContent = (isMobile = false) => {
    const q = navFilter.trim().toLowerCase();
    const isExpanded = !collapsed || isMobile;

    return (
      <div
        className={cn(
          "qq-glaze-sidebar flex h-full flex-col overflow-hidden",
          isMobile ? "rounded-r-[24px]" : "rounded-[24px]"
        )}
      >
        {/* Brand Header */}
        <div
          className={cn(
            "flex shrink-0 items-center",
            isExpanded
              ? "h-16 justify-between px-4"
              : "flex-col justify-center gap-2.5 py-3.5 px-2"
          )}
        >
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            {isExpanded ? (
              <span className="qq-glaze-wordmark text-[22px] leading-none text-white">
                QueryQuest<span className="qq-glaze-wordmark-dot" />
              </span>
            ) : (
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#FF5512] text-white shadow-sm shadow-[#FF5512]/40">
                <Database className="h-4 w-4 text-white" />
              </div>
            )}
          </Link>
          {!isMobile ? (
            <button
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="qq-glaze-pill-control hidden lg:flex h-7 w-7 items-center justify-center !rounded-full cursor-pointer"
            >
              {collapsed ? (
                <ChevronRight className="h-3.5 w-3.5" />
              ) : (
                <ChevronLeft className="h-3.5 w-3.5" />
              )}
            </button>
          ) : (
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close navigation menu"
              className="qq-glaze-pill-control flex h-8 w-8 items-center justify-center !rounded-full cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Inline Quick-Jump Filter (when expanded) */}
        {isExpanded && (
          <div className="px-3 pb-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 opacity-45" />
              <input
                value={navFilter}
                onChange={(e) => setNavFilter(e.target.value)}
                placeholder="Filter menu..."
                aria-label="Filter navigation menu"
                className="h-8 w-full rounded-full border border-black/[0.08] dark:border-white/[0.09] bg-black/[0.035] dark:bg-white/[0.04] pl-8 pr-7 text-xs placeholder:opacity-55 focus:outline-none focus:ring-1 focus:ring-[#FF5512]/60"
                style={{ color: "var(--text-primary)" }}
              />
              {navFilter && (
                <button
                  type="button"
                  onClick={() => setNavFilter("")}
                  aria-label="Clear menu filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 opacity-50 hover:opacity-100 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Nav Groups (Collapsible + Whisper Scrollbar + Monochrome-first Icons) */}
        <div className="qq-sidebar-scroll flex-1 overflow-y-auto px-2.5 pb-3 space-y-4">
          {NAV_GROUPS.map((group) => {
            const visibleItems = q
              ? group.items.filter((it) => it.label.toLowerCase().includes(q))
              : group.items;
            if (visibleItems.length === 0) return null;
            const isClosed = !q && Boolean(closedGroups[group.heading]);

            return (
              <div key={group.heading} className="space-y-1">
                {isExpanded && (
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.heading)}
                    className="flex w-full items-center justify-between px-2.5 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#687389] hover:text-[#9AA4B8] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-1.5">
                      {group.heading}
                      <span className="font-mono text-[9px] opacity-55">
                        {visibleItems.length}
                      </span>
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-3 w-3 opacity-60 transition-transform duration-200",
                        isClosed && "-rotate-90"
                      )}
                    />
                  </button>
                )}

                {(!isClosed || !isExpanded) && (
                  <nav className="space-y-0.5">
                    {visibleItems.map((item) => {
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
                          title={!isExpanded ? item.label : undefined}
                          className={cn(
                            "group relative flex items-center gap-2.5 rounded-2xl px-2.5 py-2 text-[13px] font-medium transition-all",
                            active
                              ? "qq-glaze-nav-active-label text-white"
                              : "text-[#8E98AC] hover:bg-black/[0.045] dark:hover:bg-white/[0.05] hover:text-[#F3F5F9]",
                            !isExpanded && "justify-center px-0"
                          )}
                        >
                          {active && (
                            <motion.span
                              layoutId={isMobile ? "sidebar-active-mobile" : "sidebar-active-desktop"}
                              transition={{ type: "spring", stiffness: 380, damping: 32 }}
                              className="qq-glaze-nav-active absolute inset-0 rounded-2xl pointer-events-none"
                            />
                          )}
                          <span
                            className={cn(
                              "relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl transition-colors",
                              active
                                ? "bg-white/15 text-white"
                                : "bg-black/[0.03] dark:bg-white/[0.04] text-[#7E89A0] group-hover:bg-white/[0.08] group-hover:text-white"
                            )}
                          >
                            <Icon
                              className={cn(
                                "h-3.5 w-3.5",
                                active && "text-white"
                              )}
                            />
                          </span>
                          {isExpanded && (
                            <>
                              <span
                                className={cn(
                                  "relative z-10 truncate flex-1",
                                  active && "qq-glaze-nav-active-label font-semibold"
                                )}
                              >
                                {item.label}
                              </span>
                              {item.badge && (
                                <span
                                  className={cn(
                                    "relative z-10 rounded-full px-2 py-0.5 text-[9.5px] font-mono font-semibold",
                                    active
                                      ? "bg-white/20 text-white"
                                      : "bg-black/[0.05] dark:bg-white/[0.07] text-[#8E98AC]"
                                  )}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </>
                          )}
                        </Link>
                      );
                    })}
                  </nav>
                )}
              </div>
            );
          })}

          {isAdmin && (!q || "admin console".includes(q)) && (
            <div className="space-y-1">
              {isExpanded && (
                <div className="px-2.5 pb-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#F59E0B]">
                  ADMIN
                </div>
              )}
              <Link
                href="/admin"
                className={cn(
                  "flex items-center gap-2.5 rounded-2xl px-2.5 py-2 text-[13px] font-medium transition-colors",
                  pathname.startsWith("/admin")
                    ? "bg-[#F59E0B]/15 text-[#FBBF24] border border-[#F59E0B]/30"
                    : "text-[#8E98AC] hover:bg-white/[0.05] hover:text-[#F3F5F9]",
                  !isExpanded && "justify-center px-0"
                )}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B]/15 text-[#F59E0B]">
                  <Shield className="h-3.5 w-3.5" />
                </span>
                {isExpanded && <span>Admin Console</span>}
              </Link>
            </div>
          )}
        </div>

        {/* Sleek Floating Profile Card Footer */}
        <div className="shrink-0 p-2.5">
          {session?.user ? (
            <div
              className={cn(
                "flex items-center gap-2.5 rounded-2xl border border-black/[0.07] dark:border-white/[0.08] bg-black/[0.03] dark:bg-white/[0.035] p-2.5",
                !isExpanded && "justify-center p-1.5"
              )}
            >
              <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#FF5512] to-[#FF8B42] text-xs font-bold text-white shadow-sm">
                {(session.user.name ?? session.user.email ?? "U")[0].toUpperCase()}
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#10131b]" />
              </div>
              {isExpanded && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold" style={{ color: "var(--text-primary)" }}>
                    {session.user.name || "SQL Explorer"}
                  </p>
                  <p className="truncate text-[10.5px] text-[#687389]">
                    {session.user.email}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <Button asChild size="sm" className="w-full rounded-xl">
              <Link href="/auth/signin">
                <LogIn className="h-3.5 w-3.5" />
                {isExpanded && <span>Sign In</span>}
              </Link>
            </Button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="qq-glaze-shell relative flex min-h-screen bg-[#0B0D12] text-[#F3F5F9]">
      <ScrollProgressRibbon />
      <InteractiveConstellationBg />
      <AmbientMotionBackdrop />
      {/* Desktop Floating Glass Dock Sidebar */}
      <aside
        data-tour="nav-sidebar"
        className={cn(
          "hidden lg:block shrink-0 transition-all duration-200 sticky top-0 h-screen p-2.5",
          collapsed ? "w-[88px]" : "w-[276px]"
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
        <header className="qq-glaze-topbar sticky top-0 z-30 flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="qq-glaze-pill-control flex h-9 w-9 items-center justify-center lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>
            <button
              data-tour="global-search"
              onClick={() => setSearchOpen(true)}
              className="qq-glaze-pill-control flex h-9 w-56 sm:w-80 items-center justify-between px-3 text-xs cursor-pointer"
            >
              <span className="flex items-center gap-2 truncate opacity-80">
                <Search className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Search lessons, challenges, cases...</span>
              </span>
              <kbd className="hidden sm:inline rounded-md border border-current/15 px-1.5 py-0.5 text-[10px] font-mono opacity-75">
                Ctrl K
              </kbd>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              data-tour="cheat-sheet"
              onClick={() => setCheatOpen(true)}
              className="qq-glaze-pill-control hidden md:inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium cursor-pointer"
              title="Open PostgreSQL vs MySQL Cheat Sheet"
            >
              <BookOpenCheck className="h-3.5 w-3.5 text-[#F59E0B]" />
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
              className="qq-glaze-pill-control hidden sm:inline-flex h-9 items-center gap-1.5 px-3 text-xs font-medium cursor-pointer"
              title="Start interactive walkthrough"
            >
              <Compass className="h-3.5 w-3.5 text-[#0EA5E9]" />
              <span className="hidden lg:inline">Tour</span>
            </button>
            <div data-tour="theme-switcher">
              <ThemeSwitcher />
            </div>
            <Link
              data-tour="playground-cta"
              href="/playground"
              className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-xl bg-[#FF5512] px-3.5 text-xs font-medium text-white hover:bg-[#FF6A2F] transition-colors shadow-sm shadow-[#FF5512]/25"
            >
              <Terminal className="h-3.5 w-3.5 text-white" />
              <span className="text-white">Playground</span>
            </Link>

            {session?.user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="qq-glaze-pill-control flex h-9 items-center gap-2 px-3 text-xs font-medium cursor-pointer">
                    <User className="h-3.5 w-3.5 text-[#FF5512]" />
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
