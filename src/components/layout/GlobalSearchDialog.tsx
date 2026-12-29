"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  Code2,
  Search,
  Sparkles,
  Swords,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  type: "lesson" | "challenge" | "project" | "mystery" | "topic";
  href: string;
  badge?: string;
}

export function GlobalSearchDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [results, setResults] = React.useState<SearchResultItem[]>([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  React.useEffect(() => {
    if (!open) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query.trim())}`
        );
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) setResults(data.results ?? []);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 180);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, open]);

  const iconFor = (type: SearchResultItem["type"]) => {
    switch (type) {
      case "lesson":
        return <BookOpen className="h-4 w-4 text-[#22D3EE]" />;
      case "challenge":
        return <Code2 className="h-4 w-4 text-[#8B5CF6]" />;
      case "project":
        return <Briefcase className="h-4 w-4 text-[#22C55E]" />;
      case "mystery":
        return <Swords className="h-4 w-4 text-[#F59E0B]" />;
      default:
        return <Sparkles className="h-4 w-4 text-[#C4B5FD]" />;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl p-0 overflow-hidden gap-0">
        <DialogHeader className="sr-only">
          <DialogTitle>Search QueryQuest</DialogTitle>
        </DialogHeader>
        <div className="flex items-center border-b border-white/[0.08] px-4 py-3">
          <Search className="mr-3 h-4 w-4 text-[#9AA4B8]" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search questions, SQL topics, lessons, projects, or mysteries..."
            className="border-0 bg-transparent px-0 focus-visible:ring-0"
          />
          <kbd className="ml-2 rounded border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 text-[10px] font-mono text-[#9AA4B8]">
            ESC
          </kbd>
        </div>
        <div className="max-h-96 overflow-y-auto p-2">
          {loading ? (
            <div className="py-8 text-center text-sm text-[#9AA4B8]">
              Searching QueryQuest...
            </div>
          ) : results.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#687389]">
              No matching lessons, challenges, projects, or mysteries found.
            </div>
          ) : (
            <div className="space-y-1">
              {results.map((item) => (
                <button
                  key={`${item.type}-${item.id}`}
                  onClick={() => {
                    onOpenChange(false);
                    router.push(item.href);
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/[0.06] cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] border border-white/[0.06]">
                      {iconFor(item.type)}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-[#F3F5F9]">
                        {item.title}
                      </p>
                      <p className="truncate text-xs text-[#9AA4B8]">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  {item.badge && (
                    <Badge variant="muted" className="shrink-0 capitalize">
                      {item.badge}
                    </Badge>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
